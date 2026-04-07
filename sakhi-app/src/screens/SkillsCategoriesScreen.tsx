import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Image, ActivityIndicator,
} from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import { CustomHeader } from '../components/CustomHeader';
import { useNavigation } from '@react-navigation/native';
import { getCourses, getCategories } from '../services/skills.service';
import { useAccessibilityStore } from '../store/accessibilityStore';

export const SkillsCategoriesScreen = () => {
  const navigation = useNavigation<any>();
  const { fontScale } = useAccessibilityStore();
  const [courses, setCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [coursesData, categoriesData] = await Promise.all([
          getCourses(),
          getCategories(),
        ]);
        setCourses(coursesData);
        setCategories(categoriesData);
      } catch (error) {
        console.error('Error loading skills:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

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

  if (!isLoading && courses.length === 0) {
    return (
      <View style={styles.container}>
        <CustomHeader EnglishTitle="Learn Skills" HindiTitle="कौशल सीखें" ShowBackButton />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>
            No courses available. Please connect to the internet and try again. / इंटरनेट से कनेक्ट करें।
          </Text>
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
            <FlatList
              data={categories}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesList}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.categoryCard}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.nameEn} category / ${item.nameHi} श्रेणी`}
                >
                  <Card style={styles.cardInner}>
                    <Text style={[styles.categoryName, { fontSize: 12 * fontScale }]}>
                      {item.nameEn}
                    </Text>
                    <Text style={[styles.categoryNameHi, { fontSize: 10 * fontScale }]}>
                      {item.nameHi}
                    </Text>
                  </Card>
                </TouchableOpacity>
              )}
            />
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { fontSize: 18 * fontScale }]}>
                All Courses / सभी कोर्स
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <Card style={styles.courseCard} noPadding>
            {item.thumbnailUrl ? (
              <Image source={{ uri: item.thumbnailUrl }} style={styles.courseThumb} />
            ) : (
              <View style={[styles.courseThumb, styles.courseThumbPlaceholder]}>
                <Ionicons name="book-outline" size={40} color={Colors.primary} />
              </View>
            )}
            <View style={styles.courseInfo}>
              <Text style={[styles.courseTitle, { fontSize: 16 * fontScale }]}>
                {item.titleEn}
              </Text>
              <Text style={[styles.courseTitleHi, { fontSize: 13 * fontScale }]}>
                {item.titleHi}
              </Text>
              {item.descriptionEn ? (
                <Text style={[styles.courseDesc, { fontSize: 13 * fontScale }]}>
                  {item.descriptionEn}
                </Text>
              ) : null}
              <TouchableOpacity
                style={styles.startBtn}
                onPress={() => navigation.navigate('LessonPlayer', { course: item })}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel={`Start ${item.titleEn} lesson / ${item.titleHi} पाठ शुरू करें`}
                accessibilityHint="Opens the lesson player / पाठ प्लेयर खोलता है"
              >
                <Text style={[styles.startBtnText, { fontSize: 14 * fontScale }]}>
                  Start Lesson / पाठ शुरू करें
                </Text>
              </TouchableOpacity>
            </View>
          </Card>
        )}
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
    justifyContent: 'center',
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
});