import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { useAccessibilityStore } from '../store/accessibilityStore';

export const PlaceholderScreen = ({ name }: { name: string }) => {
  const { fontScale } = useAccessibilityStore();

  return (
    <View style={styles.container}>
      <Text style={[styles.text, { fontSize: Typography.fontSizeXL * fontScale }]}>
        {name} Screen
      </Text>
      <Text style={[styles.subtext, { fontSize: Typography.fontSizeBase * fontScale }]}>
        Coming Soon...
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: Typography.fontWeightBold,
    color: Colors.primary,
  },
  subtext: {
    color: Colors.textSecondary,
    marginTop: 8,
  },
});