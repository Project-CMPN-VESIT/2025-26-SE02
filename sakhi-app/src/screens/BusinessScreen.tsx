import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ScrollView, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { BilingualText } from '../components/BilingualText';
import { Ionicons } from '@expo/vector-icons';
import { CustomHeader } from '../components/CustomHeader';
import { useNavigation } from '@react-navigation/native';
import { useScaledFont } from '../utils/accessibility';
import { useAuthStore } from '../store/authStore';
import { API_URL } from '../constants/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const BusinessScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();

  const [Products, setProducts] = useState([]);
  const [Stats, setStats] = useState({ totalRevenue: 0, itemsSold: 0 });
  const [IsLoading, setIsLoading] = useState(true);

  // Check if user is seller (case-insensitive for safety with mock data)
  const isSeller = user?.role?.toUpperCase() === 'SELLER';

  const fetchBusinessData = async () => {
    if (!isSeller) {
      setIsLoading(false);
      return;
    }
    
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem('accessToken');
      // Placeholder for real API calls
      // const productsRes = await fetch(`${API_URL}/marketplace/products/me`, { headers: { 'Authorization': `Bearer ${token}` } });
      // const productsData = await productsRes.json();
      // setProducts(productsData);
      
      setProducts([]); // Start with empty list
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinessData();
  }, [isSeller]);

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
        <CustomHeader EnglishTitle="Business" HindiTitle="व्यापार" />
        <ScrollView contentContainerStyle={styles.onboardingContainer}>
          <View style={styles.heroIcon}>
            <Ionicons name="briefcase-outline" size={80} color={Colors.primary} />
          </View>
          <BilingualText
            textEn="Start Your Own Business"
            textHi="अपना खुद का व्यवसाय शुरू करें"
            style={styles.heroTitle}
          />
          <BilingualText
            textEn="Join thousands of women selling their handmade products, tailoring services, and more on Sakhi."
            textHi="सखी पर अपने हस्तनिर्मित उत्पादों, सिलाई सेवाओं और अन्य चीजों को बेचने वाली हजारों महिलाओं से जुड़ें।"
            style={styles.heroSubtitle}
          />
          
          <TouchableOpacity
            style={styles.startBtn}
            onPress={() => navigation.navigate('BecomeSeller')}
          >
            <BilingualText
              textEn="Initialize Business Account"
              textHi="व्यवसाय खाता शुरू करें"
              style={styles.startBtnText}
            />
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  const BusinessStatisticCard = ({ labelEn, labelHi, value, icon, color }: any) => (
    <Card style={styles.statCard}>
      <View style={StyleSheet.flatten([styles.statIcon, { backgroundColor: color + '20' }])}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={StyleSheet.flatten([styles.statValue, { color }])}>{value}</Text>
      <BilingualText
        textEn={labelEn}
        textHi={labelHi}
        style={styles.statLabel}
      />
    </Card>
  );

  const ProductCardRenderer = ({ item }: { item: any }) => (
    <Card style={styles.productCard} noPadding>
      <Image source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }} style={styles.productImage} />
      <View style={styles.productInfo}>
        <BilingualText
          textEn={item.nameEn}
          textHi={item.nameHi}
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
      <CustomHeader EnglishTitle="My Business" HindiTitle="मेरा व्यापार" ShowBackButton />
      <FlatList
        data={Products}
        keyExtractor={(item: any) => item.id}
        renderItem={ProductCardRenderer}
        numColumns={2}
        ListHeaderComponent={
          <View style={styles.dashboardSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Dashboard</Text>
            </View>
            <View style={styles.statsGrid}>
              <BusinessStatisticCard labelEn="Total Revenue" labelHi="कुल राजस्व" value={`₹${Stats.totalRevenue}`} icon="cash-outline" color={Colors.primary} />
              <BusinessStatisticCard labelEn="Items Sold" labelHi="बिकी हुई वस्तुएं" value={Stats.itemsSold} icon="cart-outline" color={Colors.secondary} />
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Products</Text>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => navigation.navigate('AddProduct')}
              >
                <Ionicons name="add" size={20} color={Colors.white} />
                <Text style={styles.addBtnText}>Add New</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyProducts}>
            <Text style={styles.emptyText}>You haven't listed any products yet.</Text>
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
  emptyProducts: { padding: 40, alignItems: 'center' },
  emptyText: { color: Colors.textSecondary, fontSize: scaledFont(14) }
});

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: 60,
    paddingBottom: 25,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTitle: { color: Colors.white, fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold },
  listContent: { paddingBottom: 40 },
  dashboardSection: { paddingTop: Spacing.md },
  sectionHeader: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15
  },
  addBtnText: { color: Colors.white, fontSize: scaledFont(12), fontWeight: Typography.fontWeightBold, marginLeft: 4 },
});
