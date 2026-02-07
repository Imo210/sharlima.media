
import React, { useState, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { HashRouter, Routes, Route, Navigate } = ReactRouterDOM;

import { AuthState, User } from './types';
import { user, gun } from './services/p2p';
import AuthPage from './components/AuthPage';
import Feed from './components/Feed';
import ProfilePage from './components/ProfilePage';
import SearchPage from './components/SearchPage';
import Layout from './components/Layout';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({ user: null, isAuthenticated: false });
  const [isBooting, setIsBooting] = useState(true);

  useEffect(() => {
    // Controllo rapido sessione locale
    const saved = localStorage.getItem('sharlima_session');
    if (saved) {
      try {
        setAuth({ user: JSON.parse(saved), isAuthenticated: true });
      } catch (e) {
        localStorage.removeItem('sharlima_session');
      }
    }

    // Tentativo di ripristino sessione Gun
    // @ts-ignore
    user.recall({ sessionStorage: true }, (ack) => {
      if (user.is) {
        const userData: User = {
          id: user.is.pub,
          username: user.is.alias,
          avatar: `https://avatar.iran.liara.run/public/${user.is.pub.charCodeAt(0) % 100}`,
          bio: 'Benvenuti nel network Sharlima'
        };
        setAuth({ user: userData, isAuthenticated: true });
        localStorage.setItem('sharlima_session', JSON.stringify(userData));
      }
      setIsBooting(false);
    });

    // Failsafe per lo splash screen
    const timer = setTimeout(() => setIsBooting(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (u: User) => {
    setAuth({ user: u, isAuthenticated: true });
    localStorage.setItem('sharlima_session', JSON.stringify(u));
  };

  const handleLogout = () => {
    // @ts-ignore
    user.leave();
    localStorage.removeItem('sharlima_session');
    setAuth({ user: null, isAuthenticated: false });
  };

  if (isBooting) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <h1 className="mt-6 text-white font-black tracking-widest text-xs uppercase animate-pulse">Sharlima Engine</h1>
      </div>
    );
  }

  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={!auth.isAuthenticated ? <AuthPage onLogin={handleLogin} /> : <Navigate to="/" />} />
        <Route path="/" element={auth.isAuthenticated ? <Layout onLogout={handleLogout}><Feed /></Layout> : <Navigate to="/login" />} />
        <Route path="/search" element={auth.isAuthenticated ? <Layout onLogout={handleLogout}><SearchPage /></Layout> : <Navigate to="/login" />} />
        <Route path="/profile" element={auth.isAuthenticated ? <Layout onLogout={handleLogout}><ProfilePage user={auth.user!} /></Layout> : <Navigate to="/login" />} />
        <Route path="/profile/:id" element={auth.isAuthenticated ? <Layout onLogout={handleLogout}><ProfilePage /></Layout> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
