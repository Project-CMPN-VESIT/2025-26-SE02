import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  TouchableOpacity, 
  Animated, 
  Pressable 
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { useUIStore } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';
import { useAccessibilityStore } from '../store/accessibilityStore';
import { Avatar } from '../components/Avatar';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const DRAWER_WIDTH = width * 0.75;

export const CustomDrawer = () => {
  const { isDrawerOpen, closeDrawer } = useUIStore();
  const { logout, user } = useAuthStore();
  const { fontScale, toggleMagnifier } = useAccessibilityStore();
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  
  const slideAnim = React.useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    if (isDrawerOpen) {
      setIsVisible(true);
    }
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: isDrawerOpen ? 0 : -DRAWER_WIDTH,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: isDrawerOpen ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (!isDrawerOpen) {
        setIsVisible(false);
      }
    });
  }, [isDrawerOpen]);

  if (!isVisible && !isDrawerOpen) {
    return null;
  }

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'hi' ? 'en' : 'hi';
    i18n.changeLanguage(nextLang);
  };

  const navItems = [
    { label: t('home'), icon: 'home-outline', screen: 'Home' },
    { label: t('marketplace') || 'Marketplace', icon: 'cart-outline', screen: 'Marketplace' },
    { label: t('schemes'), icon: 'document-text-outline', screen: 'Schemes' },
    { label: t('community'), icon: 'people-outline', screen: 'Community' },
    { label: t('profile'), icon: 'person-outline', screen: 'Profile' },
  ];

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 9999, flex: 1 }]} pointerEvents={isDrawerOpen ? 'auto' : 'none'}>
      <Pressable style={styles.overlay} onPress={closeDrawer}>
        <Animated.View style={[styles.overlayBg, { opacity: opacityAnim }]} />
      </Pressable>

      <Animated.View style={[styles.drawer, { transform: [{ translateX: slideAnim }] }]}>
        <View style={styles.header}>
          <Avatar size={60} />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.profile?.fullName || 'Guest User'}</Text>
            <Text style={styles.userRole}>{t('welcome')}</Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>{t('navigation' as any) || 'Navigation'}</Text>
          {navItems.map((item, idx) => (
            <TouchableOpacity 
              key={idx} 
              style={styles.navItem}
              onPress={() => {
                if (['Home', 'Community', 'Profile', 'Marketplace'].includes(item.screen)) {
                  navigation.navigate('Main', { screen: item.screen });
                } else {
                  navigation.navigate(item.screen);
                }
                closeDrawer();
              }}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              accessibilityHint={`Navigate to ${item.screen} / ${item.screen} पर जाएं`}
            >
              <Ionicons name={item.icon as any} size={22} color={Colors.primary} />
              <Text style={styles.navLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}

          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>{t('settings')}</Text>
          
          <TouchableOpacity
            style={styles.navItem}
            onPress={toggleLanguage}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`Change language. Current: ${i18n.language === 'en' ? 'English' : 'हिंदी'} / भाषा बदलें`}
            accessibilityHint="Toggles between English and Hindi / अंग्रेज़ी और हिंदी के बीच स्विच करता है"
          >
            <Ionicons name="language-outline" size={22} color={Colors.secondary} />
            <View style={styles.langRow}>
              <Text style={styles.navLabel}>{t('language')}</Text>
              <Text style={styles.currentLang}>{i18n.language === 'en' ? 'English' : 'हिंदी'}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navItem}
            onPress={toggleMagnifier}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`Text magnification: ${fontScale.toFixed(1)}x / पाठ विवर्धन`}
            accessibilityHint="Cycles through font size options / फ़ॉन्ट आकार विकल्पों के माध्यम से चक्र लगाता है"
          >
            <Ionicons name={fontScale > 1 ? "search" : "search-outline"} size={22} color={fontScale > 1 ? Colors.primary : Colors.grey} />
            <View style={styles.langRow}>
              <Text style={styles.navLabel}>{t('magnifyText' as any) || 'Magnify Text'}</Text>
              <Text style={styles.currentLang}>{fontScale.toFixed(1)}x</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.navItem, styles.logoutItem]} 
            onPress={() => {
              logout();
              closeDrawer();
            }}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Logout / लॉगआउट"
            accessibilityHint="Signs you out of your Sakhi account / आपके सखी खाते से साइन आउट करता है"
          >
            <Ionicons name="log-out-outline" size={22} color={Colors.accent} />
            <Text style={[styles.navLabel, { color: Colors.accent }]}>{t('logout')}</Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.footerText}>Sakhi App v1.0.0</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject },
  overlayBg: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  drawer: {
    width: DRAWER_WIDTH,
    height: '100%',
    backgroundColor: Colors.white,
    paddingTop: 60,
    paddingHorizontal: Spacing.lg,
    position: 'absolute',
    left: 0,
    top: 0,
    shadowColor: '#000',
    shadowOffset: { width: 5, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  userInfo: { marginLeft: Spacing.md },
  userName: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  userRole: { fontSize: Typography.fontSizeXS, color: Colors.textSecondary },
  content: { flex: 1 },
  sectionTitle: { 
    fontSize: 12, 
    fontWeight: '700', 
    color: Colors.grey, 
    textTransform: 'uppercase', 
    marginBottom: Spacing.sm,
    letterSpacing: 1,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRadius: 12,
  },
  navLabel: {
    fontSize: Typography.fontSizeBase,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginLeft: Spacing.md,
  },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.lg },
  langRow: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  currentLang: { fontSize: 12, color: Colors.primary, fontWeight: '700' },
  logoutItem: { marginTop: 'auto', marginBottom: 20 },
  footerText: { textAlign: 'center', fontSize: 10, color: Colors.grey, marginBottom: 20 },
});
