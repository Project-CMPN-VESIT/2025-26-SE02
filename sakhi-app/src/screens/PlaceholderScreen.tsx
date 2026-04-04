import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { useScaledFont } from '../utils/accessibility';

export const PlaceholderScreen = ({ name }: { name: string }) => (
  <View style={styles.container}>
    <Text style={styles.text}>{name} Screen</Text>
    <Text style={styles.subtext}>Coming Soon...</Text>
  </View>
);

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: scaledFont(Typography.fontSizeXL),
    fontWeight: Typography.fontWeightBold,
    color: Colors.primary,
  },
  subtext: {
    fontSize: scaledFont(Typography.fontSizeBase),
    color: Colors.textSecondary,
    marginTop: 8,
  },
});
