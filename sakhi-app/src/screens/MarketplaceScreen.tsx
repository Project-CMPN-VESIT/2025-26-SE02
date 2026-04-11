import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { BilingualText } from '../components/BilingualText';
import { CustomHeader } from '../components/CustomHeader';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useScaledFont } from '../utils/accessibility';
import api from '../services/api';

interface Product {
  id: string;
  nameEn: string;
  nameHi: string;
  price: number;
  imageUrl: string | null;
  category: string | null;
  seller: { businessName: string };
}

export const MarketplaceScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const navigation = useNavigation<any>();

  const [Products, setProducts] = useState<Product[]>([]);
  const [IsLoading, setIsLoading] = useState(true);
  const [IsLoadingMore, setIsLoadingMore] = useState(false);
  const [Refreshing, setRefreshing] = useState(false);
  const [Page, setPage] = useState(1);
  const [HasMore, setHasMore] = useState(true);

  const fetchProducts = useCallback(async (pageNum: number, append = false) => {
    try {
      if (pageNum === 1 && !append) setIsLoading(true);
      else setIsLoadingMore(true);

      const { data } = await api.get(`/marketplace/products?page=${pageNum}&limit=20`);
      const newProducts: Product[] = data.data || data;

      setProducts(prev => append ? [...prev, ...newProducts] : newProducts);
      setHasMore(data.pagination?.hasMore ?? false);
      setPage(pageNum);
    } catch (error) {
      console.error('fetchProducts error:', error);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(1);
  }, []);

  const handleLoadMore = () => {
    if (!IsLoadingMore && HasMore) {
      fetchProducts(Page + 1, true);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProducts(1);
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <Card style={styles.productCard} noPadding>
      <Image
        source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }}
        style={styles.productImage}
      />
      <View style={styles.productInfo}>
        <BilingualText textEn={item.nameEn} textHi={item.nameHi} style={styles.productName} numberOfLines={1} />
        <Text style={styles.productPrice}>₹{item.price}</Text>
        <Text style={styles.sellerName}>{item.seller?.businessName || 'Sakhi Seller'}</Text>
      </View>
    </Card>
  );

  if (IsLoading) {
    return (
      <View style={styles.container}>
        <CustomHeader EnglishTitle="Marketplace" HindiTitle="बाजार" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Marketplace" HindiTitle="बाजार" />

      <FlatList
        data={Products}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={Refreshing} onRefresh={handleRefresh} />}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          IsLoadingMore ? <ActivityIndicator style={{ padding: 20 }} color={Colors.primary} /> : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="basket-outline" size={64} color={Colors.grey} />
            <BilingualText
              textEn="No products found yet"
              textHi="अभी तक कोई उत्पाद नहीं मिला"
              style={styles.emptyText}
            />
          </View>
        }
      />
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: Spacing.md },
  columnWrapper: { justifyContent: 'space-between' },
  productCard: { width: '48%', marginBottom: Spacing.md, overflow: 'hidden' },
  productImage: { width: '100%', height: 120 },
  productInfo: { padding: Spacing.sm },
  productName: { fontWeight: Typography.fontWeightBold, fontSize: scaledFont(14) },
  productPrice: { color: Colors.primary, fontWeight: Typography.fontWeightBold, fontSize: scaledFont(16), marginVertical: 4 },
  sellerName: { fontSize: scaledFont(10), color: Colors.textSecondary },
  emptyContainer: { flex: 1, alignItems: 'center', marginTop: 100 },
  emptyText: { textAlign: 'center', marginTop: 16, color: Colors.textSecondary, fontSize: scaledFont(16) },
});
