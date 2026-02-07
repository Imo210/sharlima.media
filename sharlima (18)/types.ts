
export interface User {
  id: string; // La chiave pubblica (PUB) di Gun
  username: string;
  avatar: string;
  bio: string;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  content: string;
  mediaUrl?: string;
  timestamp: number;
  likes?: number;
  likedByMe?: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
