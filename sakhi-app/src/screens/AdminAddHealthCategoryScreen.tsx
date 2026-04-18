import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator, SafeAreaView,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { adminCreateHealthCategory, adminUpdateHealthCategory } from '../services/admin.service';

export const AdminAddHealthCategoryScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { editItem } = route.params || {};

  const [nameEn, setNameEn] = useState(editItem?.nameEn || '');
  const [nameHi, setNameHi] = useState(editItem?.nameHi || '');
  const [nameMr, setNameMr] = useState(editItem?.nameMr || '');
  const [imageUrl, setImageUrl] = useState(editItem?.imageUrl || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!nameEn.trim() || !nameHi.trim() || !nameMr.trim()) {
      Alert.alert('Error', 'Names in all languages (English, Hindi, Marathi) are required.');
      return;
    }
    try {
      setIsLoading(true);
      const data = { 
        nameEn: nameEn.trim(), 
        nameHi: nameHi.trim(), 
        nameMr: nameMr.trim(),
        imageUrl: imageUrl.trim() 
      };

      if (editItem) {
        await adminUpdateHealthCategory(editItem.id, data);
        Alert.alert('Success! ✅', `Health Category "${nameEn}" updated.`, [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await adminCreateHealthCategory(data);
        Alert.alert('Success! ✅', `Health Category "${nameEn}" created.`, [
          { text: 'Add Another', onPress: () => { setNameEn(''); setNameHi(''); setNameMr(''); setImageUrl(''); } },
          { text: 'Go Back', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.error || `Failed to ${editItem ? 'update' : 'create'} health category.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('AdminDashboard')} 
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{editItem ? 'Edit Health Category' : 'Add Health Category'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={20} color={Colors.primary} />
          <Text style={styles.infoText}>Health categories group articles such as "Maternal Health", "Nutrition", etc.</Text>
        </View>

        <Text style={styles.label}>Category Name (English) *</Text>
        <TextInput style={styles.input} placeholder="e.g. Women's Wellness" value={nameEn} onChangeText={setNameEn} />

        <Text style={styles.label}>Category Name (Hindi) *</Text>
        <TextInput style={styles.input} placeholder="e.g. महिला कल्याण" value={nameHi} onChangeText={setNameHi} />
        <Text style={styles.label}>Category Name (Marathi) *</Text>
        <TextInput style={styles.input} placeholder="उदा. महिला कल्याण" value={nameMr} onChangeText={setNameMr} />

        <Text style={styles.label}>Image URL (optional)</Text>
        <TextInput style={styles.input} placeholder="https://..." value={imageUrl} onChangeText={setImageUrl} autoCapitalize="none" />

        <TouchableOpacity
          style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.submitBtnText}>{editItem ? 'Update Health Category' : 'Create Health Category'}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.white },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  form: { padding: 20 },
  infoBox: { flexDirection: 'row', backgroundColor: Colors.primary + '10', padding: 12, borderRadius: 12, marginBottom: 10, alignItems: 'center' },
  infoText: { fontSize: 13, color: Colors.primary, marginLeft: 8, flex: 1 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 6, marginTop: 16 },
  input: { backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12, padding: 14, fontSize: 15, color: Colors.textPrimary },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 32, marginBottom: 40 },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
});
