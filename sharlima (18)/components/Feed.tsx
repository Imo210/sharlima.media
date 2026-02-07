
import React, { useState, useEffect } from 'react';
import { gun, P2P_KEYS, user } from '../services/p2p';
import { Post } from '../types';
import PostCard from './PostCard';
import CreatePostModal from './CreatePostModal';
import { Plus, Sparkles, Loader2 } from 'lucide-react';

const Feed: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const postsRef = gun.get(P2P_KEYS.POSTS);
    
    postsRef.map().on((data: any, id: string) => {
      if (!data) {
        setPosts(prev => prev.filter(p => p.id !== id));
        return;
      }
      const post: Post = { ...data, id };
      setPosts(prev => {
        const filtered = prev.filter(p => p.id !== id);
        return [...filtered, post].sort((a, b) => b.timestamp - a.timestamp);
      });
      setLoading(false);
    });

    const timeout = setTimeout(() => setLoading(false), 3000);
    return () => {
      postsRef.off();
      clearTimeout(timeout);
    };
  }, []);

  const handleDelete = (id: string) => {
    gun.get(P2P_KEYS.POSTS).get(id).put(null);
  };

  return (
    <div className="max-w-xl mx-auto py-8 px-4 space-y-10">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h2 className="text-5xl font-black text-white italic tracking-tighter">FLUSSO</h2>
          <p className="text-[9px] text-blue-500 font-bold uppercase tracking-[0.5em] mt-2">Sincronizzazione P2P Attiva</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-blue-600 p-5 rounded-[2rem] text-white shadow-2xl hover:scale-110 active:scale-90 transition-all"
        >
          <Plus size={24} strokeWidth={3} />
        </button>
      </div>

      {loading && posts.length === 0 ? (
        <div className="py-20 flex flex-col items-center opacity-30">
          <Loader2 className="animate-spin text-blue-500 mb-4" size={32} />
          <p className="text-[10px] font-black tracking-widest uppercase">Ricezione Segnali...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="py-32 text-center border border-dashed border-slate-800 rounded-[3rem] opacity-20">
          <Sparkles className="mx-auto mb-4" size={40} />
          <p className="text-xs font-bold uppercase tracking-widest">Nessuna luce condivisa oggi</p>
        </div>
      ) : (
        <div className="space-y-12">
          {posts.map(post => (
            <PostCard 
              key={post.id} 
              post={post} 
              onDelete={user.is && post.userId === user.is.pub ? () => handleDelete(post.id) : undefined}
            />
          ))}
        </div>
      )}

      {showModal && <CreatePostModal onClose={() => setShowModal(false)} />}
    </div>
  );
};

export default Feed;
