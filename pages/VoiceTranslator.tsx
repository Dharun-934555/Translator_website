
import React, { useState, useEffect, useRef } from 'react';
import { User, LANGUAGES, TranslationHistoryItem } from '../types';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';

interface VoiceTranslatorProps {
  user: User;
}

// Helper functions for audio encoding/decoding as required by Live API
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const VoiceTranslator: React.FC<VoiceTranslatorProps> = ({ user }) => {
  const [targetLang, setTargetLang] = useState(user.targetLanguage);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [transcriptions, setTranscriptions] = useState<{user: string, model: string}[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [currentOutput, setCurrentOutput] = useState('');
  const [error, setError] = useState('');

  const sessionRef = useRef<any>(null);
  const audioContextsRef = useRef<{input: AudioContext, output: AudioContext} | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const getLangName = (code: string) => LANGUAGES.find(l => l.code === code)?.name || code;

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (audioContextsRef.current) {
      audioContextsRef.current.input.close();
      audioContextsRef.current.output.close();
      audioContextsRef.current = null;
    }
    for (const source of sourcesRef.current) {
      source.stop();
    }
    sourcesRef.current.clear();
    setIsSessionActive(false);
  };

  const startSession = async () => {
    setError('');
    setIsSessionActive(true);
    setTranscriptions([]);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 16000});
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
      const outputNode = outputCtx.createGain();
      outputNode.connect(outputCtx.destination);
      
      audioContextsRef.current = { input: inputCtx, output: outputCtx };
      nextStartTimeRef.current = 0;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob: Blob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle transcriptions
            if (message.serverContent?.inputTranscription) {
              setCurrentInput(prev => prev + message.serverContent!.inputTranscription!.text);
            }
            if (message.serverContent?.outputTranscription) {
              setCurrentOutput(prev => prev + message.serverContent!.outputTranscription!.text);
            }
            
            if (message.serverContent?.turnComplete) {
              setTranscriptions(prev => [...prev, { 
                user: currentInput, 
                model: currentOutput 
              }]);
              setCurrentInput('');
              setCurrentOutput('');
            }

            // Handle audio output
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(audioData), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputNode);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              for (const source of sourcesRef.current) {
                source.stop();
              }
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error('Live session error:', e);
            setError('Connection lost. Please try again.');
            stopSession();
          },
          onclose: () => {
            stopSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } }
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: `You are a real-time translator. Translate everything the user says into ${getLangName(targetLang)}. Speak ONLY the translation. Provide the translation in natural, conversational audio.`
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to start session:', err);
      setError('Could not access microphone or connect to translation service.');
      setIsSessionActive(false);
    }
  };

  useEffect(() => {
    return () => stopSession();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="glass-card p-8 rounded-3xl text-center shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-pink-500/10 pointer-events-none"></div>
        
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Live Voice Translator</h1>
          <p className="text-slate-400 mb-8">Speak naturally and I'll translate instantly.</p>

          <div className="flex flex-col items-center gap-8">
            <div className="flex items-center gap-4 bg-slate-800/50 p-2 rounded-2xl border border-white/10 w-full max-w-sm mx-auto">
              <span className="text-sm font-medium text-slate-400 ml-4 uppercase tracking-wider">Translate to:</span>
              <select 
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                disabled={isSessionActive}
                className="flex-grow bg-transparent text-white font-bold py-2 focus:outline-none cursor-pointer"
              >
                {LANGUAGES.filter(l => l.code !== 'auto').map(lang => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900">{lang.name}</option>
                ))}
              </select>
            </div>

            <div className="relative">
              {isSessionActive && (
                <div className="absolute inset-0 animate-ping rounded-full bg-indigo-500/20"></div>
              )}
              <button
                onClick={isSessionActive ? stopSession : startSession}
                className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center text-3xl transition-all shadow-2xl ${
                  isSessionActive 
                    ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' 
                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20'
                }`}
              >
                <i className={`fas ${isSessionActive ? 'fa-stop' : 'fa-microphone'}`}></i>
              </button>
            </div>

            <p className={`text-sm font-medium tracking-widest uppercase ${isSessionActive ? 'text-indigo-400 animate-pulse' : 'text-slate-500'}`}>
              {isSessionActive ? 'Listening & Translating...' : 'Tap to Start'}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-xl font-bold px-2">Live Transcript</h2>
        <div className="glass-card min-h-[300px] rounded-3xl p-6 overflow-y-auto space-y-4 max-h-[500px]">
          {transcriptions.map((t, i) => (
            <div key={i} className="animate-in slide-in-from-bottom-2 fade-in duration-500">
              <div className="flex flex-col items-start mb-4">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 ml-1">You said</span>
                <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none max-w-[80%] border border-white/5">
                  <p className="text-slate-200">{t.user}</p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1 mr-1">Translation ({getLangName(targetLang)})</span>
                <div className="bg-indigo-600/20 p-4 rounded-2xl rounded-tr-none max-w-[80%] border border-indigo-500/20">
                  <p className="text-indigo-100">{t.model}</p>
                </div>
              </div>
            </div>
          ))}
          
          {(currentInput || currentOutput) && (
            <div className="opacity-50 italic">
              {currentInput && <p className="text-sm">Listening: {currentInput}...</p>}
              {currentOutput && <p className="text-sm text-indigo-400">Translating: {currentOutput}...</p>}
            </div>
          )}

          {!isSessionActive && transcriptions.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 py-12">
              <i className="fas fa-wave-square text-4xl mb-4 opacity-20"></i>
              <p>Your conversation will appear here in real-time</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoiceTranslator;
