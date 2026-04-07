import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { BilingualText } from '../components/BilingualText';
import { MOCK_PRODUCTS, MOCK_BUSINESS_STATS } from '../data/mockData';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CustomHeader } from '../components/CustomHeader';
import { useNavigation } from '@react-navigation/native';
import { useScaledFont } from '../utils/accessibility';

export const BusinessScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();
  const ScreenNavigation = useNavigation();
  const [AvailableProductsList, setAvailableProductsList] = React.useState(MOCK_PRODUCTS);

  const AddNewProductAction = () => {
    const newProduct = {
      ...MOCK_PRODUCTS[0],
      id: `p${Date.now()}`,
      name_en: 'New Product ' + (AvailableProductsList.length + 1),
      name_hi: 'नया उत्पाद ' + (AvailableProductsList.length + 1),
      is_mine: true,
      price: 100 + Math.floor(Math.random() * 900),
    };
    setAvailableProductsList([newProduct, ...AvailableProductsList]);
  };

  const ModifyProductAction = (id: string) => {
    // Placeholder for edit action
    console.log('Editing product:', id);
  };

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

  const ProductCardRenderer = ({ item }: { item: typeof MOCK_PRODUCTS[0] }) => (
    <Card style={styles.productCard} noPadding>
      <Image source={typeof item.images[0] === 'string' ? { uri: item.images[0] } : item.images[0]} style={styles.productImage} />
      <View style={styles.productInfo}>
        <BilingualText
          textEn={item.name_en}
          textHi={item.name_hi}
          style={styles.productName}
          numberOfLines={1}
        />
        <Text style={styles.productPrice}>₹{item.price}</Text>
        <View style={styles.productFooter}>
          <Text style={styles.productStock}>{item.is_mine ? AppTranslations('My Product') : AppTranslations('available')}</Text>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => ModifyProductAction(item.id)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${item.name_en} / ${item.name_hi} संपादित करें`}
            accessibilityHint="Opens editor for this product / इस उत्पाद के लिए संपादक खोलता है"
          >
            <Ionicons name="create-outline" size={16} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Business" HindiTitle="व्यापार" ShowBackButton />
      <FlatList
        data={AvailableProductsList}
        keyExtractor={(item) => item.id}
        renderItem={ProductCardRenderer}
        numColumns={2}
        ListHeaderComponent={
          <View style={styles.dashboardSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{AppTranslations('businessInsights')}</Text>
            </View>
            <TouchableOpacity
              style={styles.statsGrid}
              onPress={() => (ScreenNavigation as any).navigate('BusinessInsights')}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="View business insights / व्यापार अंतर्दृष्टि देखें"
              accessibilityHint="Opens detailed business analytics / विस्तृत व्यापार विश्लेषण खोलता है"
            >
              <BusinessStatisticCard labelEn="Total Revenue" labelHi="कुल राजस्व" value={`₹${MOCK_BUSINESS_STATS.total_revenue}`} icon="cash-outline" color={Colors.primary} />
              <BusinessStatisticCard labelEn="Items Sold" labelHi="बिकी हुई वस्तुएं" value={MOCK_BUSINESS_STATS.items_sold} icon="cart-outline" color={Colors.secondary} />
            </TouchableOpacity>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{AppTranslations('Your Products')}</Text>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={AddNewProductAction}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Add new product / नया उत्पाद जोड़ें"
                accessibilityHint="Adds a new product to your listing / आपकी सूची में एक नया उत्पाद जोड़ता है"
              >
                <Ionicons name="add" size={20} color={Colors.white} />
                <Text style={styles.addBtnText}>{AppTranslations('Add Product')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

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
