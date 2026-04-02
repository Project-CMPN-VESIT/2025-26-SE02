import { create } from 'zustand';
import NetInfo from '@react-native-community/netinfo';

interface NetworkState {
  isOnline: boolean;
  setOnline: (status: boolean) => void;
}

export const useNetworkStore = create<NetworkState>((set) => {
  // Subscribe to network state changes
  NetInfo.addEventListener(state => {
    set({ isOnline: state.isConnected ?? true });
  });

  return {
    isOnline: true,
    setOnline: (status: boolean) => set({ isOnline: status }),
  };
});
