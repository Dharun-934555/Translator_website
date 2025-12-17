
export interface User {
  id: string;
  name: string;
  email: string;
  knownLanguage: string;
  targetLanguage: string;
}

export interface TranslationHistoryItem {
  id: string;
  userId: string;
  inputText: string;
  sourceLanguage: string;
  targetLanguage: string;
  translatedText: string;
  transliteration: string | null;
  timestamp: number;
}

export interface TranslationResponse {
  translatedText: string;
  transliteration: string | null;
  detectedSourceLanguage: string;
}

export const LANGUAGES = [
  { code: 'auto', name: 'Auto Detect' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'zh', name: 'Chinese (Simplified)' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ar', name: 'Arabic' },
  { code: 'ru', name: 'Russian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'it', name: 'Italian' },
  { code: 'tr', name: 'Turkish' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'th', name: 'Thai' },
];
