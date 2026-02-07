
import { Post, User } from '../types';

const POSTS_KEY = 'sharlima_posts';
const USERS_KEY = 'sharlima_users';
const CURRENT_USER_KEY = 'sharlima_current_user';

export const savePost = (post: Post) => {
  const posts = getPosts();
  localStorage.setItem(POSTS_KEY, JSON.stringify([post, ...posts]));
};

export const getPosts = (): Post[] => {
  const posts = localStorage.getItem(POSTS_KEY);
  return posts ? JSON.parse(posts) : [];
};

export const updatePostLike = (postId: string, liked: boolean) => {
  const posts = getPosts();
  const updated = posts.map(p => {
    if (p.id === postId) {
      return {
        ...p,
        likes: liked ? p.likes + 1 : Math.max(0, p.likes - 1),
        likedByMe: liked
      };
    }
    return p;
  });
  localStorage.setItem(POSTS_KEY, JSON.stringify(updated));
};

export const saveUser = (user: User, password?: string) => {
  const users = getUsers();
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, { ...user, password }]));
};

export const getUsers = () => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

export const setCurrentUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem(CURRENT_USER_KEY);
  return user ? JSON.parse(user) : null;
};

// Initialize with some mock data if empty
export const initializeApp = () => {
  if (getPosts().length === 0) {
    const mockPosts: Post[] = [
      {
        id: '1',
        userId: 'system-1',
        username: 'Sharlima_Official',
        userAvatar: 'https://picsum.photos/seed/sharlima/100/100',
        content: 'Benvenuti su Sharlima! Il nuovo modo di connettersi attraverso la bellezza e i cuori blu.',
        mediaUrl: 'https://picsum.photos/seed/sharlima-welcome/800/600',
        timestamp: Date.now() - 3600000,
        likes: 124,
        likedByMe: false
      },
      {
        id: '2',
        userId: 'system-2',
        username: 'DesignLover',
        userAvatar: 'https://picsum.photos/seed/art/100/100',
        content: 'Amo questo design notturno. Molto rilassante per gli occhi!',
        timestamp: Date.now() - 7200000,
        likes: 45,
        likedByMe: false
      }
    ];
    localStorage.setItem(POSTS_KEY, JSON.stringify(mockPosts));
  }
};
