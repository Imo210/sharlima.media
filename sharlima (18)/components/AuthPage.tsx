
import React, { useState } from 'react';
import { User } from '../types';
import { p2pAuthUser, p2pCreateUser, gun, P2P_KEYS, getAvatar } from '../services/p2p';
import { Shield, Fingerprint, Loader2, AlertCircle } from 'lucide-react';

interface AuthPageProps {
  onLogin: (user: User) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    const u = username.trim().toLowerCase();
    const p = password;

    if (u.length < 3 || p.length < 6) {
      setError("Username (3+) e Password (6+) richiesti.");
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        const ack = await p2pAuthUser(u, p);
        complete(ack.pub, u);
      } else {
        await p2pCreateUser(u, p);
        const ack = await p2pAuthUser(u, p);
        complete(ack.pub, u);
      }
    } catch (err: any) {
      setError(err === 'User not found' ? "Utente non trovato" : "Errore: " + err);
      setLoading(false);
    }
  };

  const complete = (pub: string, alias: string) => {
    const userData: User = {
      id: pub,
      username: alias,
      avatar: getAvatar(pub),
      bio: 'Pulsar di Sharlima ✨'
    };
    
    // Registra nella directory pubblica
    gun.get(P2P_KEYS.USERS).get(pub).put(userData);
    
    setLoading(false);
    onLogin(userData);
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-slate-900/40 border border-slate-800 p-10 rounded-[3rem] backdrop-blur-3xl shadow-2xl">
        <div className="text-center mb-10">
          <div className="inline-block p-4 bg-blue-600/10 rounded-3xl mb-4">
            <Fingerprint size={48} className="text-blue-500" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter">SHARLIMA</h1>
          <p className="text-[10px] text-slate-500 uppercase tracking-[0.4em] mt-2 font-bold">Protocollo P2P</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-[10px] uppercase font-bold tracking-widest flex items-center gap-2">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <input 
            className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-600 transition-all"
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <input 
            type="password"
            className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-600 transition-all"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-3 shadow-xl shadow-blue-900/20"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Shield size={20} />}
            <span className="text-xs uppercase tracking-widest">{isLogin ? 'Accedi' : 'Crea Account'}</span>
          </button>
        </form>

        <button 
          onClick={() => setIsLogin(!isLogin)}
          className="w-full mt-8 text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-blue-400 transition-colors"
        >
          {isLogin ? "Nuovo qui? Registrati" : "Hai già un account? Accedi"}
        </button>
      </div>
    </div>
  );
};

export default AuthPage;
