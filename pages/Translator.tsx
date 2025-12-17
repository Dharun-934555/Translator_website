
import React, { useState, useEffect } from 'react';
import { User, LANGUAGES, TranslationHistoryItem } from '../types';
import { translateText } from '../geminiService';

interface TranslatorProps {
  user: User;
}

const Translator: React.FC<TranslatorProps> = ({ user }) => {
  const [inputText, setInputText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState(user.targetLanguage);
  const [translatedText, setTranslatedText] = useState('');
  const [transliteration, setTransliteration] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTranslate = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError('');
    
    try {
      const result = await translateText(inputText, targetLang, sourceLang);
      setTranslatedText(result.translatedText);
      setTransliteration(result.transliteration);

      // Save to history
      const history: TranslationHistoryItem[] = JSON.parse(localStorage.getItem('linguist_history') || '[]');
      const newItem: TranslationHistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        userId: user.id,
        inputText: inputText,
        sourceLanguage: result.detectedSourceLanguage,
        targetLanguage: targetLang,
        translatedText: result.translatedText,
        transliteration: result.transliteration,
        timestamp: Date.now()
      };
      
      localStorage.setItem('linguist_history', JSON.stringify([newItem, ...history]));
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const swapLanguages = () => {
    if (sourceLang === 'auto') return;
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row items-end gap-4 bg-slate-800/50 p-4 rounded-2xl border border-white/5">
        <div className="flex-1 w-full">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 ml-1">Source Language</label>
          <select 
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            {LANGUAGES.map(lang => (
              <option key={lang.code} value={lang.code} className="bg-slate-800">{lang.name}</option>
            ))}
          </select>
        </div>

        <button 
          onClick={swapLanguages}
          disabled={sourceLang === 'auto'}
          className={`p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all ${sourceLang === 'auto' ? 'opacity-30 cursor-not-allowed' : ''}`}
        >
          <i className="fas fa-exchange-alt"></i>
        </button>

        <div className="flex-1 w-full">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 ml-1">Target Language</label>
          <select 
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            {LANGUAGES.filter(l => l.code !== 'auto').map(lang => (
              <option key={lang.code} value={lang.code} className="bg-slate-800">{lang.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6 flex flex-col min-h-[300px] shadow-xl ring-1 ring-white/10">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your text here..."
            className="w-full flex-grow bg-transparent resize-none focus:outline-none text-lg leading-relaxed placeholder-gray-600"
          />
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5">
            <span className="text-xs text-gray-500">{inputText.length} characters</span>
            <button 
              onClick={handleTranslate}
              disabled={isLoading || !inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-lg transition-all shadow-lg shadow-indigo-500/10 flex items-center gap-2"
            >
              {isLoading ? <><i className="fas fa-spinner animate-spin"></i> Translating...</> : 'Translate'}
            </button>
          </div>
        </div>

        <div className={`glass-card rounded-2xl p-6 flex flex-col min-h-[300px] shadow-xl ring-1 ring-white/10 transition-all ${isLoading ? 'opacity-60' : 'opacity-100'}`}>
          <div className="flex-grow">
            {error ? (
              <div className="text-red-400 p-4 border border-red-500/20 bg-red-500/5 rounded-xl">
                {error}
              </div>
            ) : translatedText ? (
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-2">Translation</h4>
                  <p className="text-xl leading-relaxed">{translatedText}</p>
                </div>
                
                {transliteration && (
                  <div>
                    <h4 className="text-xs font-bold text-pink-400 uppercase tracking-widest mb-2">Read as</h4>
                    <p className="text-lg italic text-gray-300 font-light leading-relaxed">"{transliteration}"</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-3">
                <i className="fas fa-magic text-4xl opacity-20"></i>
                <p>Translation results will appear here</p>
              </div>
            )}
          </div>
          
          {translatedText && (
            <div className="mt-4 pt-4 border-t border-white/5 flex gap-3">
               <button 
                onClick={() => navigator.clipboard.writeText(translatedText)}
                className="p-2 text-gray-400 hover:text-white transition-colors"
                title="Copy Translation"
               >
                 <i className="fas fa-copy"></i>
               </button>
               <button 
                onClick={() => {
                  const utterance = new SpeechSynthesisUtterance(translatedText);
                  utterance.lang = targetLang;
                  window.speechSynthesis.speak(utterance);
                }}
                className="p-2 text-gray-400 hover:text-white transition-colors"
                title="Listen"
               >
                 <i className="fas fa-volume-up"></i>
               </button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-900/40 to-pink-900/40 p-8 rounded-3xl border border-white/10 flex flex-col md:flex-row items-center gap-8 shadow-2xl overflow-hidden relative group">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-700"></div>
        <div className="z-10 flex-1">
          <h3 className="text-2xl font-bold mb-3">Powered by Gemini 2.5 Flash</h3>
          <p className="text-gray-300 leading-relaxed">
            Our AI doesn't just swap words; it understands context, cultural nuances, and provides helpful phonetic readings so you can speak like a local anywhere in the world.
          </p>
        </div>
        <div className="z-10 flex gap-4">
          <div className="w-16 h-16 bg-white/5 backdrop-blur-md rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/10">
            <i className="fas fa-brain text-pink-400"></i>
          </div>
          <div className="w-16 h-16 bg-white/5 backdrop-blur-md rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/10">
            <i className="fas fa-globe text-indigo-400"></i>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Translator;
