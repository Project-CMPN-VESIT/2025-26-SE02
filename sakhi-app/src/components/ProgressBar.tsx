import React from 'react';
import { View, StyleSheet, Text, ViewStyle, StyleProp } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { scaledFont } from '../utils/accessibility';

interface Props {
  progress: number; // 0 to 100
  color?: string;
  height?: number;
  showText?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const ProgressBar: React.FC<Props> = ({ 
  progress, 
  color = Colors.primary, 
  height = 8,
  showText = false,
  style
}) => {
  const clampProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <View
      style={[styles.container, style]}
      accessible={true}
      accessibilityRole="progressbar"
      accessibilityLabel={`Progress: ${clampProgress}% / प्रगति: ${clampProgress}%`}
      accessibilityValue={{ min: 0, max: 100, now: clampProgress }}
    >
      <View style={[styles.background, { height, borderRadius: height / 2 }]}>
        <View 
          style={[
            styles.fill, 
            { 
              width: `${clampProgress}%`, 
              backgroundColor: color,
              borderRadius: height / 2
            }
          ]} 
        />
      </View>
      {showText && (
        <Text style={styles.text}>{clampProgress}%</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.xs,
    width: '100%',
  },
  background: {
    backgroundColor: Colors.lightGrey,
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  text: {
    fontSize: scaledFont(Typography.fontSizeXS),
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: 'right',
  },
});
