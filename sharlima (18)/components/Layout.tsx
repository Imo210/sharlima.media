
import React, { useState, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { Link, useLocation } = ReactRouterDOM;
import { Home, User, LogOut, Search, Wifi, WifiOff, Bell } from 'lucide-react';
import { onNetworkStatus } from '../services/p2p';

interface LayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, onLogout }) => {
  const location = useLocation();
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    const unsub = onNetworkStatus((status) => setIsOnline(status));
    return unsub;
  }, []);

  const navItems = [
    { icon: <Home size={24} />, path: '/', label: 'Flusso' },
    { icon: <Search size={24} />, path: '/search', label: 'Esplora' },
    { icon: <User size={24} />, path: '/profile', label: 'Identità' },
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-blue-600/30">
      {/* Network Status Badge */}
      <div className="fixed top-6 right-6 z-[100] flex items-center gap-3 bg-slate-900/40 backdrop-blur-2xl px-5 py-2.5 rounded-full border border-slate-800/50 shadow-2xl">
        <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.8)]' : 'bg-red-500 animate-pulse'}`}></div>
        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
          {isOnline ? 'Sharlima Core Active' : 'Offline / Syncing'}
        </span>
      </div>

      {/* Sidebar Desktop */}
      <aside className="fixed left-0 top-0 bottom-0 w-72 border-r border-slate-800/50 hidden lg:flex flex-col p-8 bg-slate-950/20 z-50">
        <div className="mb-12">
          <h1 className="text-3xl font-black text-white tracking-tighter glow-blue italic">SHARLIMA</h1>
          <p className="text-[8px] text-blue-500/50 uppercase font-black tracking-[0.5em] mt-2">The Dark Social Network</p>
        </div>
        
        <nav className="flex-1 space-y-3">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-5 p-4 rounded-2xl transition-all duration-300 ${
                location.pathname === item.path 
                  ? 'bg-blue-600/10 text-blue-500 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.1)]' 
                  : 'text-slate-500 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <div className={location.pathname === item.path ? 'scale-110' : ''}>{item.icon}</div>
              <span className="font-black text-xs uppercase tracking-widest">{item.label}</span>
            </Link>
          ))}
          <button className="w-full flex items-center space-x-5 p-4 rounded-2xl text-slate-500 hover:bg-slate-900 transition-all opacity-50 cursor-not-allowed">
            <Bell size={24} />
            <span className="font-black text-xs uppercase tracking-widest">Notifiche</span>
          </button>
        </nav>

        <div className="pt-8 border-t border-slate-800/50">
          <button 
            onClick={onLogout}
            className="w-full flex items-center space-x-5 p-4 rounded-2xl text-slate-600 hover:bg-red-500/10 hover:text-red-500 transition-all duration-300"
          >
            <LogOut size={24} />
            <span className="font-black text-xs uppercase tracking-widest">Disconnetti</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-20 px-6 flex items-center justify-between bg-slate-950/50 backdrop-blur-xl border-b border-slate-800/50 z-40">
        <h1 className="text-xl font-black text-white italic tracking-tighter">SHARLIMA</h1>
        <div className="flex items-center gap-4">
          <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]' : 'bg-red-500'}`}></div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="lg:ml-72 min-h-screen pt-24 lg:pt-10 pb-32">
        <div className="max-w-2xl mx-auto px-4">
          {children}
        </div>
      </main>

      {/* Bottom Nav Mobile */}
      <nav className="fixed bottom-6 left-6 right-6 h-20 bg-slate-900/60 backdrop-blur-3xl border border-slate-800/50 rounded-[2.5rem] flex justify-around items-center lg:hidden z-50 shadow-2xl">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`p-4 transition-all duration-300 relative ${
              location.pathname === item.path ? 'text-blue-500 scale-125' : 'text-slate-600 hover:text-slate-400'
            }`}
          >
            {item.icon}
            {location.pathname === item.path && (
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full"></div>
            )}
          </Link>
        ))}
        <button 
          onClick={onLogout}
          className="p-4 text-slate-700 hover:text-red-500 transition-colors"
        >
          <LogOut size={24} />
        </button>
      </nav>
    </div>
  );
};

export default Layout;
