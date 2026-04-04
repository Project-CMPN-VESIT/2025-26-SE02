import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Modal, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { BilingualText } from '../components/BilingualText';
import { MOCK_SKILLS_CATEGORIES, MOCK_COURSES } from '../data/mockData';
import { Ionicons } from '@expo/vector-icons';
import { CustomHeader } from '../components/CustomHeader';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useScaledFont } from '../utils/accessibility';

export const SkillsCategoriesScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const navigation = useNavigation<StackNavigationProp<any>>();
  const { t: AppTranslations } = useTranslation();
  const [ActiveSelectedCourse, setActiveSelectedCourse] = React.useState<typeof MOCK_COURSES[0] | null>(null);

  const CategoryCardComponent = ({ item }: { item: typeof MOCK_SKILLS_CATEGORIES[0] }) => (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() => {}}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${item.name_en} category / ${item.name_hi} श्रेणी`}
      accessibilityHint={`Filter courses by ${item.name_en} / ${item.name_hi} द्वारा कोर्स फ़िल्टर करें`}
    >
      <Card style={styles.cardInner}>
        <Text style={styles.categoryIcon}>{item.icon}</Text>
        <BilingualText 
          textEn={item.name_en} 
          textHi={item.name_hi} 
          style={styles.categoryName}
        />
      </Card>
    </TouchableOpacity>
  );

  const CourseCardComponent = ({ item }: { item: typeof MOCK_COURSES[0] }) => (
    <Card style={styles.courseCard} onPress={() => setActiveSelectedCourse(item)} noPadding>
      <Image source={typeof item.thumbnail_url === 'string' ? { uri: item.thumbnail_url } : item.thumbnail_url} style={styles.courseThumb} />
      <View style={styles.courseInfo}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{item.category}</Text>
        </View>
        <BilingualText 
          textEn={item.title_en} 
          textHi={item.title_hi} 
          style={styles.courseTitle}
        />
        <View style={styles.courseMeta}>
          <Ionicons name="time-outline" size={14} color={Colors.grey} />
          <Text style={styles.metaText}>{item.duration}</Text>
          <Ionicons name="book-outline" size={14} color={Colors.grey} style={{ marginLeft: 10 }} />
          <Text style={styles.metaText}>{item.lessons} {AppTranslations('Lessons')}</Text>
        </View>
        <TouchableOpacity 
          style={styles.startBtn} 
          onPress={() => navigation.navigate('LessonPlayer', { course: item })}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={`Start lesson: ${item.title_en} / पाठ शुरू करें: ${item.title_hi}`}
          accessibilityHint="Opens this course lesson player / इस कोर्स का पाठ प्लेयर खोलता है"
        >
          <Text style={styles.startBtnText}>{AppTranslations('Start Lesson')}</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Learn Skills" HindiTitle="कौशल सीखें" ShowBackButton />

      <FlatList
        data={MOCK_COURSES}
        keyExtractor={(item) => item.id}
        renderItem={CourseCardComponent}
        ListHeaderComponent={
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{AppTranslations('Categories')}</Text>
            </View>
            <FlatList
              data={MOCK_SKILLS_CATEGORIES.filter(c => c.id !== '1')}
              keyExtractor={(item) => item.id}
              renderItem={CategoryCardComponent}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesList}
            />
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{AppTranslations('All Courses')}</Text>
            </View>
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={!!ActiveSelectedCourse}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveSelectedCourse(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{AppTranslations('Course Details')}</Text>
              <TouchableOpacity
                onPress={() => setActiveSelectedCourse(null)}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Close course details / कोर्स विवरण बंद करें"
                accessibilityHint="Closes the course details modal / कोर्स विवरण मॉडल बंद करता है"
              >
                <Ionicons name="close" size={28} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            {ActiveSelectedCourse && (
              <ScrollView style={styles.modalBody}>
                <Image source={typeof ActiveSelectedCourse.thumbnail_url === 'string' ? { uri: ActiveSelectedCourse.thumbnail_url } : ActiveSelectedCourse.thumbnail_url} style={styles.detailThumb} />
                <View style={styles.detailInfo}>
                  <BilingualText 
                    textEn={ActiveSelectedCourse.title_en}
                    textHi={ActiveSelectedCourse.title_hi}
                    style={styles.detailTitle}
                    showBoth
                  />
                  <Text style={styles.detailDesc}>
                    {AppTranslations('Hi') === 'hi' ? ActiveSelectedCourse.description_hi : ActiveSelectedCourse.description_en}
                  </Text>
                  
                  <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                       <Ionicons name="time" size={20} color={Colors.primary} />
                       <Text style={styles.statLabel}>{ActiveSelectedCourse.duration}</Text>
                    </View>
                    <View style={styles.statItem}>
                       <Ionicons name="play-circle" size={20} color={Colors.secondary} />
                       <Text style={styles.statLabel}>{ActiveSelectedCourse.lessons} {AppTranslations('Lessons')}</Text>
                    </View>
                  </View>

                    <TouchableOpacity 
                      style={styles.enrollBtn} 
                      onPress={() => {
                        setActiveSelectedCourse(null);
                        navigation.navigate('LessonPlayer', { course: ActiveSelectedCourse });
                      }}
                      accessible={true}
                      accessibilityRole="button"
                      accessibilityLabel="Enroll and start lesson / नामांकन करें और पाठ शुरू करें"
                      accessibilityHint="Navigates to the lesson player for this course / इस कोर्स के लिए पाठ प्लेयर पर जाता है"
                    >
                      <Text style={styles.enrollBtnText}>{AppTranslations('Start Lesson')}</Text>
                    </TouchableOpacity>
                  </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  listContent: { paddingBottom: 40 },
  sectionHeader: { paddingHorizontal: Spacing.lg, marginTop: Spacing.lg, marginBottom: Spacing.md },
  sectionTitle: { fontSize: scaledFont(Typography.fontSizeLG), fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  categoriesList: { paddingLeft: Spacing.lg, paddingRight: Spacing.md },
  categoryCard: { marginRight: 12, width: 100 },
  cardInner: { alignItems: 'center', padding: Spacing.md, height: 100, justifyContent: 'center' },
  categoryIcon: { fontSize: scaledFont(24), marginBottom: 8 },
  categoryName: { fontSize: scaledFont(10), textAlign: 'center', fontWeight: Typography.fontWeightBold },
  courseCard: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md, overflow: 'hidden' },
  courseThumb: { width: '100%', height: 160 },
  courseInfo: { padding: Spacing.md },
  categoryBadge: { 
    backgroundColor: Colors.primary + '15', 
    paddingHorizontal: 8, 
    paddingVertical: 2, 
    borderRadius: 4, 
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  categoryBadgeText: { fontSize: scaledFont(10), color: Colors.primary, fontWeight: Typography.fontWeightBold },
  courseTitle: { fontSize: scaledFont(Typography.fontSizeBase), fontWeight: Typography.fontWeightBold, marginBottom: 8 },
  courseMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  metaText: { fontSize: scaledFont(12), color: Colors.textSecondary, marginLeft: 4 },
  startBtn: { backgroundColor: Colors.primary, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  startBtnText: { color: Colors.white, fontWeight: Typography.fontWeightBold, fontSize: scaledFont(Typography.fontSizeSM) },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: '85%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: scaledFont(Typography.fontSizeLG),
    fontWeight: Typography.fontWeightBold,
  },
  modalBody: {
    flex: 1,
  },
  detailThumb: {
    width: '100%',
    height: 200,
  },
  detailInfo: {
    padding: Spacing.lg,
  },
  detailTitle: {
    fontSize: scaledFont(Typography.fontSizeXL),
    fontWeight: Typography.fontWeightBold,
    marginBottom: 10,
  },
  detailDesc: {
    fontSize: scaledFont(Typography.fontSizeSM),
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 25,
  },
  statLabel: {
    marginLeft: 8,
    fontSize: scaledFont(Typography.fontSizeSM),
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
  },
  enrollBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  enrollBtnText: {
    color: Colors.white,
    fontSize: scaledFont(Typography.fontSizeBase),
    fontWeight: Typography.fontWeightBold,
  },
});
