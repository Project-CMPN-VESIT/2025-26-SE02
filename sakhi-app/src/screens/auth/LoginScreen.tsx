import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Dimensions,
  Image, TouchableOpacity, TextInput, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Button } from '../../components/Button';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import { Colors } from '../../constants/colors';
import { Spacing, Typography } from '../../constants/typography';
import { LinearGradient } from 'expo-linear-gradient';
import { login } from '../../services/auth.service';
import { useNavigation } from '@react-navigation/native';
import { useScaledFont } from '../../utils/accessibility';

const { width } = Dimensions.get('window');

const PHONE_REGEX = /^[6-9]\d{9}$/;

export const LoginScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { loginAsGuest: GuestLoginAction, login: storeLogin } = useAuthStore();
  const { t: AppTranslations, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  const ActiveLanguageCode = i18n.language;

  const [phoneNumber, setPhoneNumber] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [pinError, setPinError] = useState('');

  const SwitchLanguageAction = () => {
    const nextLang = ActiveLanguageCode === 'hi' ? 'en' : 'hi';
    i18n.changeLanguage(nextLang);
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

  const isFormValid = PHONE_REGEX.test(phoneNumber.trim()) && pin.trim().length === 4;

  const handleLogin = async () => {
    validatePhone(phoneNumber);
    validatePin(pin);
    if (!isFormValid) return;

    try {
      setIsLoading(true);
      const user = await login(phoneNumber.trim(), pin.trim());
      await storeLogin(user, user.accessToken ?? '');
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Login failed. Please check your credentials.';
      setPhoneError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FFAD60', '#FFEEAD']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
            <View style={styles.topBar}>
              <TouchableOpacity
                style={styles.langToggle}
                onPress={SwitchLanguageAction}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel={ActiveLanguageCode === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}
                accessibilityHint={ActiveLanguageCode === 'hi' ? 'Switches app language to English' : 'ऐप भाषा हिंदी में बदलती है'}
              >
                <Text style={styles.langToggleText}>
                  {ActiveLanguageCode === 'hi' ? 'English' : 'हिंदी'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.topSection}>
              <View style={styles.logoCircle}>
                <LinearGradient
                  colors={[Colors.white, 'rgba(255,255,255,0.7)']}
                  style={styles.logoInner}
                >
                  <Image
                    source={{ uri: 'https://cdn-icons-png.flaticon.com/512/4333/4333609.png' }}
                    style={styles.logo}
                    resizeMode="contain"
                    accessible={true}
                    accessibilityRole="image"
                    accessibilityLabel="Sakhi app logo / सखी ऐप लोगो"
                  />
                </LinearGradient>
              </View>
              <Text style={styles.appName}>Sakhi</Text>
              <Text style={styles.tagline}>Empowering Women, Enabling Growth</Text>
            </View>

            <View style={styles.bottomSection}>
              <View style={styles.card}>
                <Text style={styles.loginTitle}>{AppTranslations('welcome')}</Text>
                <Text style={styles.loginSub}>{AppTranslations('onboarding1Desc')}</Text>

                {/* Phone Number Input */}
                <View style={[styles.inputWrapper, phoneError ? styles.inputError : null]}>
                  <TextInput
                    style={styles.input}
                    placeholder="Mobile Number / मोबाइल नंबर"
                    placeholderTextColor="#AAA"
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={phoneNumber}
                    onChangeText={(v) => { setPhoneNumber(v); validatePhone(v); }}
                    autoComplete="tel"
                    returnKeyType="next"
                    accessible={true}
                    accessibilityLabel="Mobile number input / मोबाइल नंबर इनपुट"
                    accessibilityHint="Enter your 10-digit Indian mobile number / अपना 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें"
                  />
                </View>
                {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}

                {/* PIN Input */}
                <View style={[styles.inputWrapper, pinError ? styles.inputError : null]}>
                  <TextInput
                    style={styles.input}
                    placeholder="PIN / पिन (4 digits)"
                    placeholderTextColor="#AAA"
                    secureTextEntry
                    keyboardType="numeric"
                    maxLength={4}
                    value={pin}
                    onChangeText={(v) => { setPin(v); validatePin(v); }}
                    returnKeyType="done"
                    onSubmitEditing={handleLogin}
                    accessible={true}
                    accessibilityLabel="PIN input / पिन इनपुट"
                    accessibilityHint="Enter your 4-digit secure PIN / अपना 4-अंकीय सुरक्षित पिन दर्ज करें"
                  />
                </View>
                {pinError ? <Text style={styles.errorText}>{pinError}</Text> : null}

                {/* Primary Login Button */}
                <Button
                  title={isLoading ? '' : AppTranslations('login') || 'Login'}
                  onPress={handleLogin}
                  variant="primary"
                  gradient={Colors.gradientAmber}
                  style={[styles.loginBtn, !isFormValid && styles.disabledBtn]}
                  disabled={isLoading || !isFormValid}
                />
                {isLoading && (
                  <ActivityIndicator
                    style={styles.loadingIndicator}
                    color={Colors.primary}
                    size="small"
                  />
                )}

                {/* Create Account */}
                <TouchableOpacity
                  style={styles.subtleLink}
                  onPress={() => navigation.navigate('Register')}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Create account / खाता बनाएं"
                  accessibilityHint="Navigate to registration screen / पंजीकरण स्क्रीन पर जाएं"
                >
                  <Text style={styles.subtleText}>
                    New here? Create Account / खाता बनाएं
                  </Text>
                </TouchableOpacity>

                {/* Divider */}
                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Guest Login */}
                <TouchableOpacity
                  style={styles.guestBtn}
                  onPress={GuestLoginAction}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Continue as guest / अतिथि के रूप में जारी रखें"
                  accessibilityHint="Skip login and browse as a guest / लॉगिन छोड़ें और अतिथि के रूप में ब्राउज़ करें"
                >
                  <Text style={styles.guestBtnText}>
                    {AppTranslations('guestLogin') || 'Continue as Guest'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  topSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    paddingBottom: 20,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    padding: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginBottom: Spacing.lg,
  },
  logoInner: {
    flex: 1,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: '60%', height: '60%' },
  appName: {
    fontSize: scaledFont(40),
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: scaledFont(Typography.fontSizeBase),
    color: Colors.textSecondary,
    opacity: 0.8,
    marginTop: 4,
  },
  bottomSection: {
    padding: Spacing.xl,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 32,
    padding: Spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  loginTitle: {
    fontSize: scaledFont(Typography.fontSize2XL),
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  loginSub: {
    fontSize: scaledFont(Typography.fontSizeSM),
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    lineHeight: 18,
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
  loginBtn: { height: 56, borderRadius: 16, marginTop: Spacing.sm },
  disabledBtn: { opacity: 0.5 },
  loadingIndicator: { marginTop: Spacing.sm },
  subtleLink: { marginTop: Spacing.lg, alignItems: 'center' },
  subtleText: { color: Colors.primary, fontWeight: '600', fontSize: scaledFont(13) },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E8E8E8' },
  dividerText: {
    marginHorizontal: Spacing.sm,
    color: '#AAA',
    fontSize: scaledFont(12),
    fontWeight: '600',
  },
  guestBtn: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: 16,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestBtnText: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: scaledFont(14),
  },
  topBar: {
    paddingHorizontal: Spacing.lg,
    alignItems: 'flex-start',
    paddingTop: Spacing.sm,
  },
  langToggle: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  langToggleText: {
    color: Colors.textPrimary,
    fontSize: scaledFont(14),
    fontWeight: '700',
  },
});
