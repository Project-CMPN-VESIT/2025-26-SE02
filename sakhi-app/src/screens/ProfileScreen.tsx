import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Image,
  Modal, TextInput, SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { MultilingualText } from '../components/MultilingualText';
import { useAuthStore } from '../store/authStore';
import { MOCK_USER, MOCK_COURSES } from '../data/mockData';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CustomHeader } from '../components/CustomHeader';
import { useScaledFont } from '../utils/accessibility';
import * as ImagePicker from 'expo-image-picker';
import { getMyEnrolledCourses } from '../services/skills.service';
import { updateMe, updateAvatar } from '../services/user.service';

const { width } = Dimensions.get('window');
const PHONE_REGEX = /^[6-9]\d{9}$/;

export const ProfileScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations, i18n } = useTranslation();
  const { logout: UserLogoutAction, user } = useAuthStore();
  const navigation = useNavigation<any>();
  const [ActiveTabCategory, setActiveTabCategory] = useState<'skills' | 'products' | 'settings'>('skills');
  const [editModalVisible, setEditModalVisible] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPin, setEditPin] = useState('');
  const [editProfilePic, setEditProfilePic] = useState<string | null>(null);
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [pinError, setPinError] = useState('');
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { refreshUser } = useAuthStore();

  React.useEffect(() => {
    if (user && user.id !== 'guest') {
      getMyEnrolledCourses()
        .then(setEnrolledCourses)
        .catch(console.error)
        .finally(() => setLoadingCourses(false));
    } else {
      setLoadingCourses(false);
    }
  }, [user]);

  const ActiveUserProfile = user?.id === 'guest' ? MOCK_USER : user || MOCK_USER;

  const validateName = (value: string) => {
    if (!value.trim()) {
      setNameError(AppTranslations('fullNameRequired'));
    } else {
      setNameError('');
    }
  };

  const validatePhone = (value: string) => {
    if (!value.trim()) {
      setPhoneError(AppTranslations('phoneRequired'));
    } else if (!PHONE_REGEX.test(value.trim())) {
      setPhoneError(AppTranslations('phoneInvalid'));
    } else {
      setPhoneError('');
    }
  };

  const validatePin = (value: string) => {
    if (!value.trim()) {
      setPinError(AppTranslations('pinRequired'));
    } else if (value.trim().length !== 4) {
      setPinError(AppTranslations('pinInvalid'));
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
    setEditPhone(ActiveUserProfile.email || '');
    setEditPin('');
    setEditProfilePic(profilePic);
    setNameError('');
    setPhoneError('');
    setPinError('');
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    validateName(editName);
    validatePhone(editPhone);
    validatePin(editPin);
    if (!isEditFormValid) return;

    try {
      setIsSaving(true);
      
      // 1. Update Profile (Name)
      await updateMe({ fullName: editName });

      // 2. Update Avatar if changed
      if (editProfilePic && editProfilePic !== ActiveUserProfile.profile?.avatarUrl) {
        await updateAvatar(editProfilePic);
      }

      // 3. Refresh user state from backend
      await refreshUser();
      
      setEditModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully! / प्रोफाइल सफलतापूर्वक अपडेट हो गई!');
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const NavigationTabButton = ({ id, label }: { id: 'skills' | 'products' | 'settings', label: string }) => (
    <TouchableOpacity
      style={[styles.tabBtn, ActiveTabCategory === id && styles.activeTabBtn]}
      onPress={() => setActiveTabCategory(id)}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${label} tab`}
    >
      <Text style={[styles.tabBtnText, ActiveTabCategory === id && styles.activeTabBtnText]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Profile" HindiTitle="प्रोफाइल" MarathiTitle="प्रोफाइल" />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeaderSection}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=800' }}
            style={styles.profileBgImage}
            blurRadius={2}
          />
          <LinearGradient colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.7)']} style={StyleSheet.absoluteFill} />

          <View style={styles.profileInfoOverlay}>
            <Image
              source={profilePic ? { uri: profilePic } : require('../../assets/images/profile.jpg')}
              style={styles.avatar}
            />
            <Text style={styles.userNameText}>{ActiveUserProfile.profile?.fullName || 'Sakhi'}</Text>
            <Text style={styles.userSubText}>{AppTranslations('memberSince', { date: 'Jan 2026' })}</Text>
            <TouchableOpacity
              style={styles.editProfileBtn}
              onPress={openEditModal}
            >
              <Ionicons name="pencil-outline" size={14} color={Colors.white} />
              <MultilingualText textEn="Edit Profile" textHi="प्रोफाइल संपादित करें" textMr="प्रोफाइल संपादित करा" style={styles.editProfileBtnText} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tabsContainer}>
          <NavigationTabButton id="skills" label={AppTranslations('mySkills')} />
          <NavigationTabButton id="products" label={AppTranslations('myProducts')} />
          <NavigationTabButton id="settings" label={AppTranslations('settings')} />
        </View>

        <View style={styles.tabContent}>
          {ActiveTabCategory === 'skills' && (
            enrolledCourses.length > 0 ? (
              enrolledCourses.map(course => (
                <Card key={course.id} style={styles.courseCard}>
                  <View style={styles.courseHeader}>
                    <MultilingualText
                      textEn={course.titleEn}
                      textHi={course.titleHi}
                      textMr={course.titleMr}
                      style={styles.courseTitle}
                    />
                    {course.isCompleted && (
                      <View style={styles.certifiedBadge}>
                        <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                        <Text style={styles.certifiedText}>{AppTranslations('certified')}</Text>
                      </View>
                    )}
                  </View>
                  <ProgressBar progress={(course.progress || 0) / 100} color={course.isCompleted ? Colors.success : Colors.primary} />
                  <Text style={styles.progressPct}>{course.progress}%</Text>
                </Card>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="school-outline" size={64} color={Colors.grey} />
                <MultilingualText 
                  textEn="You haven't enrolled in any courses yet" 
                  textHi="आपने अभी तक किसी भी कोर्स में नामांकन नहीं किया है" 
                  textMr="तुम्ही अजून कोणत्याही कोर्सेसाठी नोंदणी केलेली नाही"
                  style={styles.emptyText} 
                />
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => navigation.navigate('Skills')}
                >
                  <Text style={styles.primaryBtnText}>{AppTranslations('exploreCourses')}</Text>
                </TouchableOpacity>
              </View>
            )
          )}

          {ActiveTabCategory === 'products' && (
            <View style={styles.emptyState}>
              <Ionicons name="cart-outline" size={64} color={Colors.grey} />
              <MultilingualText 
                textEn="Start listing your products to grow your business" 
                textHi="अपने व्यवसाय को बढ़ाने के लिए अपने उत्पादों को सूचीबद्ध करना शुरू करें" 
                textMr="तुमचा व्यवसाय वाढवण्यासाठी तुमची उत्पादने सूचीबद्ध करण्यास सुरवात करा"
                style={styles.emptyText} 
              />
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => navigation.navigate('Business')}
              >
                <Text style={styles.primaryBtnText}>{AppTranslations('getStarted')}</Text>
              </TouchableOpacity>
            </View>
          )}

          {ActiveTabCategory === 'settings' && (
            <View>
              {user?.role?.toUpperCase() === 'ADMIN' && (
                <TouchableOpacity
                  style={{ backgroundColor: '#8B5CF6', padding: 14, borderRadius: 12, alignItems: 'center', marginBottom: 16, flexDirection: 'row', justifyContent: 'center' }}
                  onPress={() => navigation.navigate('AdminDashboard')}
                >
                  <Ionicons name="shield-checkmark" size={20} color="white" style={{ marginRight: 8 }} />
                  <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>🛡 Admin Dashboard</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.settingsItem}
                onPress={() => navigation.navigate('CertificateView')}
              >
                <Ionicons name="ribbon-outline" size={22} color={Colors.primary} />
                <MultilingualText textEn="My Certificates" textHi="मेरे प्रमाणपत्र" textMr="माझी प्रमाणपत्रे" style={styles.settingsText} />
                <Ionicons name="chevron-forward" size={18} color={Colors.grey} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.settingsItem}
                onPress={() => {
                  const current = i18n.language;
                  const newLang = current === 'en' ? 'hi' : current === 'hi' ? 'mr' : 'en';
                  i18n.changeLanguage(newLang);
                }}
              >
                <Ionicons name="language-outline" size={22} color={Colors.primary} />
                <Text style={styles.settingsText}>{AppTranslations('language')}</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.grey} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.settingsItem}
                onPress={UserLogoutAction}
              >
                <Ionicons name="log-out-outline" size={22} color={Colors.error} />
                <Text style={[styles.settingsText, { color: Colors.error }]}>{AppTranslations('logout')}</Text>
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
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <MultilingualText textEn="Edit Profile" textHi="प्रोफाइल संपादित करें" textMr="प्रोफाइल संपादित करा" style={styles.modalTitle} />
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.imagePicker} 
              onPress={async () => {
                const result = await ImagePicker.launchImageLibraryAsync({
                  mediaTypes: ['images'],
                  allowsEditing: true,
                  aspect: [1, 1],
                  quality: 0.5,
                });
                if (!result.canceled) setEditProfilePic(result.assets[0].uri);
              }}
            >
              {editProfilePic ? (
                <Image source={{ uri: editProfilePic }} style={styles.pickedImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="camera-outline" size={32} color={Colors.primary} />
                  <Text style={styles.imagePlaceholderText}>Change Photo</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={[styles.inputWrapper, nameError ? styles.inputError : null]}>
              <TextInput
                style={styles.input}
                placeholder={AppTranslations('fullName')}
                placeholderTextColor="#AAA"
                value={editName}
                onChangeText={(v) => { setEditName(v); validateName(v); }}
                autoCapitalize="words"
              />
            </View>
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}

            <View style={[styles.inputWrapper, phoneError ? styles.inputError : null]}>
              <TextInput
                style={styles.input}
                placeholder={AppTranslations('mobileNumber')}
                placeholderTextColor="#AAA"
                keyboardType="phone-pad"
                maxLength={10}
                value={editPhone}
                onChangeText={(v) => { setEditPhone(v); validatePhone(v); }}
              />
            </View>
            {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}

            <View style={[styles.inputWrapper, pinError ? styles.inputError : null]}>
              <TextInput
                style={styles.input}
                placeholder={AppTranslations('pinLabel')}
                placeholderTextColor="#AAA"
                secureTextEntry
                keyboardType="numeric"
                maxLength={4}
                value={editPin}
                onChangeText={(v) => { setEditPin(v); validatePin(v); }}
              />
            </View>
            {pinError ? <Text style={styles.errorText}>{pinError}</Text> : null}

            <TouchableOpacity
              style={[styles.saveBtn, (!isEditFormValid || isSaving) && styles.disabledBtn]}
              onPress={handleSaveProfile}
              disabled={!isEditFormValid || isSaving}
            >
              {isSaving ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.saveBtnText}>{AppTranslations('save')}</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  profileHeaderSection: { height: 240, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  profileBgImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  profileInfoOverlay: { alignItems: 'center', zIndex: 2 },
  avatar: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: Colors.white },
  userNameText: { fontSize: scaledFont(24), fontWeight: '800', color: Colors.white, marginTop: 10 },
  userSubText: { fontSize: scaledFont(12), color: 'rgba(255,255,255,0.8)' },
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
  editProfileBtnText: { fontSize: scaledFont(12), color: Colors.white, fontWeight: '600', marginLeft: 6 },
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
  settingsItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: 16, borderRadius: 12, marginBottom: 10 },
  settingsText: { flex: 1, marginLeft: 15, fontSize: scaledFont(Typography.fontSizeBase), fontWeight: Typography.fontWeightMedium },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: Colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: Spacing.xl, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xl },
  modalTitle: { fontSize: scaledFont(Typography.fontSizeLG), fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  inputWrapper: { height: 56, borderWidth: 1.5, borderColor: '#EFEFEF', borderRadius: 16, backgroundColor: '#F9F9F9', justifyContent: 'center', paddingHorizontal: Spacing.md, marginBottom: 4 },
  inputError: { borderColor: Colors.error },
  input: { fontSize: scaledFont(15), color: Colors.textPrimary, flex: 1 },
  errorText: { fontSize: scaledFont(12), color: Colors.error, marginBottom: Spacing.sm, marginLeft: 4 },
  saveBtn: { backgroundColor: Colors.primary, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.md },
  disabledBtn: { opacity: 0.5 },
  saveBtnText: { color: Colors.white, fontSize: scaledFont(16), fontWeight: Typography.fontWeightBold },
  imagePicker: { alignSelf: 'center', marginBottom: 16 },
  imagePlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: Colors.primary, borderStyle: 'dashed' },
  imagePlaceholderText: { fontSize: scaledFont(12), color: Colors.primary, marginTop: 4, fontWeight: '600' },
  pickedImage: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: Colors.primary },
});
