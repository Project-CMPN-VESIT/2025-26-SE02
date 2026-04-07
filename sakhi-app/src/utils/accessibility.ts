import { useAccessibilityStore } from '../store/accessibilityStore';

/**
 * Returns the given base font size multiplied by the user's chosen font scale.
 * Use inside StyleSheet.create() for static reads (does not react to changes).
 */
export const scaledFont = (base: number): number => {
  const { fontScale } = useAccessibilityStore.getState();
  return base * fontScale;
};

/**
 * React hook that returns a function to scale font size.
 * Components using this hook will re-render when fontScale changes.
 */
export const useScaledFont = () => {
  const fontScale = useAccessibilityStore(state => state.fontScale);
  return (base: number) => base * fontScale;
};
