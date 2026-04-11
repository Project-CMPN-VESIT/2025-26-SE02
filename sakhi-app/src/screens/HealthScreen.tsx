import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, Modal, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { BilingualText } from '../components/BilingualText';
import { Ionicons } from '@expo/vector-icons';
import { CustomHeader } from '../components/CustomHeader';
import { useScaledFont } from '../utils/accessibility';
import api from '../services/api';

interface HealthCategory {
  id: string;
  nameEn: string;
  nameHi: string;
  imageUrl: string | null;
}

interface HealthArticle {
  id: string;
  titleEn: string;
  titleHi: string;
  contentEn: string;
  contentHi: string;
  imageUrl: string | null;
  category: HealthCategory;
}

export const HealthScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();

  const [Categories, setCategories] = useState<HealthCategory[]>([]);
  const [Articles, setArticles] = useState<HealthArticle[]>([]);
  const [ActiveCategory, setActiveCategory] = useState<string | null>(null);
  const [ActiveSelectedArticle, setActiveSelectedArticle] = useState<HealthArticle | null>(null);
  const [IsLoading, setIsLoading] = useState(true);
  const [Page, setPage] = useState(1);
  const [HasMore, setHasMore] = useState(true);
  const [IsLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/info/health-categories');
        setCategories(data);
      } catch (e) {
        console.error('fetchCategories error:', e);
      }
    };
    fetchCategories();
  }, []);

  const fetchArticles = async (pageNum: number, categoryId: string | null, append = false) => {
    try {
      if (pageNum === 1) setIsLoading(true);
      else setIsLoadingMore(true);

      const params = new URLSearchParams({ page: String(pageNum), limit: '15' });
      if (categoryId) params.append('categoryId', categoryId);

      const { data } = await api.get(`/info/articles?${params.toString()}`);
      const newArticles: HealthArticle[] = data.data || data;

      setArticles(prev => append ? [...prev, ...newArticles] : newArticles);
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
      accessibilityHint="Opens the full article details"
    >
      <View style={styles.articleContent}>
        <View style={styles.articleIcon}>
          <Ionicons name="medical-outline" size={28} color={Colors.primary} />
        </View>
        <View style={{ flex: 1, marginLeft: Spacing.md }}>
          <BilingualText textEn={item.titleEn} textHi={item.titleHi} style={styles.articleTitle} />
          <Text style={styles.articleDesc} numberOfLines={2}>{item.contentEn}</Text>
          <View style={styles.articleFooter}>
            <TouchableOpacity
              style={styles.readBtn}
              onPress={() => setActiveSelectedArticle(item)}
              accessibilityRole="button"
              accessibilityLabel={`Read ${item.titleEn}`}
            >
              <Text style={styles.readBtnText}>{AppTranslations('Read More')}</Text>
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
        data={Articles}
        keyExtractor={(item) => item.id}
        renderItem={ArticleCardComponent}
        ListHeaderComponent={
          <View style={styles.categoriesSection}>
            <View style={styles.sectionHeader}>
              <BilingualText textEn="Categories" textHi="श्रेणियां" style={styles.sectionTitle} />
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
                  <BilingualText textEn="All" textHi="सभी" style={styles.catName} />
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
                    <Ionicons name="leaf-outline" size={28} color={Colors.primary} />
                    <BilingualText textEn={cat.nameEn} textHi={cat.nameHi} style={styles.catName} />
                  </Card>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.sectionHeader}>
              <BilingualText textEn="Articles" textHi="लेख" style={styles.sectionTitle} />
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
              <BilingualText textEn="Health Article" textHi="स्वास्थ्य लेख" style={styles.modalTitle} />
              <TouchableOpacity onPress={() => setActiveSelectedArticle(null)} accessibilityRole="button" accessibilityLabel="Close article">
                <Ionicons name="close" size={28} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            {ActiveSelectedArticle && (
              <ScrollView style={styles.modalBody}>
                <BilingualText textEn={ActiveSelectedArticle.titleEn} textHi={ActiveSelectedArticle.titleHi} style={styles.detailTitle} showBoth />
                <Text style={styles.detailText}>{ActiveSelectedArticle.contentEn}</Text>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => setActiveSelectedArticle(null)}
                  accessibilityRole="button"
                  accessibilityLabel="Done reading"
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
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.md, justifyContent: 'space-between' },
  categoryItem: { width: '48%', marginBottom: Spacing.md },
  categoryCard: { alignItems: 'center', padding: Spacing.md },
  catName: { fontSize: scaledFont(12), fontWeight: Typography.fontWeightBold, textAlign: 'center', marginTop: 6 },
  articleCard: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md },
  articleContent: { flexDirection: 'row' },
  articleIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.lightGrey, alignItems: 'center', justifyContent: 'center' },
  articleTitle: { fontSize: scaledFont(Typography.fontSizeBase), fontWeight: Typography.fontWeightBold, marginBottom: 6 },
  articleDesc: { fontSize: scaledFont(Typography.fontSizeXS), color: Colors.textSecondary, lineHeight: 18 },
  articleFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  readBtn: { backgroundColor: Colors.secondary, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
  readBtnText: { color: Colors.white, fontSize: scaledFont(12), fontWeight: Typography.fontWeightBold },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: Colors.textSecondary, fontSize: scaledFont(16), marginTop: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, height: '80%', overflow: 'hidden' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold },
  modalBody: { padding: Spacing.lg },
  detailTitle: { fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold, marginBottom: 15 },
  detailText: { fontSize: Typography.fontSizeSM, color: Colors.textPrimary, lineHeight: 24, marginBottom: 20 },
  actionBtn: { backgroundColor: Colors.primary, paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginVertical: 30 },
  actionBtnText: { color: Colors.white, fontSize: Typography.fontSizeBase, fontWeight: Typography.fontWeightBold },
});
