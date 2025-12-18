
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User } from '../types';
import { Logo } from '../App';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    // Mock authentication
    const users = JSON.parse(localStorage.getItem('linguist_db_users') || '[]');
    const user = users.find((u: any) => u.email === email && u.password === password);

    if (user) {
      const loggedInUser: User = {
        id: user.id,
        name: user.name,
        email: user.email,
        knownLanguage: user.knownLanguage || 'en',
        targetLanguage: user.targetLanguage || 'es'
      };
      localStorage.setItem('linguist_user', JSON.stringify(loggedInUser));
      onLogin(loggedInUser);
      navigate('/translator');
    } else {
      setError('Invalid email or password');
    }
  };

  const handleGoogleLogin = () => {
    // Mock Google Login
    const mockUser: User = {
      id: 'g-' + Math.random().toString(36).substr(2, 9),
      name: 'Google User',
      email: 'google@example.com',
      knownLanguage: 'en',
      targetLanguage: 'fr'
    };
    localStorage.setItem('linguist_user', JSON.stringify(mockUser));
    onLogin(mockUser);
    navigate('/dashboard');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <div className="glass-card p-8 rounded-2xl w-full max-w-md shadow-2xl animate-float">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size={64} />
          </div>
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          <p className="text-gray-400 mt-2">Log in to LinguistAI to continue</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="••••••••"
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-all shadow-lg hover:shadow-indigo-500/20"
          >
            Sign In
          </button>
        </form>

        <div className="mt-6">
          <div className="relative flex items-center justify-center mb-6">
            <div className="border-t border-white/10 w-full"></div>
            <span className="bg-slate-900 px-3 text-xs text-gray-400 absolute">OR</span>
          </div>

          <button 
            onClick={handleGoogleLogin}
            className="w-full bg-white text-gray-900 font-medium py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100 transition-all"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
            Continue with Google
          </button>
        </div>

        <p className="mt-8 text-center text-gray-400 text-sm">
          Don't have an account? <Link to="/signup" className="text-indigo-400 hover:underline">Sign up free</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
