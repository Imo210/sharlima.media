
import React, { useState, useEffect } from 'react';
// Fix: robust import for react-router-dom members
import * as ReactRouterDOM from 'react-router-dom';
const { Link } = ReactRouterDOM;
// Fix: corrected missing exports/imports from p2p service by aliasing gun and user
import { gun as gunDb, P2P_KEYS, user as gunUser } from '../services/p2p';
import { User } from '../types';
import { Search as SearchIcon, UserPlus } from 'lucide-react';

const SearchPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const usersRef = gunDb.get(P2P_KEYS.USERS);
    usersRef.map().on((data, id) => {
      if (data && data.username && data.id !== gunUser.is?.pub) {
        setUsers(prev => {
          const filtered = prev.filter(u => u.id !== data.id);
          return [...filtered, data];
        });
      }
    });
    return () => usersRef.off();
  }, []);

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-500 transition-colors">
          <SearchIcon size={20} />
        </div>
        <input 
          type="text"
          placeholder="Cerca persone su Sharlima..."
          className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-slate-100 placeholder-slate-700 focus:border-blue-500 transition-all outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {filteredUsers.length > 0 ? (
          filteredUsers.map(user => (
            <Link 
              key={user.id} 
              to={`/profile/${user.id}`}
              className="flex items-center justify-between p-4 bg-slate-900/30 border border-slate-800/50 rounded-2xl hover:border-blue-500/30 transition-all group"
            >
              <div className="flex items-center space-x-4">
                <img 
                  src={user.avatar || `https://avatar.iran.liara.run/public/${user.username.length}`} 
                  alt={user.username} 
                  className="w-12 h-12 rounded-full border-2 border-slate-800 group-hover:border-blue-500/50 transition-all"
                />
                <div>
                  <p className="font-bold text-slate-100">{user.username}</p>
                  <p className="text-xs text-slate-500">@{user.username.toLowerCase()}</p>
                </div>
              </div>
              <UserPlus size={18} className="text-slate-600 group-hover:text-blue-500 transition-colors" />
            </Link>
          ))
        ) : (
          <div className="text-center py-20 text-slate-600">
            {searchTerm ? 'Nessun utente trovato' : 'Inizia a cercare per scoprire nuovi talenti'}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
