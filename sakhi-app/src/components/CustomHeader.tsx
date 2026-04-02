import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { useUIStore } from '../store/uiStore';
import { BilingualText } from './BilingualText';
import { useAccessibilityStore } from '../store/accessibilityStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface CustomHeaderProps {
  EnglishTitle: string;
  HindiTitle: string;
  ShowBackButton?: boolean;
}

export const CustomHeader = ({ EnglishTitle, HindiTitle, ShowBackButton = false }: CustomHeaderProps) => {
  const appNavigation = useNavigation();
  const { toggleDrawer } = useUIStore();
  const { fontScale: appFontScale, toggleMagnifier } = useAccessibilityStore();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top }]}>
      <View style={styles.appBarContainer}>
        <View style={styles.leftButtonGroup}>
          {ShowBackButton ? (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => appNavigation.goBack()}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Go back / वापस जाएं"
              accessibilityHint="Returns to the previous screen / पिछली स्क्रीन पर वापस जाता है"
            >
              <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={toggleDrawer}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Open menu / मेनू खोलें"
              accessibilityHint="Opens the navigation drawer / नेविगेशन ड्रॉअर खोलता है"
            >
              <Ionicons name="menu" size={28} color={Colors.textPrimary} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.centerTitleContainer}>
          <BilingualText 
            textEn={EnglishTitle} 
            textHi={HindiTitle} 
            style={styles.headerTitleText} 
            showBoth={false} 
          />
        </View>

        <View style={styles.rightButtonGroup}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={toggleMagnifier}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={appFontScale > 1 ? 'Decrease font size / फौंट आकार घटाएं' : 'Increase font size / फौंट आकार बढ़ाएं'}
            accessibilityHint="Toggles text magnification / पाठ विवर्धन टॉगल करता है"
          >
            <Ionicons 
              name={appFontScale > 1 ? "search" : "search-outline"} 
              size={24} 
              color={appFontScale > 1 ? Colors.primary : Colors.textPrimary} 
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => {}}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Notifications / सूचनाएं"
            accessibilityHint="View your notifications / अपनी सूचनाएं देखें"
          >
            <Ionicons name="notifications-outline" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: Colors.white,
    zIndex: 100,
  },
  appBarContainer: {
    height: 64, // The padding is now applied to inner spacing or outer wrapper, so making 64 the pure content height
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  leftButtonGroup: {
    position: 'absolute',
    left: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  rightButtonGroup: {
    position: 'absolute',
    right: Spacing.sm,
    flexDirection: 'row', // Ensure icons are in a row
    alignItems: 'center',
    zIndex: 10,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  centerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleText: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
});
