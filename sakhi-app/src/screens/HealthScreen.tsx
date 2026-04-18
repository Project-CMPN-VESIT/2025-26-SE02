import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, Modal, ActivityIndicator, Linking, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { MultilingualText } from '../components/MultilingualText';
import { Ionicons } from '@expo/vector-icons';
import { CustomHeader } from '../components/CustomHeader';
import { useScaledFont } from '../utils/accessibility';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import { MOCK_HEALTH_CATEGORIES, MOCK_HEALTH_ARTICLES } from '../data/mockData';

interface HealthCategory {
  id: string;
  nameEn: string;
  nameHi: string;
  nameMr: string;
  imageUrl: string | null;
}

interface HealthArticle {
  id: string;
  titleEn: string;
  titleHi: string;
  titleMr: string;
  contentEn: string;
  contentHi: string;
  contentMr: string;
  imageUrl: string | null;
  link?: string;
  category: HealthCategory;
}

export const HealthScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations, i18n } = useTranslation();

  const [Categories, setCategories] = useState<HealthCategory[]>([]);
  const [Articles, setArticles] = useState<HealthArticle[]>([]);
  const [ActiveCategory, setActiveCategory] = useState<string | null>(null);
  const [ActiveSelectedArticle, setActiveSelectedArticle] = useState<HealthArticle | null>(null);
  const [IsLoading, setIsLoading] = useState(true);
  const [Page, setPage] = useState(1);
  const [HasMore, setHasMore] = useState(true);
  const [IsLoadingMore, setIsLoadingMore] = useState(false);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/info/health-categories');
        const categoriesList = data?.data || data;
        setCategories(Array.isArray(categoriesList) ? categoriesList : []);
      } catch (e) {
        console.warn('[Health] Could not fetch categories');
      }
    };
    if (isAuthenticated) fetchCategories();
  }, [isAuthenticated]);

  const fetchArticles = async (pageNum: number, categoryId: string | null, append = false) => {
    try {
      if (pageNum === 1) setIsLoading(true);
      else setIsLoadingMore(true);

      const params = new URLSearchParams({ page: String(pageNum), limit: '15' });
      if (categoryId) params.append('categoryId', categoryId);

      const { data } = await api.get(`/info/articles?${params.toString()}`);
      const newArticles = data.data || data;
      const safeArticles = Array.isArray(newArticles) ? newArticles : [];

      setArticles(prev => append ? [...prev, ...safeArticles] : safeArticles);
      setHasMore(data.pagination?.hasMore ?? false);
      setPage(pageNum);
    } catch (e) {
      console.error('fetchArticles error:', e);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchArticles(1, ActiveCategory);
  }, [ActiveCategory]);

  const handleLoadMore = () => {
    if (!IsLoadingMore && HasMore) {
      fetchArticles(Page + 1, ActiveCategory, true);
    }
  };

  const ArticleCardComponent = ({ item }: { item: HealthArticle }) => (
    <Card 
      style={styles.articleCard} 
      onPress={() => setActiveSelectedArticle(item)}
      accessibilityRole="button"
      accessibilityLabel={`Read article: ${item.titleEn}`}
    >
      <View style={styles.articleContent}>
        <View style={styles.articleIcon}>
          {item.imageUrl?.startsWith('icon:') ? (
            <Ionicons name={item.imageUrl.replace('icon:', '') as any} size={32} color={Colors.primary} />
          ) : item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.articleImage} />
          ) : (
            <Ionicons name="heart-outline" size={32} color={Colors.primary} />
          )}
        </View>
        <View style={{ flex: 1, marginLeft: Spacing.md }}>
          <View style={styles.articleHeader}>
            <MultilingualText textEn={item.titleEn} textHi={item.titleHi} textMr={item.titleMr} style={styles.articleTitle} />
            <Ionicons name="chevron-forward" size={18} color={Colors.grey} />
          </View>
          <Text style={styles.articleDesc} numberOfLines={2}>
            {i18n.language === 'hi' ? item.contentHi : i18n.language === 'mr' ? item.contentMr : item.contentEn}
          </Text>
          <View style={styles.articleFooter}>
             <View style={styles.tag}>
               <Text style={styles.tagText}>{item.category?.nameEn || 'Health'}</Text>
             </View>
             <Text style={styles.readTime}>• 2 min read</Text>
          </View>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Health" HindiTitle="स्वास्थ्य" MarathiTitle="आरोग्य" ShowBackButton />

      <FlatList
        data={Articles}
        keyExtractor={(item) => item.id}
        renderItem={ArticleCardComponent}
        ListHeaderComponent={
          <View style={styles.categoriesSection}>
            <View style={styles.sectionHeader}>
              <MultilingualText textEn="Categories" textHi="श्रेणियां" textMr="श्रेणी" style={styles.sectionTitle} />
            </View>
            <View style={styles.categoryGrid}>
              <TouchableOpacity
                style={[styles.categoryItem]}
                onPress={() => setActiveCategory(null)}
                accessibilityRole="button"
                accessibilityLabel="All categories"
              >
                <Card style={[styles.categoryCard, { borderBottomWidth: 4, borderBottomColor: ActiveCategory === null ? Colors.primary : Colors.border }]}>
                  <Ionicons name="apps-outline" size={28} color={Colors.primary} />
                  <MultilingualText textEn="All" textHi="सभी" textMr="सर्व" style={styles.catName} />
                </Card>
              </TouchableOpacity>
              {Categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.categoryItem}
                  onPress={() => setActiveCategory(cat.id === ActiveCategory ? null : cat.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${cat.nameEn} / ${cat.nameHi}`}
                >
                  <Card style={[styles.categoryCard, { borderBottomWidth: 4, borderBottomColor: ActiveCategory === cat.id ? Colors.primary : Colors.border }]}>
                    {cat.imageUrl?.startsWith('icon:') ? (
                      <Ionicons name={cat.imageUrl.replace('icon:', '') as any} size={28} color={Colors.primary} />
                    ) : cat.imageUrl ? (
                      <Image source={{ uri: cat.imageUrl }} style={styles.catImage} />
                    ) : (
                      <Ionicons name="leaf-outline" size={28} color={Colors.primary} />
                    )}
                    <MultilingualText textEn={cat.nameEn} textHi={cat.nameHi} textMr={cat.nameMr} style={styles.catName} />
                  </Card>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.sectionHeader}>
              <MultilingualText textEn="Articles" textHi="लेख" textMr="लेख" style={styles.sectionTitle} />
            </View>
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          IsLoading
            ? <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
            : <View style={styles.emptyState}><Ionicons name="medical-outline" size={60} color={Colors.grey} /><Text style={styles.emptyText}>No articles found</Text></View>
        }
        ListFooterComponent={
          IsLoadingMore ? <ActivityIndicator style={{ padding: 20 }} color={Colors.primary} /> : null
        }
      />

      {/* Article Detail Modal */}
      <Modal
        visible={!!ActiveSelectedArticle}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveSelectedArticle(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <MultilingualText textEn="Health Article" textHi="स्वास्थ्य लेख" textMr="आरोग्य लेख" style={styles.modalTitle} />
              <TouchableOpacity onPress={() => setActiveSelectedArticle(null)} accessibilityRole="button" accessibilityLabel="Close article">
                <Ionicons name="close" size={28} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            {ActiveSelectedArticle && (
              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                <MultilingualText textEn={ActiveSelectedArticle.titleEn} textHi={ActiveSelectedArticle.titleHi} textMr={ActiveSelectedArticle.titleMr} style={styles.detailTitle} showBoth />
                
                <View style={styles.divider} />

                <View style={styles.contentContainer}>
                  {(i18n.language === 'hi' ? ActiveSelectedArticle.contentHi : i18n.language === 'mr' ? ActiveSelectedArticle.contentMr : ActiveSelectedArticle.contentEn)
                    .split(/(\d\.\s)/g)
                    .map((part, index) => (
                      <Text 
                        key={index} 
                        style={[
                          styles.detailText, 
                          /^\d\.\s$/.test(part) && { fontWeight: 'bold', color: Colors.primary, marginBottom: 0 }
                        ]}
                      >
                        {part}
                      </Text>
                    ))
                  }
                </View>
                
                <View style={styles.infoBox}>
                  <Ionicons name="information-circle-outline" size={20} color={Colors.primary} style={{ marginRight: 10 }} />
                  <Text style={styles.infoText}>{AppTranslations('For more official details, visit the website below')}</Text>
                </View>

                {ActiveSelectedArticle.link && (
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => Linking.openURL(ActiveSelectedArticle.link!)}
                  >
                    <Ionicons name="earth-outline" size={22} color="white" style={{ marginRight: 10 }} />
                    <MultilingualText textEn="Official Website" textHi="आधिकारिक वेबसाइट" textMr="अधिकृत संकेतस्थळ" style={styles.actionBtnText} />
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: 'transparent', borderWidth: 1, borderColor: Colors.border, marginTop: 10 }]}
                  onPress={() => setActiveSelectedArticle(null)}
                >
                  <Text style={[styles.actionBtnText, { color: Colors.textSecondary }]}>{AppTranslations('Close')}</Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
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
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.md, justifyContent: 'space-between' },
  categoryItem: { width: '48%', marginBottom: Spacing.md },
  categoryCard: { alignItems: 'center', padding: Spacing.md },
  catName: { fontSize: scaledFont(12), fontWeight: Typography.fontWeightBold, textAlign: 'center', marginTop: 6 },
  articleCard: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md, padding: Spacing.md, borderRadius: 16 },
  articleContent: { flexDirection: 'row', alignItems: 'center' },
  articleIcon: { width: 64, height: 64, borderRadius: 16, backgroundColor: Colors.lightGrey, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  articleImage: { width: '100%', height: '100%' },
  catImage: { width: 40, height: 40, borderRadius: 8, marginBottom: 4 },
  articleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  articleTitle: { fontSize: scaledFont(16), fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  articleDesc: { fontSize: scaledFont(13), color: Colors.textSecondary, lineHeight: 18, marginBottom: 10 },
  articleFooter: { flexDirection: 'row', alignItems: 'center' },
  tag: { backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  tagText: { fontSize: 10, fontWeight: '700', color: '#059669', textTransform: 'uppercase' },
  readTime: { fontSize: 11, color: Colors.grey, marginLeft: 8 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: Colors.textSecondary, fontSize: scaledFont(16), marginTop: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, height: '80%', overflow: 'hidden' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold },
  modalBody: { padding: Spacing.lg },
  detailTitle: { fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold, marginBottom: 10 },
  divider: { height: 3, backgroundColor: Colors.primary, width: 60, marginBottom: 20, borderRadius: 2 },
  contentContainer: { marginBottom: 20 },
  detailText: { fontSize: Typography.fontSizeSM, color: Colors.textPrimary, lineHeight: 26, marginBottom: 10 },
  infoBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F9FF', padding: 15, borderRadius: 12, marginBottom: 20 },
  infoText: { flex: 1, fontSize: 13, color: '#0369A1', lineHeight: 18 },
  actionBtn: { backgroundColor: Colors.primary, paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  actionBtnText: { color: Colors.white, fontSize: Typography.fontSizeBase, fontWeight: Typography.fontWeightBold },
});
