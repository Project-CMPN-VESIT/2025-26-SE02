import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { CustomHeader } from '../components/CustomHeader';
import { Card } from '../components/Card';
import { LineChart } from 'react-native-chart-kit';
import { MultilingualText } from '../components/MultilingualText';
import { Ionicons } from '@expo/vector-icons';
import { useScaledFont } from '../utils/accessibility';
import api from '../services/api';

const { width } = Dimensions.get('window');

type Range = '7days' | '30days' | 'alltime';

interface Analytics {
  totalOrders: number;
  totalRevenue: number;
  coursesCompleted: number;
  totalProducts: number;
}

export const BusinessInsightsScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();

  const [Range, setRange] = useState<Range>('30days');
  const [Analytics, setAnalytics] = useState<Analytics | null>(null);
  const [IsLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        const { data } = await api.get(`/users/analytics?range=${Range}`);
        setAnalytics(data);
      } catch (error) {
        console.error('fetchAnalytics error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, [Range]);

  const ranges: { key: Range; label: string }[] = [
    { key: '7days', label: '7 Days' },
    { key: '30days', label: '30 Days' },
    { key: 'alltime', label: 'All Time' },
  ];

  const InsightStatCardComponent = ({ label, value, icon, color }: any) => (
    <Card style={[styles.statCard, { borderLeftWidth: 4, borderLeftColor: color }]}>
      <View style={styles.statIconBox}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <View>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Business Insights" HindiTitle="व्यापार अंतर्दृष्टि" ShowBackButton />

      {/* Range Selector */}
      <View style={styles.rangeSelector}>
        {ranges.map((r) => (
          <TouchableOpacity
            key={r.key}
            style={[styles.rangeBtn, Range === r.key && styles.activeRangeBtn]}
            onPress={() => setRange(r.key)}
            accessibilityRole="button"
            accessibilityLabel={`Show ${r.label} data`}
          >
            <Text style={[styles.rangeBtnText, Range === r.key && styles.activeRangeBtnText]}>
              {r.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {IsLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : Analytics ? (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <MultilingualText textEn="Overview" textHi="अवलोकन" style={styles.sectionTitle} />

            <View style={styles.statsGrid}>
              <InsightStatCardComponent
                label="Total Revenue"
                value={`₹${Analytics.totalRevenue.toLocaleString()}`}
                icon="cash-outline"
                color={Colors.primary}
              />
              <InsightStatCardComponent
                label="Total Orders"
                value={Analytics.totalOrders}
                icon="cart-outline"
                color={Colors.secondary}
              />
            </View>

            <View style={[styles.statsGrid, { marginTop: Spacing.sm }]}>
              <InsightStatCardComponent
                label="Courses Done"
                value={Analytics.coursesCompleted}
                icon="school-outline"
                color="#8B5CF6"
              />
              <InsightStatCardComponent
                label="Products Listed"
                value={Analytics.totalProducts}
                icon="bag-outline"
                color="#EF4444"
              />
            </View>

            <Card style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Total Orders</Text>
                <Text style={styles.summaryValue}>{Analytics.totalOrders}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Avg. Order</Text>
                <Text style={styles.summaryValue}>
                  ₹{Analytics.totalOrders > 0
                    ? Math.round(Analytics.totalRevenue / Analytics.totalOrders)
                    : 0}
                </Text>
              </View>
            </Card>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      ) : (
        <View style={styles.center}>
          <Ionicons name="analytics-outline" size={64} color={Colors.grey} />
          <Text style={styles.emptyText}>No data available yet</Text>
        </View>
      )}
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: Colors.textSecondary, fontSize: scaledFont(16), marginTop: 16 },
  rangeSelector: { flexDirection: 'row', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, gap: 8 },
  rangeBtn: { flex: 1, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F0F0F0', alignItems: 'center' },
  activeRangeBtn: { backgroundColor: Colors.primary },
  rangeBtnText: { fontSize: scaledFont(13), color: Colors.textSecondary, fontWeight: '600' },
  activeRangeBtnText: { color: Colors.white },
  content: { padding: Spacing.lg },
  sectionTitle: { fontSize: scaledFont(18), fontWeight: '800', color: Colors.textPrimary, marginBottom: Spacing.md },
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
});
