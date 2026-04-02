import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/colors';
import { Typography, Spacing } from '../constants/typography';
import { scaledFont } from '../utils/accessibility';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outlined' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  icon?: React.ReactNode;
  gradient?: string[];
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export const Button: React.FC<Props> = ({
  title, onPress, variant = 'primary', size = 'md',
  loading = false, disabled = false, style, textStyle, icon, gradient,
  accessibilityLabel, accessibilityHint,
}) => {
  const isOutlined = variant === 'outlined';
  const isGhost = variant === 'ghost';

  const containerStyle = [
    styles.base,
    styles[size],
    isOutlined && styles.outlined,
    isGhost && styles.ghost,
    disabled && styles.disabled,
    style,
  ];

  const text = (
    <Text style={[styles.text, styles[`text_${size}` as keyof typeof styles], isOutlined && styles.textOutlined, isGhost && styles.textGhost, textStyle]}>
      {icon && <>{icon} </>}{title}
    </Text>
  );

  if (loading) {
    return (
      <TouchableOpacity
        style={containerStyle}
        disabled
        activeOpacity={0.8}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        accessibilityState={{ busy: true, disabled: true }}
      >
        <ActivityIndicator color={isOutlined ? Colors.primary : Colors.white} />
      </TouchableOpacity>
    );
  }

  if (gradient && !isOutlined) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.85}
        style={[styles.gradientWrapper, style]}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled }}
      >
        <LinearGradient colors={gradient as any} style={[styles.base, styles[size]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
          {text}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const bgColor = variant === 'primary' ? Colors.primary : variant === 'secondary' ? Colors.secondary : 'transparent';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      style={[containerStyle, { backgroundColor: bgColor }]}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
    >
      {text}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: Spacing.borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    minHeight: Spacing.tapTarget,
  },
  sm: { paddingHorizontal: 12, paddingVertical: 8, minHeight: 36 },
  md: { paddingHorizontal: 20, paddingVertical: 12, minHeight: Spacing.tapTarget },
  lg: { paddingHorizontal: 28, paddingVertical: 16, minHeight: 56 },
  outlined: { borderWidth: 2, borderColor: Colors.secondary, backgroundColor: 'transparent' },
  ghost: { backgroundColor: 'transparent' },
  disabled: { opacity: 0.5 },
  gradientWrapper: { borderRadius: Spacing.borderRadius, overflow: 'hidden' },
  text: { color: Colors.white, fontWeight: Typography.fontWeightSemiBold, letterSpacing: 0.3 },
  text_sm: { fontSize: scaledFont(Typography.fontSizeSM) },
  text_md: { fontSize: scaledFont(Typography.fontSizeBase) },
  text_lg: { fontSize: scaledFont(Typography.fontSizeMD) },
  textOutlined: { color: Colors.secondary },
  textGhost: { color: Colors.primary },
});
