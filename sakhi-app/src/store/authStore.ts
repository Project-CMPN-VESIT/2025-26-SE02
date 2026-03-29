import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Matches the actual backend response shape from auth.controller.ts
export interface User {
  id: string;
  phoneNumber: string;
  role: 'USER' | 'ADMIN' | 'SELLER' | 'guest' | 'seller'; // Added 'seller' to match mock
  createdAt: string;
  profile?: {
    fullName?: string;
    avatarUrl?: string;
    avatarPublicId?: string;
    city?: string;
    state?: string;
    language?: string;
    points?: number;
    bio?: string;
    village?: string;
  };
  badges?: string[];
  progress?: {
    skillsLearned: number;
    productsListed: number;
    articlesRead: number;
  };
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => Promise<void>;
  loginAsGuest: () => void;
  logout: () => Promise<void>;
  setLoading: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isGuest: false,
  isLoading: false,

  login: async (user, token) => {
    // Key 'accessToken' matches what api.ts interceptor reads
    await AsyncStorage.setItem('accessToken', token);
    set({ user, accessToken: token, isAuthenticated: true, isGuest: false });
  },

  loginAsGuest: () => {
    const guestUser: User = {
      id: 'guest',
      phoneNumber: '',
      role: 'guest',
      createdAt: new Date().toISOString(),
      profile: { fullName: 'Guest', points: 0 },
      badges: [],
      progress: { skillsLearned: 0, productsListed: 0, articlesRead: 0 },
    };
    set({ user: guestUser, isAuthenticated: false, isGuest: true });
  },

  logout: async () => {
    // Both keys match what api.ts uses
    await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
    set({ user: null, accessToken: null, isAuthenticated: false, isGuest: false });
  },

  setLoading: (v) => set({ isLoading: v }),
}));
