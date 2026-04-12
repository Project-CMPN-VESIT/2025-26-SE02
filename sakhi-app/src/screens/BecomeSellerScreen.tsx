import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { CustomHeader } from '../components/CustomHeader';
import { useNavigation } from '@react-navigation/native';
import { useScaledFont } from '../utils/accessibility';
import { BilingualText } from '../components/BilingualText';
import { marketplaceService } from '../services/marketplace.service';
import { useAuthStore } from '../store/authStore';

const CATEGORIES = [
  { id: 'tailoring', en: 'Tailoring', hi: 'सिलाई' },
  { id: 'crafts', en: 'Crafts', hi: 'शिल्प' },
  { id: 'food', en: 'Food Processing', hi: 'खाद्य प्रसंस्करण' },
  { id: 'digital', en: 'Digital Basics', hi: 'डिजिटल कौशल' },
  { id: 'agriculture', en: 'Agriculture', hi: 'कृषि' },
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

      // Persist the SELLER role locally so the business tab unlocks immediately
      await updateUserRole('SELLER');

      Alert.alert('Success', 'Your business account is now active!');
      navigation.navigate('Business'); // Go to management screen
    } catch (error: any) {
      console.error(error);
      Alert.alert('Error', error.response?.data?.error || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Start Business" HindiTitle="व्यवसाय शुरू करें" ShowBackButton />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <BilingualText
          textEn="Tell us about your business"
          textHi="हमें अपने व्यवसाय के बारे में बताएं"
          style={styles.label}
        />
        
        <BilingualText textEn="Business Name" textHi="व्यवसाय का नाम" style={styles.inputLabel} />
        <TextInput
          style={styles.input}
          placeholder="e.g. Priya's Tailoring"
          value={BusinessName}
          onChangeText={setBusinessName}
        />

        <BilingualText textEn="About your business" textHi="आपके व्यवसाय के बारे में" style={styles.inputLabel} />
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Describe what you sell..."
          multiline
          numberOfLines={4}
          value={Description}
          onChangeText={setDescription}
        />

        <BilingualText textEn="Category" textHi="श्रेणी" style={styles.inputLabel} />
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
              <BilingualText
                textEn={cat.en}
                textHi={cat.hi}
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
            <BilingualText
              textEn="Initialize Business"
              textHi="व्यवसाय शुरू करें"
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
