import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Image, ActivityIndicator, ScrollView
} from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing } from '../constants/typography';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import { CustomHeader } from '../components/CustomHeader';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import { getCourses, getCategories } from '../services/skills.service';
import { useAccessibilityStore } from '../store/accessibilityStore';
import { toastService } from '../utils/toast';
import { MultilingualText } from '../components/MultilingualText';
import { useTranslation } from 'react-i18next';

export const SkillsCategoriesScreen = () => {
  const navigation = useNavigation<any>();
  const { fontScale } = useAccessibilityStore();
  const { t: AppTranslations, i18n } = useTranslation();
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);



  useEffect(() => {
    const loadData = async () => {
      try {
        const [coursesData, categoriesData] = await Promise.all([
          getCourses(),
          getCategories(),
        ]);
        const coursesList = coursesData?.data || coursesData;
        const categoriesList = categoriesData?.data || categoriesData;
        const filteredCats = Array.isArray(categoriesList) ? categoriesList.filter((cat: any) => cat._count?.courses > 0) : [];
        
        setAllCourses(Array.isArray(coursesList) ? coursesList : []);
        setCourses(Array.isArray(coursesList) ? coursesList : []);
        setCategories(filteredCats);
      } catch (error) {
        console.error('Error loading skills:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleCategoryPress = (catId: string | null) => {
    setActiveCategoryId(catId);
    if (!catId) {
      setCourses(allCourses);
    } else {
      setCourses(allCourses.filter(c => c.categoryId === catId));
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
      <CustomHeader EnglishTitle="Learn Courses" HindiTitle="कोर्स सीखें" MarathiTitle="कोर्स शिका" ShowBackButton />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading courses...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Learn Courses" HindiTitle="कोर्स सीखें" MarathiTitle="कोर्स शिका" ShowBackButton />
      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.sectionHeader}>
              <MultilingualText 
                textEn="Categories" 
                textHi="श्रेणियां" 
                textMr="श्रेणी"
                style={styles.sectionTitle} 
              />
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              style={styles.categoriesScroll}
              contentContainerStyle={styles.categoriesContent}
            >
              <TouchableOpacity
                style={[styles.categoryChip, !activeCategoryId && styles.activeChip]}
                onPress={() => handleCategoryPress(null)}
              >
                <MultilingualText
                  textEn="All"
                  textHi="सब"
                  textMr="सर्व"
                  style={[styles.categoryText, !activeCategoryId && styles.activeChipText]}
                />
              </TouchableOpacity>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryChip, activeCategoryId === cat.id && styles.activeChip]}
                  onPress={() => handleCategoryPress(cat.id)}
                >
                  <MultilingualText
                    textEn={cat.nameEn}
                    textHi={cat.nameHi}
                    textMr={cat.nameMr}
                    style={[styles.categoryText, activeCategoryId === cat.id && styles.activeChipText]}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { fontSize: 18 * fontScale }]}>
                {activeCategoryId ? 'Filtered Courses' : 'All Courses'}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <Card style={styles.courseCard} noPadding>
            <Image 
              source={{ uri: item.thumbnailUrl || 'https://images.unsplash.com/photo-1544650030-3c9baf62424a' }} 
              style={styles.courseThumb} 
            />
            <View style={styles.courseInfo}>
              <MultilingualText 
                textEn={item.titleEn} 
                textHi={item.titleHi} 
                textMr={item.titleMr} 
                style={styles.courseTitle} 
                secondaryStyle={styles.courseTitleHi}
                showBoth
              />
              <Text style={[styles.courseDesc, { fontSize: 13 * fontScale }]} numberOfLines={2}>
                {i18n.language === 'hi' ? item.descriptionHi : i18n.language === 'mr' ? item.descriptionMr : item.descriptionEn}
              </Text>
              <TouchableOpacity
                style={styles.startBtn}
                onPress={() => {
                  toastService.info('📚 Starting course...', item.titleEn);
                  navigation.navigate('LessonPlayer', { course: item });
                }}
              >
                <Text style={[styles.startBtnText, { fontSize: 14 * fontScale }]}>Start Learning</Text>
              </TouchableOpacity>
            </View>
          </Card>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={60} color={Colors.grey} />
            <Text style={styles.emptyText}>No courses found in this category.</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: Colors.textSecondary, fontSize: 14 },
  listContent: { paddingBottom: 40 },
  sectionHeader: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: { fontWeight: '700', color: Colors.textPrimary },
  categoriesScroll: { paddingLeft: Spacing.lg, marginBottom: Spacing.md },
  categoriesContent: { paddingRight: Spacing.lg },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.white,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activeChip: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  activeChipText: {
    color: Colors.white,
  },
  courseCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  courseThumb: { width: '100%', height: 160 },
  courseInfo: { padding: Spacing.md },
  courseTitle: { fontWeight: '700', color: Colors.textPrimary, marginBottom: 2 },
  courseTitleHi: { color: Colors.textSecondary, marginBottom: 6 },
  courseDesc: { color: Colors.textSecondary, marginBottom: 12, lineHeight: 20 },
  startBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  startBtnText: { color: Colors.white, fontWeight: '700' },
  emptyContainer: { flex: 1, alignItems: 'center', marginTop: 60, padding: 40 },
  emptyText: { color: Colors.textSecondary, textAlign: 'center', marginTop: 16 }
});