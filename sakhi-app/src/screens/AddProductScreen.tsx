import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Image } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { CustomHeader } from '../components/CustomHeader';
import { marketplaceService } from '../services/marketplace.service';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { MultilingualText } from '../components/MultilingualText';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { useScaledFont } from '../utils/accessibility';

export const AddProductScreen = () => {
  const navigation = useNavigation<any>();
  const { t: AppTranslations } = useTranslation();
  const scaledFont = useScaledFont();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [form, setForm] = useState({
    nameEn: '',
    nameHi: '',
    price: '',
    description: '',
    category: 'General',
    stock: '',
    imageUrl: '',
    imagePublicId: ''
  });

  const handlePickImage = async () => {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permResult.granted) {
      Alert.alert('Permission Required', 'Please grant access to your photo library.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      try {
        setIsUploading(true);
        const asset = result.assets[0];
        const formData = new FormData();
        formData.append('image', {
          uri: asset.uri,
          type: 'image/jpeg',
          name: 'product.jpg',
        } as any);

        const { data } = await marketplaceService.uploadProductImage(formData);
        setForm({ ...form, imageUrl: data.imageUrl, imagePublicId: data.imagePublicId });
        Alert.alert('Success', 'Image uploaded successfully!');
      } catch (error) {
        console.error('Image upload error:', error);
        Alert.alert('Upload Failed', 'Could not upload image. You can still list the product.');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSubmit = async () => {
    if (!form.nameEn || !form.price || !form.stock) {
      Alert.alert('Missing Information', 'Please fill in product name, price, and stock.');
      return;
    }

    try {
      setIsLoading(true);
      await marketplaceService.createProduct(form);
      Alert.alert('Product Listed!', 'Your product is now visible in the marketplace.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
       console.error('Create product error:', error);
       Alert.alert('Error', 'Could not create product. Make sure you are registered as a seller.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Add Product" HindiTitle="उत्पाद जोड़ें" ShowBackButton />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.formSection}>
          {/* Image Picker */}
          <MultilingualText textEn="Product Image" textHi="उत्पाद छवि" style={styles.label} />
          <TouchableOpacity style={styles.imagePickerBtn} onPress={handlePickImage} disabled={isUploading}>
            {isUploading ? (
              <View style={styles.imagePlaceholder}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.uploadingText}>Uploading...</Text>
              </View>
            ) : form.imageUrl ? (
              <Image source={{ uri: form.imageUrl }} style={styles.imagePreview} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera-outline" size={48} color={Colors.primary} />
                <MultilingualText textEn="Tap to pick an image" textHi="छवि चुनने के लिए टैप करें" style={styles.placeholderText} />
              </View>
            )}
          </TouchableOpacity>

          <MultilingualText textEn="Product Name (English) *" textHi="उत्पाद का नाम (English) *" style={styles.label} />
          <TextInput 
            style={styles.input} 
            placeholder="e.g. Handmade Saree"
            value={form.nameEn}
            onChangeText={(t) => setForm({...form, nameEn: t})}
          />

          <MultilingualText textEn="Product Name (Hindi)" textHi="उत्पाद का नाम (हिंदी)" style={styles.label} />
          <TextInput 
            style={styles.input} 
            placeholder="जैसे हाथ से बनी साड़ी"
            value={form.nameHi}
            onChangeText={(t) => setForm({...form, nameHi: t})}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <MultilingualText textEn="Price (₹) *" textHi="कीमत (₹) *" style={styles.label} />
              <TextInput 
                style={styles.input} 
                keyboardType="numeric"
                placeholder="499"
                value={form.price}
                onChangeText={(t) => setForm({...form, price: t})}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <MultilingualText textEn="Stock *" textHi="स्टॉक *" style={styles.label} />
              <TextInput 
                style={styles.input} 
                keyboardType="numeric"
                placeholder="10"
                value={form.stock}
                onChangeText={(t) => setForm({...form, stock: t})}
              />
            </View>
          </View>

          <MultilingualText textEn="Product Description" textHi="उत्पाद विवरण" style={styles.label} />
          <TextInput 
            style={[styles.input, styles.textArea]} 
            multiline
            numberOfLines={4}
            placeholder="Describe your product..."
            value={form.description}
            onChangeText={(t) => setForm({...form, description: t})}
          />
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, isLoading && styles.disabledBtn]} 
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <MultilingualText textEn="List Product" textHi="उत्पाद सूचीबद्ध करें" style={styles.submitBtnText} />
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
  label: { fontSize: 14, fontWeight: 'bold', color: Colors.textSecondary, marginBottom: 8, marginTop: 8 },
  input: { borderWidth: 1, borderColor: Colors.lightGrey, borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 16, color: Colors.textPrimary },
  textArea: { height: 100, textAlignVertical: 'top' },
  row: { flexDirection: 'row' },
  imagePickerBtn: { marginBottom: 16 },
  imagePreview: { width: '100%', height: 200, borderRadius: 12 },
  imagePlaceholder: { width: '100%', height: 200, borderRadius: 12, backgroundColor: Colors.lightGrey, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: Colors.primary, borderStyle: 'dashed' },
  placeholderText: { color: Colors.primary, marginTop: 8, fontWeight: 'bold' },
  uploadingText: { color: Colors.primary, marginTop: 12, fontWeight: 'bold' },
  submitBtn: { backgroundColor: Colors.primary, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  disabledBtn: { backgroundColor: Colors.grey },
  submitBtnText: { color: Colors.white, fontSize: 18, fontWeight: 'bold' },
});
