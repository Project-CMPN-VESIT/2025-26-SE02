import { useNetworkStore } from '../store/networkStore';
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ImageSourcePropType, TextStyle, RefreshControl } from 'react-native';
import { useAccessibilityStore } from '../store/accessibilityStore';
import { useScaledFont } from '../utils/accessibility';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { MultilingualText } from '../components/MultilingualText';
import { useAuthStore } from '../store/authStore';
import { MOCK_USER, MOCK_SCHEMES, MOCK_COURSES, MOCK_PRODUCTS } from '../data/mockData';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '../components/CustomHeader';
import { ProgressBar } from '../components/ProgressBar';
import { getUserAnalytics } from '../services/user.service';
import { getSchemes } from '../services/info.service';

export const HomeScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();
  const { user: AppUserIdentity } = useAuthStore();
  const ScreenNavigation = useNavigation<any>();
  const { fontScale: GlobalFontScale } = useAccessibilityStore();
  const { isOnline } = useNetworkStore();

  const [analytics, setAnalytics] = React.useState<any>(null);
  const [loadingAnalytics, setLoadingAnalytics] = React.useState(true);
  const [schemes, setSchemes] = React.useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const schemesRes = await getSchemes();
      const list = schemesRes.data || schemesRes;
      setSchemes(Array.isArray(list) ? list : []);

      if (AppUserIdentity) {
        const analyticsData = await getUserAnalytics();
        setAnalytics(analyticsData);
      }
    } catch (error) {
      console.error('HomeScreen loadData error:', error);
    } finally {
      setLoadingAnalytics(false);
      setIsRefreshing(false);
    }
  }, [AppUserIdentity]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadData();
  };

  // Use mock user if guest or placeholder
  const ActiveUserProfile = AppUserIdentity || MOCK_USER;

  const coursesCompleted = analytics?.coursesCompleted ?? 0;
  const productsListed = analytics?.totalProducts ?? 0;

  const DynamicSectionTitle: TextStyle = {
    fontSize: 20 * GlobalFontScale,
    lineHeight: (20 * 1.5) * GlobalFontScale,
  };

  const DynamicInfoValue: TextStyle = {
    fontSize: 22 * GlobalFontScale,
  };

  interface FeatureCardData {
    id: string;
    EnglishTitle: string;
    HindiTitle: string;
    MarathiTitle: string;
    icon: string;
    color: string;
    DisplayImage: ImageSourcePropType;
    NavigationTarget: string;
  }

  const DashboardFeatures: FeatureCardData[] = [
    { id: 'skills', EnglishTitle: 'Learn Skills', HindiTitle: 'कौशल सीखें', MarathiTitle: 'कौशल्य शिका', icon: 'book-outline', color: '#8B5CF6', DisplayImage: require('../../assets/images/skills.jpg'), NavigationTarget: 'Skills' },
    { id: 'business', EnglishTitle: 'Start Business', HindiTitle: 'व्यवसाय शुरू करें', MarathiTitle: 'व्यवसाय सुरू करा', icon: 'briefcase-outline', color: '#F5A623', DisplayImage: require('../../assets/images/business.jpg'), NavigationTarget: 'Business' },
    { id: 'health', EnglishTitle: 'Health & hygiene', HindiTitle: 'स्वास्थ्य और स्वच्छता', MarathiTitle: 'आरोग्य आणि स्वच्छता', icon: 'heart-outline', color: '#FF6B6B', DisplayImage: require('../../assets/images/health.jpg'), NavigationTarget: 'Health' },
    { id: 'community', EnglishTitle: 'Community', HindiTitle: 'समाज', MarathiTitle: 'समुदाय', icon: 'people-outline', color: '#2DB67D', DisplayImage: require('../../assets/images/community.jpg'), NavigationTarget: 'Community' },
  ];

  const FeatureCardComponent = ({ EnglishTitle, HindiTitle, MarathiTitle, DisplayImage, NavigationTarget }: { EnglishTitle: string, HindiTitle: string, MarathiTitle: string, DisplayImage: ImageSourcePropType, NavigationTarget: string }) => (
    <Card
      onPress={() => ScreenNavigation.navigate(NavigationTarget)}
      style={styles.featureCard}
    >
      <View style={styles.featureContent}>
        <Image
          source={DisplayImage}
          style={styles.featureImage}
          accessible={true}
          accessibilityRole="image"
          accessibilityLabel={`${EnglishTitle} illustration / ${HindiTitle} चित्र`}
        />
        <View style={styles.featureOverlay}>
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.featureGradient}
          />
          <MultilingualText
            textEn={EnglishTitle}
            textHi={HindiTitle}
            textMr={MarathiTitle}
            style={styles.featureTitle}
            secondaryStyle={styles.featureTitleHi}
            showBoth
          />
        </View>
      </View>
    </Card>
  );

  const WelcomeBanner = () => (
    <LinearGradient
      colors={['#FFAD60', '#FF6F61']}
      style={styles.banner}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.bannerTextContent}>
        <Text style={styles.bannerGreeting}>{AppTranslations('welcome')},</Text>
        <Text style={styles.bannerName}>{ActiveUserProfile.profile?.fullName || 'Sakhi'}!</Text>
        <Text style={styles.bannerSub}>{AppTranslations('onboarding1Desc')}</Text>
      </View>
      <Image
        source={ActiveUserProfile.profile?.avatarUrl ? { uri: ActiveUserProfile.profile.avatarUrl } : require('../../assets/images/profile.jpg')}
        style={styles.bannerImage}
        resizeMode="cover"
        accessible={true}
        accessibilityRole="image"
        accessibilityLabel="Welcome banner profile image / स्वागत बैनर प्रोफाइल छवि"
      />
    </LinearGradient>
  );

  return (
    <View style={styles.container}>
      <CustomHeader 
        EnglishTitle="Sakhi" 
        HindiTitle="सखी" 
        MarathiTitle="सखी" 
        ShowBackButton={false} 
        onRefresh={onRefresh}
      />
      {isOnline === false && (
        <View style={{ backgroundColor: '#FFC107', padding: 8, alignItems: 'center' }}>
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 13 }}>
            You are offline — showing cached content / आप ऑफलाइन हैं
          </Text>
        </View>
      )}
      <ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        }
      >
        <WelcomeBanner />

        <View style={styles.content}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, DynamicSectionTitle]}>{AppTranslations('getStarted')}</Text>
          </View>

          <View style={styles.featureGrid}>
            {DashboardFeatures.map((feature) => (
              <FeatureCardComponent
                key={feature.id}
                EnglishTitle={feature.EnglishTitle}
                HindiTitle={feature.HindiTitle}
                MarathiTitle={feature.MarathiTitle}
                DisplayImage={feature.DisplayImage}
                NavigationTarget={feature.NavigationTarget}
              />
            ))}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, DynamicSectionTitle]}>{AppTranslations('yourProgress')}</Text>
          </View>

          <View style={styles.statsRow}>
            <Card style={styles.infographicCard}>
              <View style={styles.infoIconBox}>
                <Ionicons name="school-outline" size={24} color={Colors.primary} />
              </View>
              <Text style={[styles.infoValue, DynamicInfoValue]}>{coursesCompleted}</Text>
              <Text style={styles.infoLabel}>Courses Completed</Text>
              <ProgressBar 
                progress={analytics?.totalCourses > 0 ? analytics.coursesCompleted / analytics.totalCourses : 0} 
                color={Colors.primary} 
                style={styles.miniProgress} 
              />
            </Card>
            <Card style={styles.infographicCard}>
              <View style={styles.infoIconBox}>
                <Ionicons name="cart-outline" size={24} color={Colors.secondary} />
              </View>
              <Text style={[styles.infoValue, DynamicInfoValue]}>{productsListed}</Text>
              <Text style={styles.infoLabel}>{AppTranslations('productsListed')}</Text>
              <ProgressBar 
                progress={Math.min(productsListed / 5, 1)} 
                color={Colors.secondary} 
                style={styles.miniProgress} 
              />
            </Card>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, DynamicSectionTitle]}>{AppTranslations('govtSchemes')}</Text>
            <TouchableOpacity
              onPress={() => ScreenNavigation.navigate('Schemes')}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="View all schemes / सभी योजनाएं देखें"
              accessibilityHint="Opens the full government schemes list / पूरी सरकारी योजनाओं की सूची खोलता है"
            >
              <Text style={styles.viewAll}>{AppTranslations('viewMore')}</Text>
            </TouchableOpacity>
          </View>

          {schemes.slice(0, 2).map((scheme) => (
            <Card key={scheme.id} style={styles.schemeCard} onPress={() => ScreenNavigation.navigate('SchemeDetail', { scheme })}>
              <View style={styles.schemeContent}>
                <View style={StyleSheet.flatten([styles.schemeIcon, { backgroundColor: '#FFAD6020' }])}>
                  <Text style={{ fontSize: 24 }}>📜</Text>
                </View>
                <View style={{ flex: 1, marginLeft: Spacing.md }}>
                  <MultilingualText
                    textEn={scheme.titleEn}
                    textHi={scheme.titleHi}
                    textMr={scheme.titleMr}
                    style={styles.schemeName}
                    numberOfLines={1}
                  />
                  <MultilingualText
                    textEn={scheme.descriptionEn}
                    textHi={scheme.descriptionHi}
                    textMr={scheme.descriptionMr}
                    style={styles.schemeDesc}
                    numberOfLines={2}
                  />
                </View>
              </View>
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
  banner: {
    margin: Spacing.lg,
    borderRadius: 24,
    flexDirection: 'row',
    height: 160,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    backgroundColor: '#FF6F61',
  },
  bannerTextContent: {
    flex: 1,
    padding: Spacing.lg,
    justifyContent: 'center',
    zIndex: 1,
  },
  bannerGreeting: { fontSize: scaledFont(14), color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  bannerName: { fontSize: scaledFont(24), color: Colors.white, fontWeight: '900', marginBottom: 4 },
  bannerSub: { fontSize: scaledFont(11), color: Colors.white, opacity: 0.9, lineHeight: 14 },
  bannerImage: {
    width: 140,
    height: '110%',
    position: 'absolute',
    right: -20,
    bottom: -10,
    borderRadius: 70,
    opacity: 0.9,
  },
  content: { paddingHorizontal: Spacing.lg, paddingBottom: 40 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    marginTop: Spacing.xl,
  },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  featureCard: {
    width: '48%',
    marginBottom: Spacing.md,
    padding: 0,
    overflow: 'hidden',
    height: 150,
    borderRadius: 24,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  featureContent: { width: '100%', height: '100%' },
  featureImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  featureOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureGradient: { ...StyleSheet.absoluteFillObject },
  featureTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.white,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  featureTitleHi: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '600',
  },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  infographicCard: { width: '48%', padding: Spacing.md, alignItems: 'center' },
  infoIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    elevation: 2,
  },
  infoValue: { fontSize: 22, fontWeight: '900', color: Colors.textPrimary },
  infoLabel: { fontSize: 11, color: Colors.textSecondary, marginBottom: 8, textAlign: 'center' },
  miniProgress: { height: 4, width: '100%' },
  viewAll: { fontSize: 12, color: Colors.primary, fontWeight: '700' },
  schemeCard: { marginBottom: Spacing.sm },
  schemeContent: { flexDirection: 'row', alignItems: 'center' },
  schemeIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  schemeName: { fontWeight: Typography.fontWeightBold, fontSize: Typography.fontSizeBase },
  schemeDesc: { fontSize: Typography.fontSizeXS, color: Colors.textSecondary, marginTop: 4 },
});
