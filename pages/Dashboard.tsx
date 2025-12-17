
import React, { useState } from 'react';
import { User, LANGUAGES } from '../types';
import { useNavigate } from 'react-router-dom';

interface DashboardProps {
  user: User;
  onUpdateUser: (user: User) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onUpdateUser }) => {
  const [knownLang, setKnownLang] = useState(user.knownLanguage);
  const [targetLang, setTargetLang] = useState(user.targetLanguage);
  const [isSaved, setIsSaved] = useState(false);
  const navigate = useNavigate();

  const handleSave = () => {
    const updatedUser: User = {
      ...user,
      knownLanguage: knownLang,
      targetLanguage: targetLang
    };
    
    // Update active user
    localStorage.setItem('linguist_user', JSON.stringify(updatedUser));
    
    // Update persistent DB
    const users = JSON.parse(localStorage.getItem('linguist_db_users') || '[]');
    const userIndex = users.findIndex((u: any) => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], knownLanguage: knownLang, targetLanguage: targetLang };
      localStorage.setItem('linguist_db_users', JSON.stringify(users));
    }

    onUpdateUser(updatedUser);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">User Settings</h1>
        <p className="text-gray-400">Manage your translation preferences and defaults.</p>
      </div>

      <div className="glass-card p-8 rounded-2xl shadow-xl space-y-8">
        <div className="flex items-center gap-6 p-4 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
          <div className="w-16 h-16 bg-indigo-500 rounded-full flex items-center justify-center text-2xl font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold">{user.name}</h2>
            <p className="text-indigo-300 text-sm">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Native / Primary Language</label>
            <select 
              value={knownLang}
              onChange={(e) => setKnownLang(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {LANGUAGES.filter(l => l.code !== 'auto').map(lang => (
                <option key={lang.code} value={lang.code} className="bg-slate-800">{lang.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Default Target Language</label>
            <select 
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {LANGUAGES.filter(l => l.code !== 'auto').map(lang => (
                <option key={lang.code} value={lang.code} className="bg-slate-800">{lang.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between">
          <button 
            onClick={handleSave}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg transition-all shadow-lg hover:shadow-indigo-500/20 flex items-center gap-2"
          >
            {isSaved ? <><i className="fas fa-check"></i> Saved!</> : 'Save Preferences'}
          </button>
          
          <button 
            onClick={() => navigate('/translator')}
            className="text-gray-400 hover:text-white transition-colors"
          >
            Go to Translator <i className="fas fa-arrow-right ml-1"></i>
          </button>
        </div>
      </div>

      <div className="mt-8 glass-card p-6 rounded-2xl border-l-4 border-indigo-400">
        <h3 className="font-bold mb-2 flex items-center gap-2">
          <i className="fas fa-info-circle text-indigo-400"></i>
          Did you know?
        </h3>
        <p className="text-gray-400 text-sm leading-relaxed">
          Setting your default languages will automatically pre-configure the translator every time you log in, making your workflow even faster.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
