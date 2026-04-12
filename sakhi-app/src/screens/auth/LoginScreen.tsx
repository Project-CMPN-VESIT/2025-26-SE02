import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Dimensions,
  Image, TouchableOpacity, TextInput, Alert, ActivityIndicator,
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
import { toastService } from '../../utils/toast';

const { width } = Dimensions.get('window');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LoginScreen = () => {
  const { loginAsGuest: GuestLoginAction, login: storeLogin } = useAuthStore();
  const { t: AppTranslations, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  const ActiveLanguageCode = i18n.language;

  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [pinError, setPinError] = useState('');

  const isFormValid = EMAIL_REGEX.test(email.trim()) && pin.trim().length >= 4;

  const SwitchLanguageAction = () => {
    const nextLang = ActiveLanguageCode === 'hi' ? 'en' : 'hi';
    i18n.changeLanguage(nextLang);
  };

  const handleLogin = async () => {
    let valid = true;
    if (!EMAIL_REGEX.test(email.trim())) {
      setEmailError('Enter a valid email address / वैध ईमेल दर्ज करें');
      valid = false;
    } else {
      setEmailError('');
    }
    if (pin.trim().length < 4) {
      setPinError('PIN must be at least 4 digits / PIN कम से कम 4 अंक का होना चाहिए');
      valid = false;
    } else {
      setPinError('');
    }
    if (!valid) return;

    try {
      setIsLoading(true);
      const user = await login(email.trim(), pin.trim());
      await storeLogin(user, user.accessToken ?? '');
      toastService.success('Welcome back! 👋', 'Login successful');
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Login failed. Please check your credentials.';
      toastService.error('Login Failed', message);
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
                accessibilityLabel="Switch language / भाषा बदलें"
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
                    source={require('../../../assets/images/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                    accessible={true}
                    accessibilityRole="image"
                    accessibilityLabel="Sakhi logo / सखी लोगो"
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

                {/* Email Input */}
                <View style={[styles.inputWrapper, emailError ? styles.inputError : null]}>
                  <TextInput
                    style={styles.input}
                    placeholder="Email / ईमेल"
                    placeholderTextColor="#AAA"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                    accessible={true}
                    accessibilityLabel="Email input / ईमेल इनपुट"
                  />
                </View>
                {emailError ? (
                  <Text style={styles.errorText}>{emailError}</Text>
                ) : null}

                {/* PIN Input */}
                <View style={[styles.inputWrapper, pinError ? styles.inputError : null]}>
                  <TextInput
                    style={styles.input}
                    placeholder="PIN / पिन (4 digits)"
                    placeholderTextColor="#AAA"
                    secureTextEntry
                    keyboardType="numeric"
                    maxLength={6}
                    value={pin}
                    onChangeText={setPin}
                    accessible={true}
                    accessibilityLabel="PIN input / पिन इनपुट"
                  />
                </View>
                {pinError ? (
                  <Text style={styles.errorText}>{pinError}</Text>
                ) : null}

                <Button
                  title={isLoading ? '' : AppTranslations('login') || 'Login'}
                  onPress={handleLogin}
                  variant="primary"
                  gradient={Colors.gradientAmber}
                  style={styles.loginBtn}
                  disabled={isLoading || !isFormValid}
                  accessibilityLabel="Login button / लॉगिन बटन"
                />
                {isLoading && (
                  <ActivityIndicator
                    style={styles.loadingIndicator}
                    color={Colors.primary}
                    size="small"
                  />
                )}

                <TouchableOpacity
                  style={styles.subtleLink}
                  onPress={() => navigation.navigate('Register')}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Create account / खाता बनाएं"
                >
                  <Text style={styles.subtleText}>
                    New here? Create Account / खाता बनाएं
                  </Text>
                </TouchableOpacity>

                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>

                <TouchableOpacity
                  style={styles.guestBtn}
                  onPress={GuestLoginAction}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Continue as guest / अतिथि के रूप में जारी रखें"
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

const styles = StyleSheet.create({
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
    fontSize: 40,
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: Typography.fontSizeBase,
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
    fontSize: Typography.fontSize2XL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  loginSub: {
    fontSize: Typography.fontSizeSM,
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
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    fontSize: 15,
    color: Colors.textPrimary,
    flex: 1,
  },
  loginBtn: { height: 56, borderRadius: 16, marginTop: Spacing.sm },
  loadingIndicator: { marginTop: Spacing.sm },
  subtleLink: { marginTop: Spacing.lg, alignItems: 'center' },
  subtleText: { color: Colors.primary, fontWeight: '600', fontSize: 13 },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E8E8E8' },
  dividerText: {
    marginHorizontal: Spacing.sm,
    color: '#AAA',
    fontSize: 12,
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
    fontSize: 14,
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
    fontSize: 14,
    fontWeight: '700',
  },
});