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

interface Scheme {
  id: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  imageUrl: string | null;
  link: string | null;
  category: string | null;
  createdAt: string;
}

export const SchemesScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();

  const [Schemes, setSchemes] = useState<Scheme[]>([]);
  const [ActiveSelectedScheme, setActiveSelectedScheme] = useState<Scheme | null>(null);
  const [IsLoading, setIsLoading] = useState(true);
  const [IsLoadingMore, setIsLoadingMore] = useState(false);
  const [Page, setPage] = useState(1);
  const [HasMore, setHasMore] = useState(true);

  const fetchSchemes = async (pageNum: number, append = false) => {
    try {
      if (pageNum === 1) setIsLoading(true);
      else setIsLoadingMore(true);

      const { data } = await api.get(`/info/schemes?page=${pageNum}&limit=15`);
      const newSchemes: Scheme[] = data.data || data;

      setSchemes(prev => append ? [...prev, ...newSchemes] : newSchemes);
      setHasMore(data.pagination?.hasMore ?? false);
      setPage(pageNum);
    } catch (e) {
      console.error('fetchSchemes error:', e);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchSchemes(1);
  }, []);

  const handleLoadMore = () => {
    if (!IsLoadingMore && HasMore) {
      fetchSchemes(Page + 1, true);
    }
  };

  const SchemeCardComponent = ({ item }: { item: Scheme }) => (
    <Card style={styles.schemeCard} onPress={() => setActiveSelectedScheme(item)}>
      <View style={styles.schemeHeader}>
        <View style={styles.iconBox}>
          <Ionicons name="document-text-outline" size={28} color={Colors.primary} />
        </View>
        <View style={{ flex: 1, marginLeft: Spacing.md }}>
          <BilingualText textEn={item.titleEn} textHi={item.titleHi} style={styles.schemeName} />
        </View>
      </View>
      
      <Text style={styles.benefitText} numberOfLines={3}>
        {item.descriptionEn}
      </Text>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => setActiveSelectedScheme(item)}
          accessibilityRole="button"
          accessibilityLabel={`Check eligibility for ${item.titleEn}`}
        >
          <Text style={styles.actionBtnText}>{AppTranslations('Check Eligibility')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: Colors.primary }]}
          onPress={() => setActiveSelectedScheme(item)}
          accessibilityRole="button"
          accessibilityLabel={`How to apply for ${item.titleEn}`}
        >
          <Text style={[styles.actionBtnText, { color: Colors.white }]}>{AppTranslations('How To Apply')}</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Govt Schemes" HindiTitle="सरकारी योजनाएं" ShowBackButton />

      <FlatList
        data={Schemes}
        keyExtractor={(item) => item.id}
        renderItem={SchemeCardComponent}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          IsLoading 
            ? <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
            : <View style={styles.emptyState}><Ionicons name="documents-outline" size={60} color={Colors.grey} /><Text style={styles.emptyText}>No schemes found</Text></View>
        }
        ListFooterComponent={
          IsLoadingMore ? <ActivityIndicator style={{ padding: 20 }} color={Colors.primary} /> : null
        }
      />

      {/* Scheme Detail Modal */}
      <Modal
        visible={!!ActiveSelectedScheme}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveSelectedScheme(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{AppTranslations('Scheme Details')}</Text>
              <TouchableOpacity onPress={() => setActiveSelectedScheme(null)} accessibilityRole="button" accessibilityLabel="Close details">
                <Ionicons name="close" size={28} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {ActiveSelectedScheme && (
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.detailHeader}>
                   <Ionicons name="ribbon-outline" size={48} color={Colors.primary} style={{ marginBottom: 10 }} />
                   <BilingualText textEn={ActiveSelectedScheme.titleEn} textHi={ActiveSelectedScheme.titleHi} style={styles.detailName} showBoth />
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailTitle}>{AppTranslations('Description')}</Text>
                  <Text style={styles.detailText}>{ActiveSelectedScheme.descriptionEn}</Text>
                </View>

                {ActiveSelectedScheme.link && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailTitle}>{AppTranslations('Official Link')}</Text>
                    <Text style={[styles.detailText, { color: Colors.primary }]}>{ActiveSelectedScheme.link}</Text>
                  </View>
                )}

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
  listContent: { padding: Spacing.lg },
  schemeCard: { marginBottom: Spacing.md, padding: Spacing.md },
  schemeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  iconBox: { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.lightGrey, alignItems: 'center', justifyContent: 'center' },
  schemeName: { fontWeight: Typography.fontWeightBold, fontSize: scaledFont(Typography.fontSizeBase) },
  benefitText: { fontSize: scaledFont(Typography.fontSizeSM), color: Colors.textSecondary, lineHeight: 20, marginBottom: Spacing.md },
  footer: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: Colors.primary, alignItems: 'center' },
  actionBtnText: { fontSize: scaledFont(12), fontWeight: Typography.fontWeightBold, color: Colors.primary },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, height: '90%', overflow: 'hidden' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: scaledFont(Typography.fontSizeLG), fontWeight: Typography.fontWeightBold },
  modalScroll: { flex: 1 },
  detailHeader: { padding: Spacing.xl, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: '#F9FAFB' },
  detailName: { fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold, textAlign: 'center' },
  detailSection: { padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.lightGrey },
  detailTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.primary, marginBottom: Spacing.sm },
  detailText: { fontSize: Typography.fontSizeSM, color: Colors.textPrimary, lineHeight: 24 },
  emptyState: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: Colors.textSecondary, fontSize: scaledFont(16), marginTop: 16 },
});
