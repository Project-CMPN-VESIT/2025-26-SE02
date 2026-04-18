import React from 'react';
import { Text, StyleSheet, TextStyle, StyleProp } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { useAccessibilityStore } from '../store/accessibilityStore';

interface Props {
  textEn: string;
  textHi: string;
  textMr?: string;
  style?: StyleProp<TextStyle>;
  secondaryStyle?: StyleProp<TextStyle>;
  showBoth?: boolean;
  numberOfLines?: number;
}

export const MultilingualText: React.FC<Props> = ({
  textEn,
  textHi,
  textMr,
  style,
  secondaryStyle,
  showBoth = false,
  numberOfLines,
}) => {
  const { i18n } = useTranslation();
  const { fontScale } = useAccessibilityStore();
  
  const currentLang = i18n.language;

  const getPrimaryText = () => {
    switch (currentLang) {
      case 'hi': return textHi || textEn;
      case 'mr': return textMr || textEn;
      default: return textEn;
    }
  };

  const getSecondaryText = () => {
    // If showBoth is true, show English for local languages, or Hindi for English
    if (currentLang === 'en') return textHi;
    return textEn;
  };

  const dynamicPrimaryStyle: TextStyle = {
    fontSize: (StyleSheet.flatten(style)?.fontSize || Typography.fontSizeBase) * fontScale,
    lineHeight: (StyleSheet.flatten(style)?.lineHeight || (StyleSheet.flatten(style)?.fontSize || Typography.fontSizeBase) * 1.5) * fontScale,
  };

  const dynamicSecondaryStyle: TextStyle = {
    fontSize: (StyleSheet.flatten(secondaryStyle)?.fontSize || Typography.fontSizeSM) * fontScale,
    marginTop: 2 * fontScale,
  };

  if (showBoth) {
    return (
      <>
        <Text style={[styles.primary, dynamicPrimaryStyle, style]} numberOfLines={numberOfLines}>
          {getPrimaryText()}
        </Text>
        <Text style={[styles.secondary, dynamicSecondaryStyle, secondaryStyle]} numberOfLines={numberOfLines}>
          {getSecondaryText()}
        </Text>
      </>
    );
  }

  return (
    <Text style={[styles.primary, dynamicPrimaryStyle, style]} numberOfLines={numberOfLines}>
      {getPrimaryText()}
    </Text>
  );
};

const styles = StyleSheet.create({
  primary: {
    fontSize: Typography.fontSizeBase,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightRegular,
  },
  secondary: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
