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
import { register } from '../../services/auth.service';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export const RegisterScreen = () => {
  const { login: storeLogin } = useAuthStore();
  const { t: AppTranslations, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  const ActiveLanguageCode = i18n.language;

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName.trim() || !phoneNumber.trim() || !pin.trim()) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    
    if (pin.length < 4) {
      Alert.alert('Error', 'PIN must be at least 4 digits.');
      return;
    }

    try {
      setIsLoading(true);
      const user = await register(phoneNumber.trim(), pin.trim(), fullName.trim());
      // The auth service has already saved tokens to AsyncStorage
      await storeLogin(user, user.accessToken || '');
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Registration failed. This phone number might already be registered.';
      Alert.alert('Registration Failed', message);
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
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                <Text style={styles.backBtnText}>← Back</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.topSection}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Join the Sakhi Community</Text>
            </View>

            <View style={styles.bottomSection}>
              <View style={styles.card}>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name / पूरा नाम"
                    placeholderTextColor="#AAA"
                    value={fullName}
                    onChangeText={setFullName}
                    autoCapitalize="words"
                  />
                </View>

                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Mobile Number / मोबाइल नंबर"
                    placeholderTextColor="#AAA"
                    keyboardType="phone-pad"
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                  />
                </View>

                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="PIN / पिन (4-6 digits)"
                    placeholderTextColor="#AAA"
                    secureTextEntry
                    keyboardType="numeric"
                    maxLength={6}
                    value={pin}
                    onChangeText={setPin}
                  />
                </View>

                <Button
                  title={isLoading ? '' : 'Register / खाता बनाएं'}
                  onPress={handleRegister}
                  variant="primary"
                  gradient={Colors.gradientAmber}
                  style={styles.registerBtn}
                  disabled={isLoading}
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
                  onPress={() => navigation.navigate('Auth')}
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

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  topBar: { padding: Spacing.md },
  backBtn: { padding: 8 },
  backBtnText: { color: Colors.textPrimary, fontWeight: '700' },
  topSection: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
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
    marginBottom: Spacing.md,
  },
  input: {
    fontSize: 15,
    color: Colors.textPrimary,
    flex: 1,
  },
  registerBtn: { height: 56, borderRadius: 16, marginTop: Spacing.sm },
  loadingIndicator: { marginTop: Spacing.sm },
  subtleLink: { marginTop: Spacing.lg, alignItems: 'center' },
  subtleText: { color: Colors.primary, fontWeight: '600', fontSize: 13 },
});
