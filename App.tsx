
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { User, TranslationHistoryItem } from './types';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Translator from './pages/Translator';
import History from './pages/History';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('linguist_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('linguist_user');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col">
        {user && <Navbar user={user} onLogout={handleLogout} />}
        
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/translator" /> : <Login onLogin={setUser} />} />
            <Route path="/signup" element={user ? <Navigate to="/translator" /> : <Signup onSignup={setUser} />} />
            
            <Route path="/translator" element={user ? <Translator user={user} /> : <Navigate to="/login" />} />
            <Route path="/dashboard" element={user ? <Dashboard user={user} onUpdateUser={setUser} /> : <Navigate to="/login" />} />
            <Route path="/history" element={user ? <History user={user} /> : <Navigate to="/login" />} />
            
            <Route path="/" element={<Navigate to={user ? "/translator" : "/login"} />} />
          </Routes>
        </main>

        <footer className="py-6 text-center text-gray-400 text-sm border-t border-white/5">
          <p>&copy; {new Date().getFullYear()} LinguistAI. Empowering global communication.</p>
        </footer>
      </div>
    </HashRouter>
  );
};

const Navbar: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const navigate = useNavigate();

  return (
    <nav className="glass-card sticky top-0 z-50 border-b border-white/10 px-6 py-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/translator" className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-indigo-400 to-pink-400 bg-clip-text text-transparent">
          <i className="fas fa-language"></i>
          <span>LinguistAI</span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8">
          <Link to="/translator" className="hover:text-indigo-400 transition-colors">Translator</Link>
          <Link to="/history" className="hover:text-indigo-400 transition-colors">History</Link>
          <Link to="/dashboard" className="hover:text-indigo-400 transition-colors">Preferences</Link>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm hidden sm:inline text-gray-300">Welcome, {user.name}</span>
          <button 
            onClick={() => { onLogout(); navigate('/login'); }}
            className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm border border-white/10"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default App;
