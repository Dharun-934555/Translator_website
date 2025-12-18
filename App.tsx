
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { User } from './types';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Translator from './pages/Translator';
import VoiceTranslator from './pages/VoiceTranslator';
import History from './pages/History';

// Attractive, Professional Translation & AI Logo
export const Logo: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = "" }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 40 40" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} drop-shadow-lg`}
  >
    <defs>
      <linearGradient id="logo-gradient-primary" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#a855f7" />
      </linearGradient>
      <linearGradient id="logo-gradient-secondary" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ec4899" />
        <stop offset="100%" stopColor="#f43f5e" />
      </linearGradient>
      <filter id="ai-glow">
        <feGaussianBlur stdDeviation="1.5" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>
    
    {/* Background Glow */}
    <circle cx="20" cy="20" r="18" fill="url(#logo-gradient-primary)" fillOpacity="0.1" />
    
    {/* Interlocking Speech Bubbles - Visual Metaphor for Translation */}
    <path 
      d="M26 10H14C11.7909 10 10 11.7909 10 14V22C10 24.2091 11.7909 26 14 26H16L12 30V26H14" 
      stroke="url(#logo-gradient-primary)" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
    <path 
      d="M14 18H26C28.2091 18 30 19.7909 30 22V28C30 30.2091 28.2091 32 26 32H24L28 36V32H26" 
      stroke="url(#logo-gradient-secondary)" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      className="opacity-90"
    />
    
    {/* AI "Engine" Sparkle Icon in the center */}
    <path 
      d="M20 14V20M17 17H23" 
      stroke="white" 
      strokeWidth="2" 
      strokeLinecap="round" 
      filter="url(#ai-glow)"
    />
    
    {/* Orbiting particles symbolizing intelligence */}
    <circle cx="32" cy="12" r="2.5" fill="#fbbf24" className="animate-pulse" />
    <circle cx="8" cy="30" r="1.5" fill="#818cf8" />
  </svg>
);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
    setIsSidebarOpen(false);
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
      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        {user && (
          <>
            <Topbar onMenuClick={() => setIsSidebarOpen(true)} />
            <Sidebar 
              user={user} 
              isOpen={isSidebarOpen} 
              onClose={() => setIsSidebarOpen(false)} 
              onLogout={handleLogout} 
            />
          </>
        )}
        
        <main className={`flex-grow container mx-auto px-4 py-8 transition-all duration-300 ${user ? 'pt-20' : ''}`}>
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/translator" /> : <Login onLogin={setUser} />} />
            <Route path="/signup" element={user ? <Navigate to="/translator" /> : <Signup onSignup={setUser} />} />
            
            <Route path="/translator" element={user ? <Translator user={user} /> : <Navigate to="/login" />} />
            <Route path="/voice" element={user ? <VoiceTranslator user={user} /> : <Navigate to="/login" />} />
            <Route path="/dashboard" element={user ? <Dashboard user={user} onUpdateUser={setUser} /> : <Navigate to="/login" />} />
            <Route path="/history" element={user ? <History user={user} /> : <Navigate to="/login" />} />
            
            <Route path="/" element={<Navigate to={user ? "/translator" : "/login"} />} />
          </Routes>
        </main>

        <footer className="py-6 text-center text-slate-500 text-sm border-t border-white/5">
          <p>&copy; {new Date().getFullYear()} LinguistAI. Empowering global communication.</p>
        </footer>
      </div>
    </HashRouter>
  );
};

const Topbar: React.FC<{ onMenuClick: () => void }> = ({ onMenuClick }) => {
  return (
    <nav className="glass-card fixed top-0 left-0 right-0 z-40 border-b border-white/10 px-6 py-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button 
            onClick={onMenuClick}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <i className="fas fa-bars text-xl"></i>
          </button>
          <Link to="/translator" className="flex items-center gap-2.5 text-xl font-bold">
            <Logo size={32} />
            <span className="bg-gradient-to-r from-indigo-400 to-pink-400 bg-clip-text text-transparent tracking-tight">LinguistAI</span>
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/voice" className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-sm font-medium transition-all border border-indigo-500/20">
            <i className="fas fa-microphone"></i>
            <span>Live Translate</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

const Sidebar: React.FC<{ user: User; isOpen: boolean; onClose: () => void; onLogout: () => void }> = ({ user, isOpen, onClose, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/translator', icon: 'fa-keyboard', label: 'Text Translator' },
    { path: '/voice', icon: 'fa-microphone', label: 'Live Voice' },
    { path: '/history', icon: 'fa-history', label: 'Translation History' },
    { path: '/dashboard', icon: 'fa-user-cog', label: 'Settings' },
  ];

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      ></div>

      {/* Drawer */}
      <aside 
        className={`fixed top-0 left-0 h-full w-72 bg-slate-900 border-r border-white/10 z-50 transform transition-transform duration-300 ease-out shadow-2xl ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-white/5 flex justify-between items-center">
            <div className="flex items-center gap-3 text-xl font-bold">
              <Logo size={32} />
              <span className="bg-gradient-to-r from-indigo-400 to-pink-400 bg-clip-text text-transparent tracking-tight">LinguistAI</span>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400">
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="p-6 flex items-center gap-4 border-b border-white/5">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-pink-600 flex items-center justify-center text-lg font-bold shadow-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <h3 className="font-semibold truncate">{user.name}</h3>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>

          <nav className="flex-grow p-4 space-y-2 mt-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
                  location.pathname === item.path 
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 shadow-lg shadow-indigo-500/5' 
                    : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                <i className={`fas ${item.icon} w-5 text-center`}></i>
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-white/5">
            <button 
              onClick={() => { onLogout(); navigate('/login'); }}
              className="w-full flex items-center gap-4 p-4 rounded-xl text-red-400 hover:bg-red-400/10 transition-colors"
            >
              <i className="fas fa-sign-out-alt w-5 text-center"></i>
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default App;
