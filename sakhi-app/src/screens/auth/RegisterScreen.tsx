import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  TouchableOpacity, TextInput, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView, Image
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../../components/Button';
import { useAuthStore } from '../../store/authStore';
import { Colors } from '../../constants/colors';
import { Spacing, Typography } from '../../constants/typography';
import { LinearGradient } from 'expo-linear-gradient';
import { sendOtp, verifyOtp, register } from '../../services/auth.service';
import { useNavigation } from '@react-navigation/native';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type Step = 'email' | 'otp' | 'details';

export const RegisterScreen = () => {
  const { login: storeLogin } = useAuthStore();
  const navigation = useNavigation<any>();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [pin, setPin] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [nameError, setNameError] = useState('');
  const [pinError, setPinError] = useState('');

  const handleSendOtp = async () => {
    if (!EMAIL_REGEX.test(email.trim())) {
      setEmailError('Enter a valid email address / वैध ईमेल दर्ज करें');
      return;
    }
    setEmailError('');
    try {
      setIsLoading(true);
      await sendOtp(email.trim());
      setStep('otp');
    } catch (error: any) {
      setEmailError(error?.response?.data?.error || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.trim().length !== 6) {
      setOtpError('Enter the 6-digit OTP / 6-अंकीय OTP दर्ज करें');
      return;
    }
    setOtpError('');
    try {
      setIsLoading(true);
      await verifyOtp(email.trim(), otp.trim());
      setStep('details');
    } catch (error: any) {
      setOtpError(error?.response?.data?.error || 'Invalid OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    let valid = true;
    if (!fullName.trim()) {
      setNameError('Enter your full name / पूरा नाम दर्ज करें');
      valid = false;
    } else { setNameError(''); }
    if (pin.trim().length < 4) {
      setPinError('PIN must be at least 4 digits / PIN कम से कम 4 अंक');
      valid = false;
    } else { setPinError(''); }
    if (!valid) return;
    try {
      setIsLoading(true);
      // In a real app, upload `selectedImage` base64/uri to Cloudinary here.
      // Passing it as part of registration payload if backend supported `avatarUrl`.
      const user = await register(email.trim(), pin.trim(), fullName.trim());
      await storeLogin(user, user.accessToken || '');
    } catch (error: any) {
      Alert.alert('Registration Failed', error?.response?.data?.error || 'Registration failed. Please try again.');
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
                onPress={() => step === 'email' ? navigation.goBack() : setStep(step === 'otp' ? 'email' : 'otp')}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Go back / वापस जाएं"
              >
                <Text style={styles.backBtnText}>← Back</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.topSection}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Join the Sakhi Community / सखी समुदाय से जुड़ें</Text>
              <View style={styles.stepRow}>
                {(['email', 'otp', 'details'] as Step[]).map((s) => (
                  <View key={s} style={[styles.stepDot, step === s && styles.stepDotActive]} />
                ))}
              </View>
            </View>

            <View style={styles.bottomSection}>
              <View style={styles.card}>

                {step === 'email' && (
                  <>
                    <Text style={styles.stepTitle}>Step 1: Enter your Email</Text>
                    <Text style={styles.stepSub}>We will send a verification code to your email.</Text>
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
                    {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
                    <Button
                      title={isLoading ? '' : 'Send OTP / OTP भेजें'}
                      onPress={handleSendOtp}
                      variant="primary"
                      gradient={Colors.gradientAmber}
                      style={styles.btn}
                      disabled={isLoading || !EMAIL_REGEX.test(email.trim())}
                      accessibilityLabel="Send OTP button / OTP भेजें बटन"
                    />
                    {isLoading && <ActivityIndicator color={Colors.primary} style={{ marginTop: 8 }} />}
                  </>
                )}

                {step === 'otp' && (
                  <>
                    <Text style={styles.stepTitle}>Step 2: Enter OTP</Text>
                    <Text style={styles.stepSub}>Check your email {email} for the 6-digit code.</Text>
                    <View style={[styles.inputWrapper, otpError ? styles.inputError : null]}>
                      <TextInput
                        style={styles.input}
                        placeholder="6-digit OTP / 6-अंकीय OTP"
                        placeholderTextColor="#AAA"
                        keyboardType="numeric"
                        maxLength={6}
                        value={otp}
                        onChangeText={setOtp}
                        accessible={true}
                        accessibilityLabel="OTP input / OTP इनपुट"
                      />
                    </View>
                    {otpError ? <Text style={styles.errorText}>{otpError}</Text> : null}
                    <Button
                      title={isLoading ? '' : 'Verify OTP / OTP सत्यापित करें'}
                      onPress={handleVerifyOtp}
                      variant="primary"
                      gradient={Colors.gradientAmber}
                      style={styles.btn}
                      disabled={isLoading || otp.trim().length !== 6}
                      accessibilityLabel="Verify OTP button / OTP सत्यापित करें बटन"
                    />
                    {isLoading && <ActivityIndicator color={Colors.primary} style={{ marginTop: 8 }} />}
                    <TouchableOpacity
                      style={styles.subtleLink}
                      onPress={handleSendOtp}
                      accessible={true}
                      accessibilityRole="button"
                      accessibilityLabel="Resend OTP / OTP फिर से भेजें"
                    >
                      <Text style={styles.subtleText}>Resend OTP / OTP फिर से भेजें</Text>
                    </TouchableOpacity>
                  </>
                )}

                {step === 'details' && (
                  <>
                    <Text style={styles.stepTitle}>Step 3: Create your Profile</Text>
                    <Text style={styles.stepSub}>Enter your name, photo, and set a PIN.</Text>
                    
                    <TouchableOpacity 
                      style={styles.imagePicker} 
                      onPress={async () => {
                        const result = await ImagePicker.launchImageLibraryAsync({
                          mediaTypes: ['images'],
                          allowsEditing: true,
                          aspect: [1, 1],
                          quality: 0.5,
                        });
                        if (!result.canceled) setSelectedImage(result.assets[0].uri);
                      }}
                    >
                      {selectedImage ? (
                        <Image source={{ uri: selectedImage }} style={styles.pickedImage} />
                      ) : (
                        <View style={styles.imagePlaceholder}>
                          <Ionicons name="camera-outline" size={32} color={Colors.primary} />
                          <Text style={styles.imagePlaceholderText}>Add Photo</Text>
                        </View>
                      )}
                    </TouchableOpacity>

                    <View style={[styles.inputWrapper, nameError ? styles.inputError : null]}>
                      <TextInput
                        style={styles.input}
                        placeholder="Full Name / पूरा नाम"
                        placeholderTextColor="#AAA"
                        autoCapitalize="words"
                        value={fullName}
                        onChangeText={setFullName}
                        accessible={true}
                        accessibilityLabel="Full name input / पूरा नाम इनपुट"
                      />
                    </View>
                    {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
                    <View style={[styles.inputWrapper, pinError ? styles.inputError : null]}>
                      <TextInput
                        style={styles.input}
                        placeholder="PIN / पिन (4-6 digits)"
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
                    {pinError ? <Text style={styles.errorText}>{pinError}</Text> : null}
                    <Button
                      title={isLoading ? '' : 'Create Account / खाता बनाएं'}
                      onPress={handleRegister}
                      variant="primary"
                      gradient={Colors.gradientAmber}
                      style={styles.btn}
                      disabled={isLoading || !fullName.trim() || pin.trim().length < 4}
                      accessibilityLabel="Create account button / खाता बनाएं बटन"
                    />
                    {isLoading && <ActivityIndicator color={Colors.primary} style={{ marginTop: 8 }} />}
                  </>
                )}

                <TouchableOpacity
                  style={styles.subtleLink}
                  onPress={() => navigation.navigate('Auth')}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Already have account login / पहले से खाता है लॉगिन करें"
                >
                  <Text style={styles.subtleText}>Already have an account? Login / लॉगिन करें</Text>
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
  imagePicker: { alignSelf: 'center', marginBottom: 16 },
  imagePlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: Colors.primary, borderStyle: 'dashed' },
  imagePlaceholderText: { fontSize: 12, color: Colors.primary, marginTop: 4, fontWeight: '600' },
  pickedImage: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: Colors.primary },
  topBar: { padding: Spacing.md },
  backBtn: { padding: 8 },
  backBtnText: { color: Colors.textPrimary, fontWeight: '700' },
  topSection: { alignItems: 'center', paddingTop: 20, paddingBottom: 20 },
  title: { fontSize: 32, fontWeight: '900', color: Colors.textPrimary },
  subtitle: { fontSize: 14, color: Colors.textSecondary, marginTop: 4, textAlign: 'center' },
  stepRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  stepDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.4)' },
  stepDotActive: { backgroundColor: Colors.primary, width: 24 },
  bottomSection: { padding: Spacing.xl, paddingBottom: 40 },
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
  stepTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, marginBottom: 4 },
  stepSub: { fontSize: 13, color: Colors.textSecondary, marginBottom: 16, lineHeight: 18 },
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
  inputError: { borderColor: 'red' },
  errorText: { color: 'red', fontSize: 12, marginBottom: 8, marginLeft: 4 },
  input: { fontSize: 15, color: Colors.textPrimary, flex: 1 },
  btn: { height: 56, borderRadius: 16, marginTop: Spacing.sm },
  subtleLink: { marginTop: Spacing.lg, alignItems: 'center' },
  subtleText: { color: Colors.primary, fontWeight: '600', fontSize: 13 },
});