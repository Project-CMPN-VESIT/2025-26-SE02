import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { CustomHeader } from '../components/CustomHeader';
import { Card } from '../components/Card';
import { INSIGHTS_DATA } from '../data/mockData';
import { LineChart } from 'react-native-chart-kit';
import { BilingualText } from '../components/BilingualText';
import { Ionicons } from '@expo/vector-icons';
import { useScaledFont } from '../utils/accessibility';

const { width } = Dimensions.get('window');

export const BusinessInsightsScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();

  const InsightStatCardComponent = ({ label, value, icon, color }: any) => (
    <Card style={[styles.statCard, { borderLeftWidth: 4, borderLeftColor: color }]}>
      <View style={styles.statIconBox}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <View>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>₹{value.toLocaleString()}</Text>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Business Insights" HindiTitle="व्यापार अंतर्दृष्टि" ShowBackButton />
      
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>{AppTranslations('salesOverview' as any) || 'Sales Overview'}</Text>
          
          <LineChart
            data={{
              labels: INSIGHTS_DATA.labels,
              datasets: [{ data: INSIGHTS_DATA.monthlySales }]
            }}
            width={width - Spacing.xl * 2}
            height={220}
            chartConfig={{
              backgroundColor: Colors.white,
              backgroundGradientFrom: Colors.white,
              backgroundGradientTo: Colors.white,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(245, 166, 35, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(102, 117, 128, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: { r: "6", strokeWidth: "2", stroke: Colors.primary }
            }}
            bezier
            style={styles.chart}
          />

          <View style={styles.statsGrid}>
            <InsightStatCardComponent 
              label={AppTranslations('thisMonth' as any) || 'This Month'} 
              value={INSIGHTS_DATA.stats.thisMonth} 
              icon="calendar" 
              color={Colors.primary} 
            />
            <InsightStatCardComponent 
              label={AppTranslations('thisYear' as any) || 'This Year'} 
              value={INSIGHTS_DATA.stats.thisYear} 
              icon="trending-up" 
              color={Colors.secondary} 
            />
          </View>

          <Card style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{AppTranslations('totalOrders' as any) || 'Total Orders'}</Text>
              <Text style={styles.summaryValue}>{INSIGHTS_DATA.totalOrders}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{AppTranslations('averageOrder' as any) || 'Avg. Order'}</Text>
              <Text style={styles.summaryValue}>₹{Math.round(INSIGHTS_DATA.totalRevenue / INSIGHTS_DATA.totalOrders)}</Text>
            </View>
          </Card>

          <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>{AppTranslations('topProducts' as any) || 'Highest Selling Products'}</Text>
          
          {INSIGHTS_DATA.topProducts.map((product) => (
            <Card key={product.id} style={styles.productRow}>
              <View style={styles.productInfo}>
                <BilingualText 
                  textEn={product.name_en} 
                  textHi={product.name_hi} 
                  style={styles.productName}
                />
                <Text style={styles.productSales}>{product.sales} {AppTranslations('unitsSold' as any) || 'Units Sold'}</Text>
              </View>
              <Text style={styles.productRevenue}>₹{product.revenue.toLocaleString()}</Text>
            </Card>
          ))}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg },
  sectionTitle: { fontSize: scaledFont(18), fontWeight: '800', color: Colors.textPrimary, marginBottom: Spacing.md },
  chart: { marginVertical: 8, borderRadius: 16, elevation: 2, backgroundColor: Colors.white, paddingRight: 40 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.md },
  statCard: { width: '48%', padding: Spacing.md, flexDirection: 'row', alignItems: 'center' },
  statIconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.05)', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  statLabel: { fontSize: scaledFont(10), color: Colors.textSecondary, marginBottom: 2 },
  statValue: { fontSize: scaledFont(16), fontWeight: '800', color: Colors.textPrimary },
  summaryCard: { marginTop: Spacing.md, flexDirection: 'row', padding: Spacing.lg },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryLabel: { fontSize: scaledFont(12), color: Colors.textSecondary, marginBottom: 4 },
  summaryValue: { fontSize: scaledFont(20), fontWeight: '900', color: Colors.primary },
  summaryDivider: { width: 1, height: '100%', backgroundColor: Colors.border },
  productRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md, marginBottom: Spacing.sm },
  productInfo: { flex: 1 },
  productName: { fontWeight: '700', fontSize: scaledFont(14) },
  productSales: { fontSize: scaledFont(11), color: Colors.textSecondary, marginTop: 2 },
  productRevenue: { fontSize: scaledFont(14), fontWeight: '800', color: Colors.secondary },
});
