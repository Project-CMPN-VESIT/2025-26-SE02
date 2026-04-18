import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { MultilingualText } from '../components/MultilingualText';
import { CustomHeader } from '../components/CustomHeader';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useScaledFont } from '../utils/accessibility';
import { ProductDetailsModal } from '../components/ProductDetailsModal';
import { useAuthStore } from '../store/authStore';
import { marketplaceService, Product } from '../services/marketplace.service';

export const MarketplaceScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const navigation = useNavigation<any>();

  const [Products, setProducts] = useState<Product[]>([]);
  const [SelectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [IsModalVisible, setIsModalVisible] = useState(false);
  const [IsLoading, setIsLoading] = useState(true);
  const [IsLoadingMore, setIsLoadingMore] = useState(false);
  const [Refreshing, setRefreshing] = useState(false);
  const [Page, setPage] = useState(1);
  const [HasMore, setHasMore] = useState(true);
  const { user, isAuthenticated } = useAuthStore();

  const fetchProducts = async (pageNum: number, append = false) => {
    try {
      if (pageNum === 1) setIsLoading(true);
      else setIsLoadingMore(true);

      const { data } = await marketplaceService.getProducts(pageNum, 10);
      const newItems = data.data || data;
      const safeItems = Array.isArray(newItems) ? newItems : [];

      setProducts(prev => append ? [...prev, ...safeItems] : safeItems);
      setHasMore(data.pagination?.hasMore ?? false);
      setPage(pageNum);
    } catch (e) {
      console.error('fetchProducts error:', e);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
      setRefreshing(false);
    }
  };

  const onProductPress = (product: Product) => {
    setSelectedProduct(product);
    setIsModalVisible(true);
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchProducts(1);
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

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
    <Card 
      style={styles.productCard} 
      onPress={() => onProductPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`View product: ${item.nameEn}, Price: ${item.price} rupees`}
    >
      <Image
        source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }}
        style={styles.productImage}
      />
      <View style={styles.productInfo}>
        <MultilingualText textEn={item.nameEn} textHi={item.nameHi} textMr={item.nameMr} style={styles.productName} numberOfLines={1} />
        <Text style={styles.productPrice}>₹{item.price}</Text>
        <Text style={styles.sellerName}>{item.seller?.businessName || 'Sakhi Seller'}</Text>
      </View>
    </Card>
  );

  if (IsLoading) {
    return (
      <View style={styles.container}>
        <CustomHeader EnglishTitle="Marketplace" HindiTitle="बाजार" MarathiTitle="मार्केटप्लेस" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader 
        EnglishTitle="Marketplace" 
        HindiTitle="बाजार" 
        MarathiTitle="मार्केटप्लेस" 
        onRefresh={handleRefresh}
      />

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
            <MultilingualText
              textEn="No products found yet"
              textHi="अभी तक कोई उत्पाद नहीं मिला"
              textMr="अद्याप कोणतीही उत्पादने सापडली नाहीत"
              style={styles.emptyText}
            />
          </View>
        }
      />

      <ProductDetailsModal 
        visible={IsModalVisible}
        product={SelectedProduct}
        onClose={() => setIsModalVisible(false)}
        onSuccess={() => fetchProducts(1)}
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
