import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity, StyleProp } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing } from '../constants/typography';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  noPadding?: boolean;
  accessible?: boolean;
  accessibilityRole?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export const Card: React.FC<Props> = ({ children, style, onPress, noPadding = false, accessibilityLabel, accessibilityHint }) => {
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container 
      onPress={onPress} 
      activeOpacity={0.9}
      style={[
        styles.card, 
        !noPadding && styles.padding, 
        style
      ]}
      {...(onPress ? {
        accessible: true,
        accessibilityRole: 'button',
        accessibilityLabel: accessibilityLabel,
        accessibilityHint: accessibilityHint,
      } : {})}
    >
      {children}
    </Container>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: Spacing.borderRadiusLg,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  padding: {
    padding: Spacing.cardPadding,
  },
});
