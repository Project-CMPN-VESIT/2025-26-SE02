import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Image,
  Modal, TextInput, SafeAreaView, KeyboardAvoidingView, Platform,
} from 'react-native';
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
import { useScaledFont } from '../utils/accessibility';

const { width } = Dimensions.get('window');
const PHONE_REGEX = /^[6-9]\d{9}$/;

export const ProfileScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations, i18n } = useTranslation();
  const { logout: UserLogoutAction, user } = useAuthStore();
  const [ActiveTabCategory, setActiveTabCategory] = useState<'skills' | 'products' | 'settings'>('skills');
  const [editModalVisible, setEditModalVisible] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPin, setEditPin] = useState('');
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [pinError, setPinError] = useState('');

  const ActiveUserProfile = user?.id === 'guest' ? MOCK_USER : user || MOCK_USER;

  const validateName = (value: string) => {
    if (!value.trim()) {
      setNameError('Full name is required / पूरा नाम आवश्यक है');
    } else {
      setNameError('');
    }
  };

  const validatePhone = (value: string) => {
    if (!value.trim()) {
      setPhoneError('Mobile number is required / मोबाइल नंबर आवश्यक है');
    } else if (!PHONE_REGEX.test(value.trim())) {
      setPhoneError('Enter a valid 10-digit Indian mobile number / मान्य 10-अंकीय मोबाइल नंबर दर्ज करें');
    } else {
      setPhoneError('');
    }
  };

  const validatePin = (value: string) => {
    if (!value.trim()) {
      setPinError('PIN is required / पिन आवश्यक है');
    } else if (value.trim().length !== 4) {
      setPinError('PIN must be exactly 4 digits / पिन ठीक 4 अंकों का होना चाहिए');
    } else {
      setPinError('');
    }
  };

  const isEditFormValid =
    editName.trim().length > 0 &&
    PHONE_REGEX.test(editPhone.trim()) &&
    editPin.trim().length === 4;

  const openEditModal = () => {
    setEditName(ActiveUserProfile.profile?.fullName || '');
    setEditPhone(ActiveUserProfile.phoneNumber || '');
    setEditPin('');
    setNameError('');
    setPhoneError('');
    setPinError('');
    setEditModalVisible(true);
  };

  const handleSaveProfile = () => {
    validateName(editName);
    validatePhone(editPhone);
    validatePin(editPin);
    if (!isEditFormValid) return;
    // TODO: call update profile API
    setEditModalVisible(false);
  };

  const NavigationTabButton = ({ id, label }: { id: 'skills' | 'products' | 'settings', label: string }) => (
    <TouchableOpacity
      style={[styles.tabBtn, ActiveTabCategory === id && styles.activeTabBtn]}
      onPress={() => setActiveTabCategory(id)}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${label} tab`}
      accessibilityHint={`Switch to ${label} tab / ${label} टैब पर जाएं`}
      accessibilityState={{ selected: ActiveTabCategory === id }}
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
            accessible={true}
            accessibilityRole="image"
            accessibilityLabel="Profile background image / प्रोफाइल पृष्ठभूमि छवि"
          />
          <LinearGradient colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.7)']} style={StyleSheet.absoluteFill} />

          <View style={styles.profileInfoOverlay}>
            <Image
              source={require('../../assets/images/profile.png')}
              style={styles.avatar}
              accessible={true}
              accessibilityRole="image"
              accessibilityLabel={`${ActiveUserProfile.profile?.fullName || 'User'}'s profile picture / प्रोफाइल फोटो`}
            />
            <Text style={styles.userNameText}>{ActiveUserProfile.profile?.fullName || 'Sakhi'}</Text>
            <Text style={styles.userSubText}>{AppTranslations('Member since {{date}}', { date: 'Jan 2026' })}</Text>
            <TouchableOpacity
              style={styles.editProfileBtn}
              onPress={openEditModal}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Edit profile / प्रोफाइल संपादित करें"
              accessibilityHint="Opens a form to edit your profile details / प्रोफाइल विवरण संपादित करने के लिए फ़ॉर्म खोलता है"
            >
              <Ionicons name="pencil-outline" size={14} color={Colors.white} />
              <Text style={styles.editProfileBtnText}>Edit Profile / प्रोफाइल संपादित करें</Text>
            </TouchableOpacity>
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
                    <View
                      style={styles.certifiedBadge}
                      accessible={true}
                      accessibilityLabel="Certified / प्रमाणित"
                    >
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
              <TouchableOpacity
                style={styles.primaryBtn}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Get started as a seller / विक्रेता के रूप में शुरू करें"
                accessibilityHint="Set up your seller profile / अपना विक्रेता प्रोफाइल सेट करें"
              >
                <Text style={styles.primaryBtnText}>{AppTranslations('Get Started')}</Text>
              </TouchableOpacity>
            </View>
          )}

          {ActiveTabCategory === 'settings' && (
            <View>
              <TouchableOpacity
                style={styles.settingsItem}
                onPress={() => {
                  const newLang = i18n.language === 'en' ? 'hi' : 'en';
                  i18n.changeLanguage(newLang);
                }}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Change language / भाषा बदलें"
                accessibilityHint="Toggle between English and Hindi / अंग्रेज़ी और हिंदी के बीच स्विच करें"
              >
                <Ionicons name="language-outline" size={22} color={Colors.primary} />
                <Text style={styles.settingsText}>{AppTranslations('Language')}</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.grey} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.settingsItem}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Notifications settings / सूचना सेटिंग"
                accessibilityHint="Manage your notification preferences / अपनी अधिसूचना प्राथमिकताएं प्रबंधित करें"
              >
                <Ionicons name="notifications-outline" size={22} color={Colors.secondary} />
                <Text style={styles.settingsText}>{AppTranslations('Notifications')}</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.grey} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.settingsItem}
                onPress={UserLogoutAction}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Logout / लॉगआउट"
                accessibilityHint="Signs you out of your Sakhi account / आपके सखी खाते से साइन आउट करता है"
              >
                <Ionicons name="log-out-outline" size={22} color={Colors.error} />
                <Text style={[styles.settingsText, { color: Colors.error }]}>{AppTranslations('Logout')}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditModalVisible(false)}
        accessibilityViewIsModal={true}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile / प्रोफाइल संपादित करें</Text>
              <TouchableOpacity
                onPress={() => setEditModalVisible(false)}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Close edit profile / संपादन बंद करें"
                accessibilityHint="Closes the edit profile form without saving / बिना सहेजे फ़ॉर्म बंद करता है"
              >
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Full Name */}
            <View style={[styles.inputWrapper, nameError ? styles.inputError : null]}>
              <TextInput
                style={styles.input}
                placeholder="Full Name / पूरा नाम"
                placeholderTextColor="#AAA"
                value={editName}
                onChangeText={(v) => { setEditName(v); validateName(v); }}
                autoCapitalize="words"
                accessible={true}
                accessibilityLabel="Full name input / पूरा नाम इनपुट"
                accessibilityHint="Enter your full name / अपना पूरा नाम दर्ज करें"
              />
            </View>
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}

            {/* Phone */}
            <View style={[styles.inputWrapper, phoneError ? styles.inputError : null]}>
              <TextInput
                style={styles.input}
                placeholder="Mobile Number / मोबाइल नंबर"
                placeholderTextColor="#AAA"
                keyboardType="phone-pad"
                maxLength={10}
                value={editPhone}
                onChangeText={(v) => { setEditPhone(v); validatePhone(v); }}
                accessible={true}
                accessibilityLabel="Mobile number input / मोबाइल नंबर इनपुट"
                accessibilityHint="Enter your 10-digit Indian mobile number / अपना 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें"
              />
            </View>
            {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}

            {/* PIN */}
            <View style={[styles.inputWrapper, pinError ? styles.inputError : null]}>
              <TextInput
                style={styles.input}
                placeholder="New PIN / नया पिन (4 digits)"
                placeholderTextColor="#AAA"
                secureTextEntry
                keyboardType="numeric"
                maxLength={4}
                value={editPin}
                onChangeText={(v) => { setEditPin(v); validatePin(v); }}
                accessible={true}
                accessibilityLabel="New PIN input / नया पिन इनपुट"
                accessibilityHint="Enter a new 4-digit PIN / नया 4-अंकीय पिन दर्ज करें"
              />
            </View>
            {pinError ? <Text style={styles.errorText}>{pinError}</Text> : null}

            <TouchableOpacity
              style={[styles.saveBtn, !isEditFormValid && styles.disabledBtn]}
              onPress={handleSaveProfile}
              disabled={!isEditFormValid}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Save profile / प्रोफाइल सहेजें"
              accessibilityHint="Saves your updated profile information / आपकी अपडेट की गई प्रोफाइल जानकारी सहेजता है"
              accessibilityState={{ disabled: !isEditFormValid }}
            >
              <Text style={styles.saveBtnText}>Save / सहेजें</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  profileHeaderSection: {
    height: 240,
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
  userNameText: {
    fontSize: scaledFont(24),
    fontWeight: '800',
    color: Colors.white,
    marginTop: 10,
  },
  userSubText: {
    fontSize: scaledFont(12),
    color: 'rgba(255,255,255,0.8)',
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  editProfileBtnText: {
    fontSize: scaledFont(12),
    color: Colors.white,
    fontWeight: '600',
    marginLeft: 6,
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
  tabBtnText: { fontSize: scaledFont(12), fontWeight: Typography.fontWeightSemiBold, color: Colors.textSecondary },
  activeTabBtnText: { color: Colors.primary },
  tabContent: { padding: Spacing.lg, marginTop: 10 },
  courseCard: { padding: Spacing.md, marginBottom: Spacing.md },
  courseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  courseTitle: { fontWeight: Typography.fontWeightBold, flex: 1 },
  certifiedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.success + '15', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  certifiedText: { fontSize: scaledFont(10), color: Colors.success, fontWeight: Typography.fontWeightBold, marginLeft: 4 },
  progressPct: { fontSize: scaledFont(12), color: Colors.textSecondary, textAlign: 'right', marginTop: 4 },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: scaledFont(Typography.fontSizeBase), color: Colors.textSecondary, marginVertical: 20, textAlign: 'center' },
  primaryBtn: { backgroundColor: Colors.primary, paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25 },
  primaryBtnText: { color: Colors.white, fontWeight: Typography.fontWeightBold, fontSize: scaledFont(14) },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  settingsText: { flex: 1, marginLeft: 15, fontSize: scaledFont(Typography.fontSizeBase), fontWeight: Typography.fontWeightMedium },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: Spacing.xl,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  modalTitle: {
    fontSize: scaledFont(Typography.fontSizeLG),
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  inputWrapper: {
    height: 56,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    borderRadius: 16,
    backgroundColor: '#F9F9F9',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    marginBottom: 4,
  },
  inputError: {
    borderColor: Colors.error,
  },
  input: {
    fontSize: scaledFont(15),
    color: Colors.textPrimary,
    flex: 1,
  },
  errorText: {
    fontSize: scaledFont(12),
    color: Colors.error,
    marginBottom: Spacing.sm,
    marginLeft: 4,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.md,
  },
  disabledBtn: { opacity: 0.5 },
  saveBtnText: {
    color: Colors.white,
    fontSize: scaledFont(16),
    fontWeight: Typography.fontWeightBold,
  },
});
