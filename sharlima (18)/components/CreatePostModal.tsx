
import React, { useState, useRef } from 'react';
import { gun, user, P2P_KEYS, getAvatar, compressImage } from '../services/p2p';
import { X, Sparkles, Loader2, Image as ImageIcon, Trash2 } from 'lucide-react';

export const CreatePostModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCompressing(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string);
        setImage(compressed);
        setCompressing(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePost = async () => {
    if ((!text.trim() && !image) || !user.is) return;
    setLoading(true);

    const postId = `post_${Date.now()}_${user.is.pub.slice(0, 5)}`;
    
    // In un sistema P2P, l'avatar e l'username devono essere passati 
    // ma la directory utenti farà da fonte di verità.
    const newPost = {
      id: postId,
      userId: user.is.pub,
      username: user.is.alias,
      userAvatar: getAvatar(user.is.pub),
      content: text.trim(),
      mediaUrl: image || undefined, // Qui l'immagine è ora < 80KB
      timestamp: Date.now(),
    };

    gun.get(P2P_KEYS.POSTS).get(postId).put(newPost, (ack: any) => {
      setLoading(false);
      if (!ack.err) {
        onClose();
      } else {
        alert("Errore di sincronizzazione: " + ack.err);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-[3rem] p-8 space-y-6 shadow-2xl">
        <div className="flex justify-between items-center">
          <h3 className="font-black text-xs uppercase tracking-widest text-blue-500">Condividi Luce</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white p-2"><X size={24} /></button>
        </div>

        <textarea 
          autoFocus
          className="w-full h-32 bg-transparent text-xl font-bold text-white placeholder-slate-800 outline-none resize-none"
          placeholder="Dillo al mondo..."
          value={text}
          onChange={e => setText(e.target.value)}
        />

        {compressing && (
          <div className="flex items-center gap-3 text-blue-400 py-4">
            <Loader2 className="animate-spin" size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">Ottimizzazione immagine...</span>
          </div>
        )}

        {image && !compressing && (
          <div className="relative group rounded-3xl overflow-hidden border border-slate-800 bg-black">
            <img src={image} className="w-full max-h-60 object-contain" alt="upload preview" />
            <button 
              onClick={() => setImage(null)}
              className="absolute top-4 right-4 bg-red-600/80 backdrop-blur-md p-2 rounded-full text-white shadow-lg hover:bg-red-600"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
          <button 
            disabled={compressing}
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 text-slate-500 hover:text-blue-500 transition-colors disabled:opacity-20"
          >
            <ImageIcon size={24} />
            <span className="text-[10px] font-black uppercase tracking-widest">Foto</span>
          </button>
          <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />

          <button 
            disabled={loading || compressing || (!text.trim() && !image)}
            onClick={handlePost}
            className="bg-blue-600 px-10 py-4 rounded-2xl text-white font-black uppercase text-[10px] tracking-widest flex items-center gap-2 hover:bg-blue-500 disabled:opacity-30 transition-all active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
            Posta
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
