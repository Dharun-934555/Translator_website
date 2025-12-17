
import React, { useState, useEffect } from 'react';
import { User, TranslationHistoryItem, LANGUAGES } from '../types';

interface HistoryProps {
  user: User;
}

const History: React.FC<HistoryProps> = ({ user }) => {
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);

  useEffect(() => {
    const savedHistory: TranslationHistoryItem[] = JSON.parse(localStorage.getItem('linguist_history') || '[]');
    setHistory(savedHistory.filter(item => item.userId === user.id));
  }, [user.id]);

  const handleDelete = (id: string) => {
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    
    const allHistory: TranslationHistoryItem[] = JSON.parse(localStorage.getItem('linguist_history') || '[]');
    localStorage.setItem('linguist_history', JSON.stringify(allHistory.filter(item => item.id !== id)));
  };

  const clearAll = () => {
    if (window.confirm('Are you sure you want to clear your entire translation history?')) {
      const allHistory: TranslationHistoryItem[] = JSON.parse(localStorage.getItem('linguist_history') || '[]');
      const filtered = allHistory.filter(item => item.userId !== user.id);
      localStorage.setItem('linguist_history', JSON.stringify(filtered));
      setHistory([]);
    }
  };

  const getLangName = (code: string) => {
    return LANGUAGES.find(l => l.code === code)?.name || code;
  };

  const formatDate = (ts: number) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(ts);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Translation History</h1>
          <p className="text-gray-400">View and manage your past translations.</p>
        </div>
        {history.length > 0 && (
          <button 
            onClick={clearAll}
            className="text-red-400 hover:text-red-300 text-sm font-medium transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="glass-card p-16 rounded-3xl text-center">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-history text-3xl opacity-20"></i>
          </div>
          <h2 className="text-xl font-bold mb-2">No history yet</h2>
          <p className="text-gray-500 max-w-xs mx-auto mb-8">
            Start translating to see your history appear here automatically.
          </p>
          <a href="#/translator" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg transition-all shadow-lg shadow-indigo-500/10">
            Start Translating
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <div key={item.id} className="glass-card p-6 rounded-2xl hover:bg-white/10 transition-all border-l-4 border-indigo-500 shadow-md group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <span className="bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">
                    {getLangName(item.sourceLanguage)}
                  </span>
                  <i className="fas fa-arrow-right text-gray-600 text-xs"></i>
                  <span className="bg-pink-500/20 text-pink-300 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">
                    {getLangName(item.targetLanguage)}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-gray-500">{formatDate(item.timestamp)}</span>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Original</p>
                  <p className="text-gray-200">{item.inputText}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Translation</p>
                  <p className="text-white font-medium">{item.translatedText}</p>
                  {item.transliteration && (
                    <p className="text-xs italic text-gray-400 mt-1">"{item.transliteration}"</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
