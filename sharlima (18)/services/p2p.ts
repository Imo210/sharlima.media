
/**
 * Sharlima P2P Engine - VERSIONE PRO CROSS-DEVICE
 */

// Relay stabili e veloci (fondamentali per Netlify)
const PEERS = [
  'https://gun-manhattan.herokuapp.com/gun',
  'https://peer.wallie.io/gun',
  'https://relay.peer.ooo/gun',
  'https://dletta.herokuapp.com/gun'
];

// @ts-ignore
const Gun = window.Gun;
// @ts-ignore
const SEA = window.SEA;

export const gun = Gun({
  peers: PEERS,
  localStorage: true,
  radisk: true
});

export const user = gun.user();

export const P2P_KEYS = {
  POSTS: 'sharlima_vPro_posts',
  USERS: 'sharlima_vPro_directory',
  LIKES: 'sharlima_vPro_likes',
  FOLLOWS: 'sharlima_vPro_follows'
};

/**
 * COMPRESSIONE IMMAGINI (Cruciale per visibilità su altri dispositivi)
 * Riduce le immagini a < 80KB per permettere ai relay P2P di accettarle.
 */
export const compressImage = (base64Str: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 800;
      const MAX_HEIGHT = 800;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      // Esportazione in JPEG con qualità media per massimo risparmio dati
      resolve(canvas.toDataURL('image/jpeg', 0.6));
    };
  });
};

export const p2pCreateUser = (u: string, p: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    user.create(u, p, (ack: any) => {
      if (ack.err) reject(ack.err);
      else resolve(ack);
    });
  });
};

export const p2pAuthUser = (u: string, p: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    user.auth(u, p, (ack: any) => {
      if (ack.err) reject(ack.err);
      else resolve(ack);
    });
  });
};

export const getAvatar = (pub: string) => `https://avatar.iran.liara.run/public/${pub ? pub.charCodeAt(0) % 100 : 1}`;

export const onNetworkStatus = (cb: (status: boolean) => void) => {
  let isOnline = false;
  const timer = setInterval(() => {
    // @ts-ignore
    const peers = gun._.opt.peers;
    const connected = Object.keys(peers).some(k => peers[k].wire && peers[k].wire.readyState === 1);
    if (connected !== isOnline) {
      isOnline = connected;
      cb(isOnline);
    }
  }, 2000);
  return () => clearInterval(timer);
};

export const toggleLikeP2P = (postId: string, isLiked: boolean) => {
  if (!user.is) return;
  const myPub = user.is.pub;
  // Usiamo un nodo specifico per i like del post per facilitare il conteggio globale
  gun.get(P2P_KEYS.LIKES).get(postId).get(myPub).put(isLiked ? { ts: Date.now() } : null);
};

export const toggleFollowP2P = (targetPub: string, isFollowing: boolean) => {
  if (!user.is) return;
  gun.get(P2P_KEYS.FOLLOWS).get(user.is.pub).get(targetPub).put(isFollowing ? { ts: Date.now() } : null);
};

export const getReadableName = (pub: string, alias?: string) => {
  if (alias && alias.length < 25) return alias;
  return `User_${pub ? pub.substring(0, 6) : 'Guest'}`;
};
