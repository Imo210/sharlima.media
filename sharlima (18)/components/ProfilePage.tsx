
import React, { useState, useEffect } from 'react';
// Fix: robust import for react-router-dom members
import * as ReactRouterDOM from 'react-router-dom';
const { useParams, useNavigate } = ReactRouterDOM;
import { User, Post } from '../types';
// Fix: corrected missing exports/imports from p2p service by aliasing gun and user
import { gun as gunDb, user as gunUser, P2P_KEYS, toggleFollowP2P, getReadableName } from '../services/p2p';
import PostCard from './PostCard';
import { UserPlus, UserCheck, ArrowLeft, Ghost, Camera, MapPin } from 'lucide-react';

const ProfilePage: React.FC<{ user?: User }> = ({ user: currentUser }) => {
  const { id: profileId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Se non c'è profileId, stiamo guardando il NOSTRO profilo
  const targetPub = profileId || (gunUser.is ? gunUser.is.pub : null);
  const isMe = targetPub === (gunUser.is ? gunUser.is.pub : null);

  useEffect(() => {
    if (!targetPub) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setProfile(null);
    setPosts([]);

    // 1. CARICAMENTO DATI PROFILO DALLA DIRECTORY GLOBALE
    // Questo evita di vedere il codice alfanumerico
    gunDb.get(P2P_KEYS.USERS).get(targetPub).once((data) => {
      if (data) {
        setProfile({
          id: targetPub,
          username: getReadableName(targetPub, data.username),
          avatar: data.avatar || `https://avatar.iran.liara.run/public/${targetPub.length}`,
          bio: data.bio || 'Viaggiatore nel network Sharlima'
        });
      } else {
        // Fallback di emergenza
        setProfile({
          id: targetPub,
          username: `User_${targetPub.substring(0, 6)}`,
          avatar: `https://avatar.iran.liara.run/public/${targetPub.length}`,
          bio: 'Profilo in fase di sincronizzazione...'
        });
      }
      setLoading(false);
    });

    // 2. CARICAMENTO POST DELL'UTENTE
    const postsRef = gunDb.get(P2P_KEYS.POSTS);
    postsRef.map().on((data, id) => {
      if (data && data.userId === targetPub) {
        setPosts(prev => {
          const exists = prev.find(p => p.id === id);
          if (exists) return prev;
          return [...prev, { ...data, id }].sort((a, b) => b.timestamp - a.timestamp);
        });
      }
    });

    // 3. CONTROLLO FOLLOW
    if (gunUser.is && !isMe) {
      const followKey = `${gunUser.is.pub}_${targetPub}`;
      gunDb.get(P2P_KEYS.FOLLOWS).get(followKey).on((data) => {
        setIsFollowing(!!data);
      });
    }

    return () => {
      postsRef.off();
      if (gunUser.is && !isMe) {
        gunDb.get(P2P_KEYS.FOLLOWS).get(`${gunUser.is.pub}_${targetPub}`).off();
      }
    };
  }, [targetPub, isMe]);

  const handleFollow = () => {
    if (!gunUser.is || isMe || !targetPub) return;
    toggleFollowP2P(targetPub, !isFollowing);
  };

  if (loading && !profile) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-600/20 rounded-full"></div>
          <div className="absolute top-0 w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <span className="text-[10px] font-black uppercase text-slate-700 tracking-[0.5em] animate-pulse">Sincronizzazione Identità</span>
      </div>
    );
  }

  return (
    <div className="pb-32 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Header Profile */}
      <div className="relative mb-20">
        <div className="h-40 bg-gradient-to-b from-blue-600/10 to-transparent rounded-b-[3rem] border-x border-b border-slate-900"></div>
        
        <div className="absolute -bottom-16 left-0 right-0 flex flex-col items-center">
          <div className="relative">
            <div className="absolute -inset-2 bg-blue-600/30 blur-2xl rounded-full animate-pulse"></div>
            <img 
              src={profile?.avatar} 
              className="relative w-32 h-32 rounded-[2.5rem] border-4 border-slate-950 object-cover shadow-2xl"
              alt="Avatar"
            />
            {isMe && (
              <button className="absolute -bottom-2 -right-2 bg-blue-600 p-3 rounded-2xl text-white shadow-xl hover:scale-110 transition-transform border-4 border-slate-950">
                <Camera size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center text-center space-y-4 px-6 mt-20">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter leading-none mb-2">
            {profile?.username}
          </h1>
          <div className="flex items-center justify-center space-x-2 text-slate-500 font-black text-[9px] uppercase tracking-widest">
            <MapPin size={10} className="text-blue-500" />
            <span>ID: {targetPub?.substring(0, 12)}...</span>
          </div>
        </div>

        <p className="max-w-md text-slate-400 font-medium italic text-sm leading-relaxed">
          "{profile?.bio}"
        </p>

        {!isMe && (
          <button 
            onClick={handleFollow}
            className={`mt-4 flex items-center space-x-3 px-12 py-4 rounded-[2rem] font-black transition-all active:scale-95 ${
              isFollowing 
                ? 'bg-slate-900 text-slate-500 border border-slate-800' 
                : 'bg-blue-600 text-white shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:bg-blue-500'
            }`}
          >
            {isFollowing ? <UserCheck size={18} /> : <UserPlus size={18} />}
            <span className="text-[10px] uppercase tracking-widest">{isFollowing ? 'Seguito' : 'Segui'}</span>
          </button>
        )}
      </div>

      {/* Stats e Timeline */}
      <div className="mt-16 px-4">
        <div className="flex items-center space-x-6 mb-12">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-900"></div>
          <div className="flex space-x-8">
            <div className="text-center">
              <p className="text-xl font-black text-white">{posts.length}</p>
              <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Post</p>
            </div>
          </div>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-900"></div>
        </div>

        <div className="space-y-10">
          {posts.length > 0 ? (
            posts.map(post => <PostCard key={post.id} post={post} />)
          ) : (
            <div className="text-center py-24 opacity-20">
              <Ghost className="mx-auto mb-6" size={64} />
              <p className="text-[10px] font-black uppercase tracking-[0.4em]">Nessuna luce condivisa</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
