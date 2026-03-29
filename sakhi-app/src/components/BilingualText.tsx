import React from 'react';
import { Text, StyleSheet, TextStyle, StyleProp } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { useAccessibilityStore } from '../store/accessibilityStore';

interface Props {
  textEn: string;
  textHi: string;
  style?: StyleProp<TextStyle>;
  hiStyle?: StyleProp<TextStyle>;
  showBoth?: boolean;
  numberOfLines?: number;
}

export const BilingualText: React.FC<Props> = ({
  textEn,
  textHi,
  style,
  hiStyle,
  showBoth = false,
  numberOfLines,
}) => {
  const { i18n } = useTranslation();
  const { fontScale } = useAccessibilityStore();
  const isHindi = i18n.language === 'hi';

  const dynamicPrimaryStyle: TextStyle = {
    fontSize: (StyleSheet.flatten(style)?.fontSize || Typography.fontSizeBase) * fontScale,
    lineHeight: (StyleSheet.flatten(style)?.lineHeight || (StyleSheet.flatten(style)?.fontSize || Typography.fontSizeBase) * 1.5) * fontScale,
  };

  const dynamicSecondaryStyle: TextStyle = {
    fontSize: (StyleSheet.flatten(hiStyle)?.fontSize || Typography.fontSizeSM) * fontScale,
    marginTop: 2 * fontScale,
  };

  if (showBoth) {
    return (
      <>
        <Text style={[styles.primary, dynamicPrimaryStyle, style]} numberOfLines={numberOfLines}>{isHindi ? textHi : textEn}</Text>
        <Text style={[styles.secondary, dynamicSecondaryStyle, hiStyle]} numberOfLines={numberOfLines}>{isHindi ? textEn : textHi}</Text>
      </>
    );
  }

  return (
    <Text style={[styles.primary, dynamicPrimaryStyle, style]} numberOfLines={numberOfLines}>
      {isHindi ? textHi : textEn}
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
