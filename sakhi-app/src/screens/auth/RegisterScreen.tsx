import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Dimensions,
  TouchableOpacity, TextInput, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Button } from '../../components/Button';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import { Colors } from '../../constants/colors';
import { Spacing, Typography } from '../../constants/typography';
import { LinearGradient } from 'expo-linear-gradient';
import { register, sendOtp, verifyOtp } from '../../services/auth.service';
import { useNavigation } from '@react-navigation/native';
import { useScaledFont } from '../../utils/accessibility';

const { width } = Dimensions.get('window');

const PHONE_REGEX = /^[6-9]\d{9}$/;

export const RegisterScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { login: storeLogin } = useAuthStore();
  const { t: AppTranslations, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  const ActiveLanguageCode = i18n.language;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [pinError, setPinError] = useState('');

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

  const validateOtp = (value: string) => {
    if (!value.trim()) {
      setOtpError('OTP is required / ओटीपी आवश्यक है');
    } else if (value.trim().length !== 6) {
      setOtpError('OTP must be exactly 6 digits / ओटीपी ठीक 6 अंकों का होना चाहिए');
    } else {
      setOtpError('');
    }
  };

  const handleSendOtp = async () => {
    validatePhone(phoneNumber);
    if (!PHONE_REGEX.test(phoneNumber.trim())) return;

    try {
      setIsLoading(true);
      await sendOtp(phoneNumber.trim());
      setStep(2);
    } catch (error: any) {
      setPhoneError(error?.response?.data?.message || error?.response?.data?.error || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    validateOtp(otp);
    if (otp.trim().length !== 6) return;

    try {
      setIsLoading(true);
      await verifyOtp(phoneNumber.trim(), otp.trim());
      setStep(3);
    } catch (error: any) {
      setOtpError(error?.response?.data?.message || error?.response?.data?.error || 'Invalid OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    validateName(fullName);
    validatePin(pin);

    if (fullName.trim().length === 0 || pin.trim().length !== 4) return;

    try {
      setIsLoading(true);
      const user = await register(phoneNumber.trim(), pin.trim(), fullName.trim());
      await storeLogin(user, user.accessToken || '');
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Registration failed. Please try again.';
      setPinError(message);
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
                style={styles.backBtn}
                onPress={() => navigation.goBack()}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Go back / वापस जाएं"
                accessibilityHint="Returns to the previous screen / पिछली स्क्रीन पर वापस जाता है"
              >
                <Text style={styles.backBtnText}>← Back</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.topSection}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Join the Sakhi Community / सखी समुदाय से जुड़ें</Text>
            </View>

            <View style={styles.bottomSection}>
              <View style={styles.card}>
                {step === 1 && (
                  <>
                    <View style={[styles.inputWrapper, phoneError ? styles.inputError : null]}>
                      <TextInput
                        style={styles.input}
                        placeholder="Mobile Number / मोबाइल नंबर"
                        placeholderTextColor="#AAA"
                        keyboardType="phone-pad"
                        maxLength={10}
                        value={phoneNumber}
                        onChangeText={(v) => { setPhoneNumber(v); validatePhone(v); }}
                        accessible={true}
                        accessibilityLabel="Mobile number input / मोबाइल नंबर इनपुट"
                        accessibilityHint="Enter your 10-digit Indian mobile number / अपना 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें"
                      />
                    </View>
                    {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}

                    <Button
                      title={isLoading ? '' : 'Send OTP / ओटीपी भेजें'}
                      onPress={handleSendOtp}
                      variant="primary"
                      gradient={Colors.gradientAmber}
                      style={[styles.registerBtn, (!PHONE_REGEX.test(phoneNumber.trim())) && styles.disabledBtn]}
                      disabled={isLoading || !PHONE_REGEX.test(phoneNumber.trim())}
                    />
                  </>
                )}

                {step === 2 && (
                  <>
                    <View style={[styles.inputWrapper, otpError ? styles.inputError : null]}>
                      <TextInput
                        style={styles.input}
                        placeholder="Enter 6-digit OTP / 6-अंकीय ओटीपी दर्ज करें"
                        placeholderTextColor="#AAA"
                        keyboardType="numeric"
                        maxLength={6}
                        value={otp}
                        onChangeText={(v) => { setOtp(v); validateOtp(v); }}
                        accessible={true}
                        accessibilityLabel="OTP input / ओटीपी इनपुट"
                        accessibilityHint="Enter the 6-digit OTP sent to your phone / आपके फोन पर भेजा गया 6-अंकीय ओटीपी दर्ज करें"
                      />
                    </View>
                    {otpError ? <Text style={styles.errorText}>{otpError}</Text> : null}

                    <Button
                      title={isLoading ? '' : 'Verify OTP / ओटीपी सत्यापित करें'}
                      onPress={handleVerifyOtp}
                      variant="primary"
                      gradient={Colors.gradientAmber}
                      style={[styles.registerBtn, (otp.trim().length !== 6) && styles.disabledBtn]}
                      disabled={isLoading || otp.trim().length !== 6}
                    />
                  </>
                )}

                {step === 3 && (
                  <>
                    <View style={[styles.inputWrapper, nameError ? styles.inputError : null]}>
                      <TextInput
                        style={styles.input}
                        placeholder="Full Name / पूरा नाम"
                        placeholderTextColor="#AAA"
                        value={fullName}
                        onChangeText={(v) => { setFullName(v); validateName(v); }}
                        autoCapitalize="words"
                        accessible={true}
                        accessibilityLabel="Full name input / पूरा नाम इनपुट"
                        accessibilityHint="Enter your full name / अपना पूरा नाम दर्ज करें"
                      />
                    </View>
                    {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}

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
                        accessible={true}
                        accessibilityLabel="PIN input / पिन इनपुट"
                        accessibilityHint="Enter your 4-digit secure PIN / अपना 4-अंकीय सुरक्षित पिन दर्ज करें"
                      />
                    </View>
                    {pinError ? <Text style={styles.errorText}>{pinError}</Text> : null}

                    <Button
                      title={isLoading ? '' : 'Complete Registration / खाता बनाएं'}
                      onPress={handleRegister}
                      variant="primary"
                      gradient={Colors.gradientAmber}
                      style={[styles.registerBtn, (fullName.trim().length === 0 || pin.trim().length !== 4) && styles.disabledBtn]}
                      disabled={isLoading || fullName.trim().length === 0 || pin.trim().length !== 4}
                    />
                  </>
                )}
                {isLoading && (
                  <ActivityIndicator
                    style={styles.loadingIndicator}
                    color={Colors.primary}
                    size="small"
                  />
                )}

                <TouchableOpacity
                  style={styles.subtleLink}
                  onPress={() => navigation.navigate('Auth')}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Already have an account? Login / पहले से खाता है? लॉगिन करें"
                  accessibilityHint="Navigate to login screen / लॉगिन स्क्रीन पर जाएं"
                >
                  <Text style={styles.subtleText}>
                    Already have an account? Login / लॉगिन करें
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
  topBar: { padding: Spacing.md },
  backBtn: { padding: 8 },
  backBtnText: { color: Colors.textPrimary, fontWeight: '700', fontSize: scaledFont(14) },
  topSection: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: scaledFont(32),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: scaledFont(16),
    color: Colors.textSecondary,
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
  registerBtn: { height: 56, borderRadius: 16, marginTop: Spacing.sm },
  disabledBtn: { opacity: 0.5 },
  loadingIndicator: { marginTop: Spacing.sm },
  subtleLink: { marginTop: Spacing.lg, alignItems: 'center' },
  subtleText: { color: Colors.primary, fontWeight: '600', fontSize: scaledFont(13) },
});
