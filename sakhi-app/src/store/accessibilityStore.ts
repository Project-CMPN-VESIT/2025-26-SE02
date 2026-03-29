import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AccessibilityState {
  fontScale: number;
  setFontScale: (scale: number) => void;
  toggleMagnifier: () => void;
}

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set) => ({
      fontScale: 1.0,
      setFontScale: (scale) => set({ fontScale: scale }),
      toggleMagnifier: () => set((state) => {
        if (state.fontScale >= 1.4) return { fontScale: 1.0 };
        return { fontScale: state.fontScale + 0.2 };
      }),
    }),
    {
      name: 'accessibility-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
