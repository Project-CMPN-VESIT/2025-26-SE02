import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { CustomHeader } from '../components/CustomHeader';
import { useNavigation } from '@react-navigation/native';
import { useScaledFont } from '../utils/accessibility';
import { MultilingualText } from '../components/MultilingualText';
import { marketplaceService } from '../services/marketplace.service';
import { useAuthStore } from '../store/authStore';
import { Ionicons } from '@expo/vector-icons';

const CATEGORIES = [
  { id: 'tailoring', en: 'Tailoring', hi: 'सिलाई', mr: 'टेलरिंग' },
  { id: 'crafts', en: 'Crafts', hi: 'शिल्प', mr: 'हस्तकला' },
  { id: 'food', en: 'Food Processing', hi: 'खाद्य प्रसंस्करण', mr: 'अन्न प्रक्रिया' },
  { id: 'digital', en: 'Digital Basics', hi: 'डिजिटल कौशल', mr: 'डिजिटल कौशल्ये' },
  { id: 'agriculture', en: 'Agriculture', hi: 'कृषि', mr: 'कृषी' },
];

export const BecomeSellerScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const navigation = useNavigation<any>();
  const updateUserRole = useAuthStore((s) => s.updateUserRole);

  const [BusinessName, setBusinessName] = useState('');
  const [Description, setDescription] = useState('');
  const [SelectedCategory, setSelectedCategory] = useState('');
  const [IsSubmitting, setIsSubmitting] = useState(false);
  const [Status, setStatus] = useState<'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'LOADING'>('LOADING');

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    try {
      const response = await marketplaceService.getMySellerProfile();
      if (response.data) {
        setStatus(response.data.status);
        if (response.data.status === 'REJECTED') {
          setBusinessName(response.data.businessName || '');
          setDescription(response.data.description || '');
          setSelectedCategory(response.data.category || '');
        }
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        setStatus('NONE');
      } else {
        setStatus('NONE');
      }
    }
  };

  const HandleSubmit = async () => {
    if (!BusinessName || !Description || !SelectedCategory) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      setIsSubmitting(true);
      await marketplaceService.becomeSeller({
        businessName: BusinessName,
        description: Description,
        category: SelectedCategory
      });

      Alert.alert('Success', 'Your application is now under review by our Admin team.');
      setStatus('PENDING');
    } catch (error: any) {
      console.error(error);
      Alert.alert('Error', error.response?.data?.error || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (Status === 'LOADING') {
    return (
      <View style={styles.container}>
        <CustomHeader EnglishTitle="Start Business" HindiTitle="व्यवसाय शुरू करें" MarathiTitle="व्यवसाय सुरू करा" ShowBackButton />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </View>
    );
  }

  if (Status === 'PENDING') {
    return (
      <View style={styles.container}>
        <CustomHeader EnglishTitle="Application Status" HindiTitle="आवेदन स्थिति" MarathiTitle="अर्जाची स्थिती" ShowBackButton />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xl }}>
          <Ionicons name="time-outline" size={80} color={Colors.primary} style={{ marginBottom: 20 }} />
          <MultilingualText
            textEn="Under Review"
            textHi="समीक्षा के अधीन"
            textMr="पुनरावलोकनाखाली"
            style={[styles.label, { textAlign: 'center' }]}
          />
          <Text style={{ textAlign: 'center', color: Colors.textSecondary, marginTop: 10, fontSize: 16 }}>
            Your business application has been submitted and is currently being reviewed by our Admin team. You will be notified once approved.
          </Text>
        </View>
      </View>
    );
  }

  if (Status === 'APPROVED') {
    return (
      <View style={styles.container}>
        <CustomHeader EnglishTitle="Application Status" HindiTitle="आवेदन स्थिति" MarathiTitle="अर्जाची स्थिती" ShowBackButton />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xl }}>
          <Ionicons name="checkmark-circle" size={80} color={Colors.success} style={{ marginBottom: 20 }} />
          <MultilingualText
            textEn="Application Approved"
            textHi="आवेदन स्वीकृत"
            textMr="अर्ज मंजूर झाला"
            style={[styles.label, { textAlign: 'center' }]}
          />
          <Text style={{ textAlign: 'center', color: Colors.textSecondary, marginTop: 10, fontSize: 16 }}>
            Your business is active! You can now access your seller dashboard from the home screen.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Start Business" HindiTitle="व्यवसाय शुरू करें" MarathiTitle="व्यवसाय सुरू करा" ShowBackButton />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {Status === 'REJECTED' && (
          <View style={{ backgroundColor: '#FEE2E2', padding: 16, borderRadius: 12, marginBottom: 20 }}>
            <Text style={{ color: Colors.error, fontWeight: 'bold' }}>Your previous application was rejected. Please review your details and apply again.</Text>
          </View>
        )}

        <MultilingualText
          textEn="Tell us about your business"
          textHi="हमें अपने व्यवसाय के बारे में बताएं"
          textMr="आम्हाला तुमच्या व्यवसायाबद्दल सांगा"
          style={styles.label}
        />
        
        <MultilingualText textEn="Business Name" textHi="व्यवसाय का नाम" textMr="व्यवसायाचे नाव" style={styles.inputLabel} />
        <TextInput
          style={styles.input}
          placeholder="e.g. Priya's Tailoring"
          value={BusinessName}
          onChangeText={setBusinessName}
        />

        <MultilingualText textEn="About your business" textHi="आपके व्यवसाय के बारे में" textMr="तुमच्या व्यवसायाबद्दल" style={styles.inputLabel} />
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Describe what you sell..."
          multiline
          numberOfLines={4}
          value={Description}
          onChangeText={setDescription}
        />

        <MultilingualText textEn="Category" textHi="श्रेणी" textMr="वर्ग" style={styles.inputLabel} />
        <View style={styles.categoryContainer}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryChip,
                SelectedCategory === cat.id && styles.selectedCategory
              ]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <MultilingualText
                textEn={cat.en}
                textHi={cat.hi}
                textMr={cat.mr}
                style={[
                  styles.categoryText,
                  SelectedCategory === cat.id && styles.selectedCategoryText
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={HandleSubmit}
          disabled={IsSubmitting}
        >
          {IsSubmitting ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <MultilingualText
              textEn="Initialize Business"
              textHi="व्यवसाय शुरू करें"
              textMr="व्यवसाय सुरू करा"
              style={styles.submitBtnText}
            />
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.lg },
  label: { fontSize: scaledFont(18), fontWeight: 'bold', marginBottom: 24, color: Colors.textPrimary },
  inputLabel: { fontSize: scaledFont(14), color: Colors.textSecondary, marginBottom: 8, marginTop: 16 },
  input: {
    backgroundColor: Colors.white,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: scaledFont(16)
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  categoryContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  selectedCategory: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  categoryText: { fontSize: scaledFont(12), color: Colors.textPrimary },
  selectedCategoryText: { color: Colors.white },
  submitBtn: {
    backgroundColor: Colors.secondary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20
  },
  submitBtnText: { color: Colors.white, fontSize: scaledFont(16), fontWeight: 'bold' }
});
