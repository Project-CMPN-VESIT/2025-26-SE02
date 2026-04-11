import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { CustomHeader } from '../components/CustomHeader';
import { useNavigation } from '@react-navigation/native';
import { useScaledFont } from '../utils/accessibility';
import { BilingualText } from '../components/BilingualText';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../constants/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CATEGORIES = [
  { id: 'tailoring', en: 'Tailoring', hi: 'सिलाई' },
  { id: 'crafts', en: 'Crafts', hi: 'शिल्प' },
  { id: 'food', en: 'Food Processing', hi: 'खाद्य प्रसंस्करण' },
  { id: 'digital', en: 'Digital Basics', hi: 'डिजिटल कौशल' },
  { id: 'agriculture', en: 'Agriculture', hi: 'कृषि' },
];

export const AddProductScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const navigation = useNavigation<any>();

  const [NameEn, setNameEn] = useState('');
  const [NameHi, setNameHi] = useState('');
  const [Description, setDescription] = useState('');
  const [Price, setPrice] = useState('');
  const [SelectedCategory, setSelectedCategory] = useState('');
  const [ProductImage, setProductImage] = useState<string | null>(null);
  const [IsSubmitting, setIsSubmitting] = useState(false);

  const PickImageAction = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProductImage(result.assets[0].uri);
    }
  };

  const HandleSubmit = async () => {
    if (!NameEn || !Price || !SelectedCategory) {
      Alert.alert('Error', 'Please fill required fields (Name, Price, Category)');
      return;
    }

    try {
      setIsSubmitting(true);
      const token = await AsyncStorage.getItem('accessToken');
      
      let imageUrl = '';
      
      // 1. Upload to Cloudinary if image exists
      if (ProductImage) {
        const formData = new FormData();
        formData.append('file', {
          uri: ProductImage,
          type: 'image/jpeg',
          name: 'product.jpg',
        } as any);
        formData.append('upload_preset', 'ml_default'); // Need to ensure user has this or similar

        // Note: For now we'll send a placeholder or the local URI if direct upload isn't setup in this helper
        // Ideally we'd have a backend endpoint to handle this or direct Cloudinary upload
        imageUrl = ProductImage; 
      }

      const response = await fetch(`${API_URL}/marketplace/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nameEn: NameEn,
          nameHi: NameHi || NameEn,
          price: Price,
          description: Description,
          category: SelectedCategory,
          imageUrl: imageUrl, // Temporary
          stock: 10
        })
      });

      if (response.ok) {
        Alert.alert('Success', 'Product listed successfully!');
        navigation.goBack();
      } else {
        const error = await response.json();
        Alert.alert('Error', error.error || 'Failed to list product');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Add Product" HindiTitle="उत्पाद जोड़ें" ShowBackButton />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.imagePicker} onPress={PickImageAction}>
          {ProductImage ? (
            <Image source={{ uri: ProductImage }} style={styles.previewImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera-outline" size={40} color={Colors.grey} />
              <BilingualText textEn="Add Photo" textHi="फोटो जोड़ें" style={styles.imageText} />
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.inputLabel}>Product Title (English) / उत्पाद का नाम (अंग्रेज़ी) *</Text>
        <TextInput style={styles.input} placeholder="e.g. Handmade Basket" value={NameEn} onChangeText={setNameEn} />

        <Text style={styles.inputLabel}>Product Title (Hindi) / उत्पाद का नाम (हिंदी)</Text>
        <TextInput style={styles.input} placeholder="जैसे: हस्तनिर्मित टोकरी" value={NameHi} onChangeText={setNameHi} />

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Price / मूल्य (₹) *</Text>
            <TextInput style={styles.input} placeholder="0.00" keyboardType="numeric" value={Price} onChangeText={setPrice} />
          </View>
          <View style={{ width: 16 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Category / श्रेणी *</Text>
            <TouchableOpacity 
              style={styles.categorySelector}
              onPress={() => {}} // Simple select logic or picker modal
            >
              <Text>{SelectedCategory ? CATEGORIES.find(c => c.id === SelectedCategory)?.en : 'Select'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.inputLabel}>Category Selection / श्रेणी चयन</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity 
              key={cat.id} 
              style={[styles.catChip, SelectedCategory === cat.id && styles.activeCatChip]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text style={[styles.catChipText, SelectedCategory === cat.id && styles.activeCatChipText]}>{cat.en}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.inputLabel}>Description / विवरण</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Detailed description..."
          multiline
          numberOfLines={4}
          value={Description}
          onChangeText={setDescription}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={HandleSubmit} disabled={IsSubmitting}>
          {IsSubmitting ? <ActivityIndicator color={Colors.white} /> : (
            <BilingualText textEn="List Product" textHi="उत्पाद सूचीबद्ध करें" style={styles.submitBtnText} />
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.lg },
  imagePicker: { height: 200, backgroundColor: Colors.white, borderRadius: 12, borderStyle: 'dashed', borderWidth: 1, borderColor: Colors.grey, justifyContent: 'center', alignItems: 'center', marginBottom: 24, overflow: 'hidden' },
  previewImage: { width: '100%', height: '100%' },
  imagePlaceholder: { alignItems: 'center' },
  imageText: { marginTop: 8, color: Colors.grey },
  inputLabel: { fontSize: scaledFont(12), color: Colors.textSecondary, marginBottom: 4, marginTop: 12 },
  input: { backgroundColor: Colors.white, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E0E0E0', fontSize: scaledFont(16) },
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  categorySelector: { backgroundColor: Colors.white, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E0E0E0', height: 48, justifyContent: 'center' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  catChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#EEE' },
  activeCatChip: { backgroundColor: Colors.primary },
  catChipText: { fontSize: scaledFont(12) },
  activeCatChipText: { color: Colors.white },
  textArea: { height: 100, textAlignVertical: 'top' },
  submitBtn: { backgroundColor: Colors.secondary, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 32, marginBottom: 20 },
  submitBtnText: { color: Colors.white, fontSize: scaledFont(16), fontWeight: 'bold' }
});
