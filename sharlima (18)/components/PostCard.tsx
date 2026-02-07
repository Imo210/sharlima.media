
import React, { useState, useEffect } from 'react';
import { Post } from '../types';
import { gun, P2P_KEYS, user, toggleLikeP2P } from '../services/p2p';
import { Heart, Trash2, Share2, ShieldCheck } from 'lucide-react';

interface PostCardProps {
  post: Post;
  onDelete?: () => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onDelete }) => {
  const [liked, setLiked] = useState(false);
  const [likesMap, setLikesMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Ascolta tutti i like per questo post specifico nel nodo globale dei Like
    const postLikesRef = gun.get(P2P_KEYS.LIKES).get(post.id);
    
    postLikesRef.map().on((data: any, pub: string) => {
      setLikesMap(prev => ({
        ...prev,
        [pub]: !!data
      }));
      
      if (user.is && pub === user.is.pub) {
        setLiked(!!data);
      }
    });

    return () => postLikesRef.off();
  }, [post.id]);

  // Calcola il conteggio totale basato sulla mappa dei like (reale sincronizzazione globale)
  const totalLikes = Object.values(likesMap).filter(Boolean).length;

  const handleLike = () => {
    if (!user.is) {
      alert("Devi aver effettuato l'accesso per mettere like.");
      return;
    }
    const nextState = !liked;
    setLiked(nextState);
    toggleLikeP2P(post.id, nextState);
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800/60 rounded-[3rem] overflow-hidden backdrop-blur-xl group hover:border-blue-500/20 transition-all animate-post">
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img src={post.userAvatar} className="w-14 h-14 rounded-[1.5rem] border-2 border-slate-800 object-cover" alt="avatar" />
          <div>
            <h4 className="font-black text-white leading-none text-lg tracking-tighter">{post.username}</h4>
            <span className="text-[9px] text-slate-600 uppercase font-black tracking-widest mt-1 block">
              {new Date(post.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Decentralized
            </span>
          </div>
        </div>
        {onDelete && (
          <button onClick={onDelete} className="text-slate-800 hover:text-red-500 p-2 transition-colors">
            <Trash2 size={18} />
          </button>
        )}
      </div>

      <div className="px-8 pb-6">
        <p className="text-slate-200 text-xl font-medium leading-relaxed tracking-tight">{post.content}</p>
      </div>

      {post.mediaUrl && (
        <div className="px-6 pb-6">
          <div className="relative rounded-[2.5rem] overflow-hidden border border-slate-800 bg-black">
            <img 
              src={post.mediaUrl} 
              className="w-full h-auto max-h-[500px] object-contain mx-auto" 
              alt="shared media" 
              loading="lazy"
            />
          </div>
        </div>
      )}

      <div className="px-8 py-6 border-t border-slate-800/20 flex items-center gap-10 bg-slate-900/10">
        <button 
          onClick={handleLike}
          className={`flex items-center gap-3 transition-all ${liked ? 'text-blue-500 scale-110' : 'text-slate-600 hover:text-slate-400'}`}
        >
          <Heart 
            size={28} 
            fill={liked ? "currentColor" : "none"} 
            className={liked ? 'luminous-heart animate-heart' : 'transition-transform'} 
          />
          <span className="font-black text-sm">{totalLikes > 0 ? totalLikes : ''}</span>
        </button>
        
        <button className="text-slate-700 hover:text-blue-500 transition-colors">
          <Share2 size={24} />
        </button>

        <div className="flex-1 flex justify-end items-center gap-2">
           <ShieldCheck size={14} className="text-blue-500/40" />
           <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest">E2E Sync</span>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
