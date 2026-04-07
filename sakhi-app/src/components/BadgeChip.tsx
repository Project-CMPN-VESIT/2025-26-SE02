import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { useAccessibilityStore } from '../store/accessibilityStore';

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
  const { fontScale } = useAccessibilityStore();

  return (
    <View
      style={[styles.container, { backgroundColor: color + '20', borderColor: color }, style]}
      accessible={true}
      accessibilityRole="text"
      accessibilityLabel={`${labelHi} / ${labelEn}`}
    >
      {icon && <Text style={[styles.icon, { fontSize: 16 * fontScale }]}>{icon}</Text>}
      <View>
        <Text style={[styles.text, { color, fontSize: 12 * fontScale }]}>{labelHi}</Text>
        <Text style={[styles.subtext, { color, fontSize: 10 * fontScale }]}>{labelEn}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
    marginRight: 6,
  },
  text: {
    fontWeight: Typography.fontWeightBold,
  },
  subtext: {
    opacity: 0.8,
  },
});