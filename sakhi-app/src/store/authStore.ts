import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

// Matches the actual backend response shape from auth.controller.ts
export interface User {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN' | 'SELLER' | 'seller';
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
  isLoading: boolean;
  login: (user: User, token: string) => Promise<void>;
  logout: () => Promise<void>;
  setLoading: (v: boolean) => void;
  initialize: () => Promise<void>;
  updateUserRole: (role: User['role']) => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: async () => {
    try {
      const keys = ['accessToken', 'refreshToken', 'userData'];
      const stores = await AsyncStorage.multiGet(keys);
      const map = Object.fromEntries(stores);
      
      const storedAccessToken = map['accessToken'];
      const storedUserData = map['userData'];

      if (storedAccessToken && storedUserData) {
        try {
          // Verify session with the backend
          const response = await api.get('/users/me');
          const user = response.data;
          await AsyncStorage.setItem('userData', JSON.stringify(user));
          set({ user, accessToken: storedAccessToken, isAuthenticated: true });
        } catch (error: any) {
          const status = error?.response?.status;
          
          if (status === 401) {
            // Genuine auth failure — token is invalid/expired, must logout
            console.warn('[Auth] Token rejected by server (401), logging out.');
            await get().logout();
          } else {
            // Network error or server down — restore from cache so app still works
            console.warn('[Auth] Server unreachable during init, using cached session.');
            try {
              const cachedUser = JSON.parse(storedUserData);
              set({ user: cachedUser, accessToken: storedAccessToken, isAuthenticated: true });
            } catch {
              await get().logout();
            }
          }
        }
      }
      set({ isLoading: false });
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
    set({ user, accessToken: token, isAuthenticated: true });
  },

  logout: async () => {
    await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userData']);
    set({ user: null, accessToken: null, isAuthenticated: false });
  },

  updateUserRole: async (role) => {
    const { user } = get();
    if (user) {
      const updatedUser = { ...user, role };
      await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
      set({ user: updatedUser });
    }
  },

  refreshUser: async () => {
    try {
      const response = await api.get('/users/me');
      const user = response.data;
      await AsyncStorage.setItem('userData', JSON.stringify(user));
      set({ user });
    } catch (error) {
      console.error('Auth refreshUser error:', error);
    }
  },

  setLoading: (v) => set({ isLoading: v }),
}));
