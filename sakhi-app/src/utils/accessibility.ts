import { useAccessibilityStore } from '../store/accessibilityStore';

/**
 * Returns the given base font size multiplied by the user's chosen font scale.
 * Use inside StyleSheet.create() for static reads, or inside component render
 * for reactive updates when fontScale changes.
 */
export const scaledFont = (base: number): number => {
  const { fontScale } = useAccessibilityStore.getState();
  return base * fontScale;
};
