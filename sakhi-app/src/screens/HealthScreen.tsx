import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { BilingualText } from '../components/BilingualText';
import { MOCK_HEALTH_CATEGORIES, MOCK_HEALTH_ARTICLES } from '../data/mockData';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CustomHeader } from '../components/CustomHeader';
import { useScaledFont } from '../utils/accessibility';

export const HealthScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();
  const [ActiveSelectedArticle, setActiveSelectedArticle] = React.useState<typeof MOCK_HEALTH_ARTICLES[0] | null>(null);

  const ArticleCardComponent = ({ item }: { item: typeof MOCK_HEALTH_ARTICLES[0] }) => (
    <Card style={styles.articleCard} onPress={() => setActiveSelectedArticle(item)}>
      <View style={styles.articleContent}>
        <View style={styles.articleIcon}>
          <Text style={{ fontSize: 32 }}>{item.icon}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: Spacing.md }}>
          <BilingualText 
            textEn={item.title_en} 
            textHi={item.title_hi} 
            style={styles.articleTitle}
          />
          <Text style={styles.articleDesc} numberOfLines={2}>
            {AppTranslations('hi' as any) === 'hi' ? item.body_hi : item.body_en}
          </Text>
          <View style={styles.articleFooter}>
            <TouchableOpacity
              style={styles.readBtn}
              onPress={() => setActiveSelectedArticle(item)}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={`Read more about ${item.title_en} / ${item.title_hi} के बारे में अधिक पढ़ें`}
              accessibilityHint="Opens the full health article / पूरा स्वास्थ्य लेख खोलता है"
            >
              <Text style={styles.readBtnText}>{AppTranslations('Read More')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.audioBtn}
              onPress={() => {}}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Listen to article / लेख सुनें"
              accessibilityHint="Plays audio version of this article / इस लेख का ऑडियो संस्करण चलाता है"
            >
              <Ionicons name="volume-high-outline" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Health" HindiTitle="स्वास्थ्य" ShowBackButton />

      <FlatList
        data={MOCK_HEALTH_ARTICLES}
        keyExtractor={(item) => item.id}
        renderItem={ArticleCardComponent}
        ListHeaderComponent={
          <View style={styles.categoriesSection}>
            <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{AppTranslations('Categories')}</Text>
          </View>
            <View style={styles.categoryGrid}>
              {MOCK_HEALTH_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.categoryItem}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={`${cat.name_en} / ${cat.name_hi}`}
                  accessibilityHint={`Filter by ${cat.name_en} health category / ${cat.name_hi} स्वास्थ्य श्रेणी से फ़िल्टर करें`}
                >
                  <Card style={StyleSheet.flatten([styles.categoryCard, { borderBottomWidth: 4, borderBottomColor: cat.color }])}>
                    <Text style={styles.catIcon}>{cat.icon}</Text>
                    <BilingualText 
                      textEn={cat.name_en} 
                      textHi={cat.name_hi} 
                      style={styles.catName}
                    />
                  </Card>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{AppTranslations('Read More')}</Text>
          </View>
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={!!ActiveSelectedArticle}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveSelectedArticle(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <BilingualText 
                textEn="Health Article" 
                textHi="स्वास्थ्य लेख" 
                style={styles.modalTitle}
              />
              <TouchableOpacity
                onPress={() => setActiveSelectedArticle(null)}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Close article / लेख बंद करें"
                accessibilityHint="Closes the health article / स्वास्थ्य लेख बंद करता है"
              >
                <Ionicons name="close" size={28} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            {ActiveSelectedArticle && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.detailHero}>
                  <Text style={{ fontSize: 64 }}>{ActiveSelectedArticle.icon}</Text>
                </View>
                <BilingualText 
                   textEn={ActiveSelectedArticle.title_en}
                   textHi={ActiveSelectedArticle.title_hi}
                   style={styles.detailTitle}
                   showBoth
                />
                <Text style={styles.detailText}>
                   {AppTranslations('hi' as any) === 'hi' ? ActiveSelectedArticle.body_hi : ActiveSelectedArticle.body_en}
                </Text>
                <View style={styles.detailContent}>
                   <BilingualText textEn={ActiveSelectedArticle.title_en} textHi={ActiveSelectedArticle.title_hi} style={styles.detailTitle} showBoth />
                   <Text style={styles.detailSub}>{AppTranslations('Overview')}</Text>
                   <Text style={styles.detailText}>
                     Maintaining good health is essential for productivity and happiness. This article provides essential tips and information tailored for you.
                   </Text>
                </View>
                 <TouchableOpacity
                   style={styles.actionBtn}
                   onPress={() => setActiveSelectedArticle(null)}
                   accessible={true}
                   accessibilityRole="button"
                   accessibilityLabel="Done reading / पढ़ना पूरा हुआ"
                   accessibilityHint="Closes the article / लेख बंद करता है"
                 >
                   <Text style={styles.actionBtnText}>{AppTranslations('Done')}</Text>
                 </TouchableOpacity>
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
  categoriesSection: { paddingVertical: Spacing.md },
  sectionHeader: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  sectionTitle: { fontSize: scaledFont(Typography.fontSizeLG), fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  categoryGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    paddingHorizontal: Spacing.md,
    justifyContent: 'space-between'
  },
  categoryItem: { width: '48%', marginBottom: Spacing.md },
  categoryCard: { alignItems: 'center', padding: Spacing.md },
  catIcon: { fontSize: scaledFont(32), marginBottom: 8 },
  catName: { fontSize: scaledFont(12), fontWeight: Typography.fontWeightBold, textAlign: 'center' },
  articleCard: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md },
  articleContent: { flexDirection: 'row' },
  articleIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.lightGrey, alignItems: 'center', justifyContent: 'center' },
  articleTitle: { fontSize: scaledFont(Typography.fontSizeBase), fontWeight: Typography.fontWeightBold, marginBottom: 6 },
  articleDesc: { fontSize: scaledFont(Typography.fontSizeXS), color: Colors.textSecondary, lineHeight: 18 },
  articleFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 12, justifyContent: 'space-between' },
  readBtn: { backgroundColor: Colors.secondary, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
  readBtnText: { color: Colors.white, fontSize: scaledFont(12), fontWeight: Typography.fontWeightBold },
  audioBtn: { padding: 6, borderRadius: 20, backgroundColor: Colors.primary + '15' },
  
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
    height: '80%',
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
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
  },
  modalBody: {
    padding: Spacing.lg,
  },
  detailHero: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: Colors.background,
    borderRadius: 20,
    marginBottom: 20,
  },
  detailTitle: {
    fontSize: Typography.fontSizeXL,
    fontWeight: Typography.fontWeightBold,
    marginBottom: 15,
  },
  detailSub: {
    fontSize: Typography.fontSizeBase,
    fontWeight: Typography.fontWeightBold,
    color: Colors.primary,
    marginTop: 20,
    marginBottom: 10,
  },
  detailText: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textPrimary,
    lineHeight: 24,
  },
  detailContent: {
    marginTop: 10,
  },
  actionBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 30,
  },
  actionBtnText: {
    color: Colors.white,
    fontSize: Typography.fontSizeBase,
    fontWeight: Typography.fontWeightBold,
  },
});
