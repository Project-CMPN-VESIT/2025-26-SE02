import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { useScaledFont } from '../utils/accessibility';

interface Props {
  labelEn: string;
  labelHi: string;
  icon?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export const BadgeChip: React.FC<Props> = ({ 
  labelEn, 
  labelHi, 
  icon, 
  color = Colors.secondary,
  style 
}) => {
  return (
    <View
      style={[styles.container, { backgroundColor: color + '20', borderColor: color }, style]}
      accessible={true}
      accessibilityRole="text"
      accessibilityLabel={`${labelHi} / ${labelEn}`}
    >
      {icon && <Text style={styles.icon}>{icon}</Text>}
      <View>
        <Text style={[styles.text, { color }]}>{labelHi}</Text>
        <Text style={[styles.subtext, { color }]}>{labelEn}</Text>
      </View>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Spacing.borderRadiusFull,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  icon: {
    fontSize: scaledFont(16),
    marginRight: 6,
  },
  text: {
    fontSize: scaledFont(12),
    fontWeight: Typography.fontWeightBold,
  },
  subtext: {
    fontSize: scaledFont(10),
    opacity: 0.8,
  },
});
