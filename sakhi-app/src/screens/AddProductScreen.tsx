import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Image } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { CustomHeader } from '../components/CustomHeader';
import { marketplaceService } from '../services/marketplace.service';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { BilingualText } from '../components/BilingualText';
import { useTranslation } from 'react-i18next';

export const AddProductScreen = () => {
  const navigation = useNavigation<any>();
  const { t: AppTranslations } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState({
    nameEn: '',
    nameHi: '',
    price: '',
    description: '',
    category: 'General',
    stock: '',
    imageUrl: ''
  });

  const handleSubmit = async () => {
    if (!form.nameEn || !form.price || !form.stock) {
      Alert.alert(AppTranslations('error'), "Please fill in all required fields.");
      return;
    }

    try {
      setIsLoading(true);
      await marketplaceService.createProduct(form);
      Alert.alert(AppTranslations('success'), "Product listed successfully!", [
        { text: "OK", onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
       console.error('Create product error:', error);
       Alert.alert(AppTranslations('error'), "Could not create product. Make sure you are registered as a seller.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Add Product" HindiTitle="उत्पाद जोड़ें" ShowBackButton />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.formSection}>
          <BilingualText textEn="Product Name (English) *" textHi="उत्पाद का नाम (English) *" style={styles.label} />
          <TextInput 
            style={styles.input} 
            placeholder="e.g. Handmade Saree"
            value={form.nameEn}
            onChangeText={(t) => setForm({...form, nameEn: t})}
          />

          <BilingualText textEn="Product Name (Hindi) *" textHi="उत्पाद का नाम (हिंदी) *" style={styles.label} />
          <TextInput 
            style={styles.input} 
            placeholder="जैसे हाथ से बनी साड़ी"
            value={form.nameHi}
            onChangeText={(t) => setForm({...form, nameHi: t})}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <BilingualText textEn="Price (₹) *" textHi="कीमत (₹) *" style={styles.label} />
              <TextInput 
                style={styles.input} 
                keyboardType="numeric"
                placeholder="499"
                value={form.price}
                onChangeText={(t) => setForm({...form, price: t})}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <BilingualText textEn="Stock *" textHi="स्टॉक *" style={styles.label} />
              <TextInput 
                style={styles.input} 
                keyboardType="numeric"
                placeholder="10"
                value={form.stock}
                onChangeText={(t) => setForm({...form, stock: t})}
              />
            </View>
          </View>

          <BilingualText textEn="Description" textHi="विवरण" style={styles.label} />
          <TextInput 
            style={[styles.input, styles.textArea]} 
            multiline
            numberOfLines={4}
            placeholder="..."
            value={form.description}
            onChangeText={(t) => setForm({...form, description: t})}
          />

          <BilingualText textEn="Image URL" textHi="छवि यूआरएल" style={styles.label} />
          <TextInput 
            style={styles.input} 
            placeholder="https://..."
            value={form.imageUrl}
            onChangeText={(t) => setForm({...form, imageUrl: t})}
          />
          
          {form.imageUrl ? (
            <Image source={{ uri: form.imageUrl }} style={styles.imagePreview} />
          ) : (
            <View style={styles.imagePlaceholder}>
               <Ionicons name="image-outline" size={48} color={Colors.grey} />
               <BilingualText textEn="No image preview" textHi="छवि पूर्वावलोकन नहीं है" style={styles.placeholderText} />
            </View>
          )}
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, isLoading && styles.disabledBtn]} 
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <BilingualText textEn="List Product" textHi="उत्पाद सूचीबद्ध करें" style={styles.submitBtnText} />
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.lg },
  formSection: { backgroundColor: Colors.white, padding: Spacing.md, borderRadius: 12, marginBottom: Spacing.xl },
  label: { fontSize: 14, fontWeight: 'bold', color: Colors.textSecondary, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: Colors.lightGrey, borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 16, color: Colors.textPrimary },
  textArea: { height: 100, textAlignVertical: 'top' },
  row: { flexDirection: 'row' },
  imagePreview: { width: '100%', height: 200, borderRadius: 12, marginVertical: 16 },
  imagePlaceholder: { width: '100%', height: 200, borderRadius: 12, backgroundColor: Colors.lightGrey, alignItems: 'center', justifyContent: 'center', marginVertical: 16 },
  placeholderText: { color: Colors.grey, marginTop: 8 },
  submitBtn: { backgroundColor: Colors.primary, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  disabledBtn: { backgroundColor: Colors.grey },
  submitBtnText: { color: Colors.white, fontSize: 18, fontWeight: 'bold' },
});
