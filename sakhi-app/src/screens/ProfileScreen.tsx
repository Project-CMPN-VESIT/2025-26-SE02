import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { BadgeChip } from '../components/BadgeChip';
import { ProgressBar } from '../components/ProgressBar';
import { BilingualText } from '../components/BilingualText';
import { useAuthStore } from '../store/authStore';
import { MOCK_USER, MOCK_COURSES } from '../data/mockData';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CustomHeader } from '../components/CustomHeader';

const { width } = Dimensions.get('window');

export const ProfileScreen = () => {
  const { t: AppTranslations, i18n } = useTranslation();
  const { logout: UserLogoutAction, user } = useAuthStore();
  const [ActiveTabCategory, setActiveTabCategory] = useState<'skills' | 'products' | 'settings'>('skills');

  const ActiveUserProfile = user?.id === 'guest' ? MOCK_USER : user || MOCK_USER;

  const NavigationTabButton = ({ id, label }: { id: 'skills' | 'products' | 'settings', label: string }) => (
    <TouchableOpacity 
      style={[styles.tabBtn, ActiveTabCategory === id && styles.activeTabBtn]} 
      onPress={() => setActiveTabCategory(id)}
    >
      <Text style={[styles.tabBtnText, ActiveTabCategory === id && styles.activeTabBtnText]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Profile" HindiTitle="प्रोफाइल" />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeaderSection}>
          <Image 
            source={{ uri: 'file:///C:/Users/TANVI/.gemini/antigravity/brain/310072ee-816c-492e-b2d5-25aed2d5716d/indian_woman_tailoring_work_1774381829967.png' }} 
            style={styles.profileBgImage}
            blurRadius={2}
          />
          <LinearGradient colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.7)']} style={StyleSheet.absoluteFill} />
          
          <View style={styles.profileInfoOverlay}>
            <Image 
              source={require('../../assets/images/profile.png')} 
              style={styles.avatar} 
            />
            <Text style={styles.userNameText}>{ActiveUserProfile.profile?.fullName || 'Sakhi'}</Text>
            <Text style={styles.userSubText}>{AppTranslations('Member since {{date}}', { date: 'Jan 2026' })}</Text>
          </View>
        </View>

        <View style={styles.tabsContainer}>
          <NavigationTabButton id="skills" label={AppTranslations('My Skills')} />
          <NavigationTabButton id="products" label={AppTranslations('My Products')} />
          <NavigationTabButton id="settings" label={AppTranslations('Settings')} />
        </View>

        <View style={styles.tabContent}>
          {ActiveTabCategory === 'skills' && (
            MOCK_COURSES.filter(c => c.enrolled).map(course => (
              <Card key={course.id} style={styles.courseCard}>
                <View style={styles.courseHeader}>
                  <BilingualText 
                    textEn={course.title_en} 
                    textHi={course.title_hi} 
                    style={styles.courseTitle}
                  />
                  {course.certified && (
                    <View style={styles.certifiedBadge}>
                      <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                      <Text style={styles.certifiedText}>{AppTranslations('Certified')}</Text>
                    </View>
                  )}
                </View>
                <ProgressBar progress={course.progress} color={course.certified ? Colors.success : Colors.primary} />
                <Text style={styles.progressPct}>{course.progress}%</Text>
              </Card>
            ))
          )}

          {ActiveTabCategory === 'products' && (
            <View style={styles.emptyState}>
              <Ionicons name="cart-outline" size={64} color={Colors.grey} />
              <Text style={styles.emptyText}>{AppTranslations('Create Seller Profile Prompt')}</Text>
              <TouchableOpacity style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>{AppTranslations('Get Started')}</Text>
              </TouchableOpacity>
            </View>
          )}

          {ActiveTabCategory === 'settings' && (
            <View>
              <TouchableOpacity style={styles.settingsItem} onPress={() => {
                const newLang = i18n.language === 'en' ? 'hi' : 'en';
                i18n.changeLanguage(newLang);
              }}>
                <Ionicons name="language-outline" size={22} color={Colors.primary} />
                <Text style={styles.settingsText}>{AppTranslations('Language')}</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.grey} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.settingsItem}>
                <Ionicons name="notifications-outline" size={22} color={Colors.secondary} />
                <Text style={styles.settingsText}>{AppTranslations('Notifications')}</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.grey} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.settingsItem} onPress={UserLogoutAction}>
                <Ionicons name="log-out-outline" size={22} color={Colors.error} />
                <Text style={[styles.settingsText, { color: Colors.error }]}>{AppTranslations('Logout')}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  profileHeaderSection: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  profileBgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  profileInfoOverlay: {
    alignItems: 'center',
    zIndex: 2,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: Colors.white,
  },
  profileAvatar: {
    borderWidth: 3,
    borderColor: Colors.white,
  },
  userNameText: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.white,
    marginTop: 10,
  },
  userSubText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  tabsContainer: { 
    flexDirection: 'row', 
    backgroundColor: Colors.white, 
    marginHorizontal: Spacing.lg, 
    marginTop: -20, 
    borderRadius: 15,
    padding: 6,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  tabBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  activeTabBtn: { backgroundColor: Colors.primary + '15' },
  tabBtnText: { fontSize: 12, fontWeight: Typography.fontWeightSemiBold, color: Colors.textSecondary },
  activeTabBtnText: { color: Colors.primary },
  tabContent: { padding: Spacing.lg, marginTop: 10 },
  courseCard: { padding: Spacing.md, marginBottom: Spacing.md },
  courseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  courseTitle: { fontWeight: Typography.fontWeightBold, flex: 1 },
  certifiedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.success + '15', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  certifiedText: { fontSize: 10, color: Colors.success, fontWeight: Typography.fontWeightBold, marginLeft: 4 },
  progressPct: { fontSize: 12, color: Colors.textSecondary, textAlign: 'right', marginTop: 4 },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: Typography.fontSizeBase, color: Colors.textSecondary, marginVertical: 20, textAlign: 'center' },
  primaryBtn: { backgroundColor: Colors.primary, paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25 },
  primaryBtnText: { color: Colors.white, fontWeight: Typography.fontWeightBold },
  settingsItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: Colors.white, 
    padding: 16, 
    borderRadius: 12, 
    marginBottom: 10 
  },
  settingsText: { flex: 1, marginLeft: 15, fontSize: Typography.fontSizeBase, fontWeight: Typography.fontWeightMedium },
});
