import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator, SafeAreaView, Modal, FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { adminCreateCourse, adminUpdateCourse, adminGetCategories } from '../services/admin.service';

export const AdminAddCourseScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { editItem } = route.params || {};

  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<any>(editItem?.category || null);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [titleEn, setTitleEn] = useState(editItem?.titleEn || '');
  const [titleHi, setTitleHi] = useState(editItem?.titleHi || '');
  const [titleMr, setTitleMr] = useState(editItem?.titleMr || '');
  const [descriptionEn, setDescriptionEn] = useState(editItem?.descriptionEn || '');
  const [descriptionHi, setDescriptionHi] = useState(editItem?.descriptionHi || '');
  const [descriptionMr, setDescriptionMr] = useState(editItem?.descriptionMr || '');
  const [thumbnailUrl, setThumbnailUrl] = useState(editItem?.thumbnailUrl || '');
  const [videoUrl, setVideoUrl] = useState(editItem?.videoUrl || '');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    adminGetCategories()
      .then(res => {
        setCategories(res.data ? res.data : res);
        // If editing and have categoryId but no category object, find it
        if (editItem && !selectedCategory && editItem.categoryId) {
          const cat = (res.data ? res.data : res).find((c: any) => c.id === editItem.categoryId);
          if (cat) setSelectedCategory(cat);
        }
      })
      .catch(console.error);
  }, []);

  const handleSubmit = async () => {
    if (!selectedCategory) { Alert.alert('Error', 'Please select a category.'); return; }
    if (!titleEn.trim() || !titleHi.trim() || !titleMr.trim()) { Alert.alert('Error', 'Titles in all languages (English, Hindi, Marathi) are required.'); return; }
    if (!descriptionEn.trim() || !descriptionHi.trim() || !descriptionMr.trim()) { Alert.alert('Error', 'Descriptions in all languages (English, Hindi, Marathi) are required.'); return; }
    try {
      setIsLoading(true);
      const data = {
        categoryId: selectedCategory.id,
        titleEn: titleEn.trim(),
        titleHi: titleHi.trim(),
        titleMr: titleMr.trim(),
        descriptionEn: descriptionEn.trim(),
        descriptionHi: descriptionHi.trim(),
        descriptionMr: descriptionMr.trim(),
        thumbnailUrl: thumbnailUrl.trim(),
        videoUrl: videoUrl.trim(),
      };

      if (editItem) {
        await adminUpdateCourse(editItem.id, data);
        Alert.alert('Success! ✅', `Course "${titleEn}" updated successfully.`, [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await adminCreateCourse(data);
        Alert.alert('Success! ✅', `Course "${titleEn}" created successfully.`, [
          { text: 'Add Another', onPress: () => { 
            setTitleEn(''); setTitleHi(''); setTitleMr(''); 
            setDescriptionEn(''); setDescriptionHi(''); setDescriptionMr(''); 
            setThumbnailUrl(''); setVideoUrl(''); setSelectedCategory(null); 
          } },
          { text: 'Go Back', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.error || `Failed to ${editItem ? 'update' : 'create'} course.`);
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
        <Text style={styles.headerTitle}>{editItem ? 'Edit Course' : 'Add Course'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Course Category *</Text>
        <TouchableOpacity style={styles.picker} onPress={() => setShowCategoryPicker(true)}>
          <Text style={selectedCategory ? styles.pickerText : styles.pickerPlaceholder}>
            {selectedCategory ? selectedCategory.nameEn : 'Select a category...'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>

        <Text style={styles.label}>{editItem ? 'Edit English Title' : 'Course Title (English)'} *</Text>
        <TextInput style={styles.input} placeholder="e.g. Basic Stitching" value={titleEn} onChangeText={setTitleEn} />
        <Text style={styles.label}>{editItem ? 'Edit Hindi Title' : 'Course Title (Hindi)'} *</Text>
        <TextInput style={styles.input} placeholder="e.g. बुनियादी सिलाई" value={titleHi} onChangeText={setTitleHi} />
        <Text style={styles.label}>{editItem ? 'Edit Marathi Title' : 'Course Title (Marathi)'} *</Text>
        <TextInput style={styles.input} placeholder="उदा. मूलभूत शिवणकाम" value={titleMr} onChangeText={setTitleMr} />

        <Text style={styles.label}>Description (English) *</Text>
        <TextInput style={[styles.input, styles.multiline]} placeholder="Describe this course in English" value={descriptionEn} onChangeText={setDescriptionEn} multiline numberOfLines={3} />
        <Text style={styles.label}>Description (Hindi) *</Text>
        <TextInput style={[styles.input, styles.multiline]} placeholder="इस कोर्स का हिंदी में वर्णन करें" value={descriptionHi} onChangeText={setDescriptionHi} multiline numberOfLines={3} />
        <Text style={styles.label}>Description (Marathi) *</Text>
        <TextInput style={[styles.input, styles.multiline]} placeholder="या कोर्सचे मराठीत वर्णन करा" value={descriptionMr} onChangeText={setDescriptionMr} multiline numberOfLines={3} />

        <Text style={styles.label}>Thumbnail URL (optional)</Text>
        <TextInput style={styles.input} placeholder="https://..." value={thumbnailUrl} onChangeText={setThumbnailUrl} autoCapitalize="none" />

        <Text style={styles.label}>Cloudinary Video URL (optional) *</Text>
        <TextInput style={styles.input} placeholder="https://res.cloudinary.com/..." value={videoUrl} onChangeText={setVideoUrl} autoCapitalize="none" />
        <Text style={styles.hint}>Used for intro or preview of this course</Text>

        <TouchableOpacity style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={isLoading}>
          {isLoading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.submitBtnText}>{editItem ? 'Update Course' : 'Create Course'}</Text>}
        </TouchableOpacity>
      </ScrollView>

      {/* Category Picker Modal */}
      <Modal visible={showCategoryPicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={categories}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.categoryItem}
                  onPress={() => { setSelectedCategory(item); setShowCategoryPicker(false); }}
                >
                  <Text style={styles.categoryItemText}>{item.nameEn}</Text>
                  <Text style={styles.categoryItemSub}>{item.nameHi}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.white },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  form: { padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 6, marginTop: 16 },
  input: { backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12, padding: 14, fontSize: 15, color: Colors.textPrimary },
  multiline: { height: 90, textAlignVertical: 'top' },
  picker: { backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pickerText: { fontSize: 15, color: Colors.textPrimary },
  pickerPlaceholder: { fontSize: 15, color: Colors.textSecondary },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 32, marginBottom: 40 },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '60%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  categoryItem: { padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  categoryItemText: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
  categoryItemSub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  hint: { fontSize: 12, color: Colors.textSecondary, marginTop: 4, fontStyle: 'italic' },
});
