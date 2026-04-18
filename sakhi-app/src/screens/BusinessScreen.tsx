import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { MultilingualText } from '../components/MultilingualText';
import { Ionicons } from '@expo/vector-icons';
import { CustomHeader } from '../components/CustomHeader';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useScaledFont } from '../utils/accessibility';
import { useAuthStore } from '../store/authStore';
import { marketplaceService, Product, SellerAnalytics } from '../services/marketplace.service';

export const BusinessScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();

  const [Products, setProducts] = useState<Product[]>([]);
  const [Analytics, setAnalytics] = useState<SellerAnalytics>({ totalProducts: 0, totalOrders: 0, totalRevenue: 0 });
  const [IsLoading, setIsLoading] = useState(true);
  const [Refreshing, setRefreshing] = useState(false);

  // Check if user is seller — case-insensitive
  const isSeller = user?.role?.toUpperCase() === 'SELLER';

  const fetchBusinessData = async () => {
    if (!isSeller) {
      setIsLoading(false);
      return;
    }
    
    try {
      const [productsRes, analyticsRes] = await Promise.all([
        marketplaceService.getMyProducts(),
        marketplaceService.getAnalytics(),
      ]);
      setProducts(productsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('fetchBusinessData error:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Re-fetch data when screen is focused
  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      fetchBusinessData();
    }, [isSeller])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchBusinessData();
  };

  if (IsLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!isSeller) {
    return (
      <View style={styles.container}>
        <CustomHeader EnglishTitle="Business" HindiTitle="व्यापार" MarathiTitle="व्यवसाय" />
        <View style={styles.onboardingContainer}>
          <View style={styles.heroIcon}>
            <Ionicons name="briefcase-outline" size={80} color={Colors.primary} />
          </View>
          <MultilingualText
            textEn="Start Your Own Business"
            textHi="अपना खुद का व्यवसाय शुरू करें"
            textMr="तुमचा स्वतःचा व्यवसाय सुरू करा"
            style={styles.heroTitle}
          />
          <MultilingualText
            textEn="Join thousands of women selling their handmade products, tailoring services, and more on Sakhi."
            textHi="सखी पर अपने हस्तनिर्मित उत्पादों, सिलाई सेवाओं और अन्य चीजों को बेचने वाली हजारों महिलाओं से जुड़ें।"
            textMr="सखीवर त्यांची हाताने बनवलेली उत्पादने, टेलरिंग सेवा आणि बरेच काही विक्री करणाऱ्या हजारो महिलांमध्ये सामील व्हा."
            style={styles.heroSubtitle}
          />
          
          <TouchableOpacity
            style={styles.startBtn}
            onPress={() => navigation.navigate('BecomeSeller')}
          >
            <MultilingualText
              textEn="Start a Business"
              textHi="व्यवसाय शुरू करें"
              textMr="व्यवसाय सुरू करा"
              style={styles.startBtnText}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const BusinessStatisticCard = ({ labelEn, labelHi, labelMr, value, icon, color }: any) => (
    <Card style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <MultilingualText
        textEn={labelEn}
        textHi={labelHi}
        textMr={labelMr || labelEn}
        style={styles.statLabel}
      />
    </Card>
  );

  const ProductCardRenderer = ({ item }: { item: Product }) => (
    <Card style={styles.productCard} noPadding>
      <Image source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }} style={styles.productImage} />
      <View style={styles.productInfo}>
        <MultilingualText
          textEn={item.nameEn}
          textHi={item.nameHi}
          textMr={item.nameMr}
          style={styles.productName}
          numberOfLines={1}
        />
        <Text style={styles.productPrice}>₹{item.price}</Text>
        <View style={styles.productFooter}>
          <Text style={styles.productStock}>{item.stock} in stock</Text>
          <TouchableOpacity style={styles.editBtn}>
            <Ionicons name="create-outline" size={16} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="My Business" HindiTitle="मेरा व्यापार" MarathiTitle="माझा व्यवसाय" ShowBackButton />
      <FlatList
        data={Products}
        keyExtractor={(item) => item.id}
        renderItem={ProductCardRenderer}
        numColumns={2}
        refreshControl={<RefreshControl refreshing={Refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <View style={styles.dashboardSection}>
            <View style={styles.sectionHeader}>
              <MultilingualText textEn="Dashboard" textHi="डैशबोर्ड" textMr="डॅशबोर्ड" style={styles.sectionTitle} />
            </View>
            <View style={styles.statsGrid}>
              <BusinessStatisticCard labelEn="Total Revenue" labelHi="कुल राजस्व" labelMr="एकूण महसूल" value={`₹${Analytics.totalRevenue}`} icon="cash-outline" color={Colors.primary} />
              <BusinessStatisticCard labelEn="Total Orders" labelHi="कुल ऑर्डर" labelMr="एकूण ऑर्डर" value={Analytics.totalOrders} icon="cart-outline" color={Colors.secondary} />
            </View>

            <View style={styles.sectionHeader}>
              <MultilingualText textEn="Your Products" textHi="आपके उत्पाद" textMr="तुमची उत्पादने" style={styles.sectionTitle} />
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => navigation.navigate('AddProduct')}
              >
                <Ionicons name="add" size={20} color={Colors.white} />
                <MultilingualText textEn="Add New" textHi="नया जोड़ें" textMr="नवीन जोडा" style={styles.addBtnText} />
              </TouchableOpacity>
            </View>
          </View>
        }
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyProducts}>
             <Ionicons name="cube-outline" size={48} color={Colors.grey} />
             <MultilingualText 
               textEn="You haven't listed any products yet." 
               textHi="आपने अभी तक कोई उत्पाद सूचीबद्ध नहीं किया है।" 
               textMr="तुम्ही अद्याप कोणतेही उत्पादन सूचीबद्ध केलेले नाही."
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
  onboardingContainer: { padding: 24, alignItems: 'center', flexGrow: 1, justifyContent: 'center' },
  heroIcon: { backgroundColor: Colors.primary + '15', padding: 30, borderRadius: 50, marginBottom: 24 },
  heroTitle: { fontSize: scaledFont(24), fontWeight: 'bold', color: Colors.textPrimary, textAlign: 'center' },
  heroSubtitle: { fontSize: scaledFont(16), color: Colors.textSecondary, textAlign: 'center', marginTop: 16, lineHeight: 24 },
  startBtn: { backgroundColor: Colors.secondary, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 30, marginTop: 40, elevation: 3 },
  startBtnText: { color: Colors.white, fontSize: scaledFont(18), fontWeight: 'bold' },
  
  listContent: { paddingBottom: 40 },
  dashboardSection: { paddingTop: Spacing.md },
  sectionHeader: { paddingHorizontal: Spacing.lg, marginTop: Spacing.lg, marginBottom: Spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: scaledFont(Typography.fontSizeLG), fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  statsGrid: { flexDirection: 'row', paddingHorizontal: Spacing.md, justifyContent: 'space-between' },
  statCard: { width: '47%', alignItems: 'center', padding: Spacing.md },
  statIcon: { padding: 8, borderRadius: 10, marginBottom: 8 },
  statValue: { fontSize: scaledFont(Typography.fontSizeLG), fontWeight: Typography.fontWeightBold },
  statLabel: { fontSize: scaledFont(10), color: Colors.textSecondary, textAlign: 'center' },
  columnWrapper: { justifyContent: 'space-between', paddingHorizontal: Spacing.lg },
  productCard: { width: '48%', marginBottom: Spacing.md, overflow: 'hidden' },
  productImage: { width: '100%', height: 120 },
  productInfo: { padding: Spacing.sm },
  productName: { fontWeight: Typography.fontWeightBold, fontSize: scaledFont(13) },
  productPrice: { color: Colors.primary, fontWeight: Typography.fontWeightBold, fontSize: scaledFont(15), marginVertical: 4 },
  productFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productStock: { fontSize: scaledFont(10), color: Colors.textSecondary },
  editBtn: { backgroundColor: Colors.primary, padding: 4, borderRadius: 6 },
  addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.secondary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 },
  addBtnText: { color: Colors.white, fontSize: scaledFont(12), fontWeight: Typography.fontWeightBold, marginLeft: 4 },
  emptyProducts: { padding: 40, alignItems: 'center', opacity: 0.5 },
  emptyText: { color: Colors.textSecondary, fontSize: scaledFont(14), marginTop: 12 }
});
