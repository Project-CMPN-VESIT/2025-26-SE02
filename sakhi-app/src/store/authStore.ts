import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Matches the actual backend response shape from auth.controller.ts
export interface User {
  id: string;
  phoneNumber: string;
  role: 'USER' | 'ADMIN' | 'SELLER' | 'guest' | 'seller';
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
  initialize: () => Promise<void>;
  updateUserRole: (role: User['role']) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isGuest: false,
  isLoading: true,

  initialize: async () => {
    try {
      const [token, userJson] = await AsyncStorage.multiGet(['accessToken', 'userData']);
      const accessToken = token[1];
      const userData = userJson[1];

      if (accessToken && userData) {
        const user = JSON.parse(userData) as User;
        set({ user, accessToken, isAuthenticated: true, isGuest: false, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (e) {
      console.error('Auth initialize error:', e);
      set({ isLoading: false });
    }
  },

  login: async (user, token) => {
    await AsyncStorage.multiSet([
      ['accessToken', token],
      ['userData', JSON.stringify(user)],
    ]);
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
    await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userData']);
    set({ user: null, accessToken: null, isAuthenticated: false, isGuest: false });
  },

  updateUserRole: async (role) => {
    const { user } = get();
    if (user) {
      const updatedUser = { ...user, role };
      await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
      set({ user: updatedUser });
    }
  },

  setLoading: (v) => set({ isLoading: v }),
}));
