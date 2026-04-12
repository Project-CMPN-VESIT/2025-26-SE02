import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Image, ActivityIndicator, ScrollView
} from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import { CustomHeader } from '../components/CustomHeader';
import { useNavigation } from '@react-navigation/native';
import { getCourses, getCategories } from '../services/skills.service';
import { useAccessibilityStore } from '../store/accessibilityStore';
import { toastService } from '../utils/toast';

export const SkillsCategoriesScreen = () => {
  const navigation = useNavigation<any>();
  const { fontScale } = useAccessibilityStore();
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
        setAllCourses(Array.isArray(coursesList) ? coursesList : []);
        setCourses(Array.isArray(coursesList) ? coursesList : []);
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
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
        <CustomHeader EnglishTitle="Learn Skills" HindiTitle="कौशल सीखें" ShowBackButton />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading courses...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Learn Skills" HindiTitle="कौशल सीखें" ShowBackButton />
      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { fontSize: 18 * fontScale }]}>
                Categories / श्रेणियां
              </Text>
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              contentContainerStyle={styles.categoriesList}
            >
              <TouchableOpacity
                 style={styles.categoryCard}
                 onPress={() => handleCategoryPress(null)}
              >
                <Card style={[styles.cardInner, !activeCategoryId && styles.activeCard]}>
                   <Ionicons name="apps" size={20} color={!activeCategoryId ? Colors.white : Colors.primary} />
                   <Text style={[styles.categoryName, { fontSize: 12 * fontScale }, !activeCategoryId && { color: Colors.white }]}>All</Text>
                </Card>
              </TouchableOpacity>
              {categories.map((item) => {
                const isActive = activeCategoryId === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.categoryCard}
                    onPress={() => handleCategoryPress(item.id)}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.nameEn} category / ${item.nameHi} श्रेणी`}
                  >
                    <Card style={[styles.cardInner, isActive && styles.activeCard]}>
                      <Text style={[styles.categoryName, { fontSize: 12 * fontScale }, isActive && { color: Colors.white }]}>
                        {item.nameEn}
                      </Text>
                      <Text style={[styles.categoryNameHi, { fontSize: 10 * fontScale }, isActive && { color: 'rgba(255,255,255,0.7)' }]}>
                        {item.nameHi}
                      </Text>
                    </Card>
                  </TouchableOpacity>
                );
              })}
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
              <Text style={[styles.courseTitle, { fontSize: 16 * fontScale }]}>{item.titleEn}</Text>
              <Text style={[styles.courseTitleHi, { fontSize: 13 * fontScale }]}>{item.titleHi}</Text>
              <Text style={[styles.courseDesc, { fontSize: 13 * fontScale }]} numberOfLines={2}>{item.descriptionEn}</Text>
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
  categoriesList: { paddingLeft: Spacing.lg },
  categoryCard: { marginRight: 12, width: 100 },
  cardInner: {
    alignItems: 'center',
    padding: Spacing.md,
    height: 80,
    width: 100,
    justifyContent: 'center',
    borderBottomWidth: 0
  },
  activeCard: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryName: {
    textAlign: 'center',
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  categoryNameHi: {
    textAlign: 'center',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  courseCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  courseThumb: { width: '100%', height: 160 },
  courseThumbPlaceholder: {
    backgroundColor: Colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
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