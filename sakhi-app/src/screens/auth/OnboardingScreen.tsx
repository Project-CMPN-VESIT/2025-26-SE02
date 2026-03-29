import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Dimensions, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../../constants/colors';
import { Spacing, Typography } from '../../constants/typography';
import { Button } from '../../components/Button';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    titleKey: 'Onboarding 1 Title',
    descKey: 'Onboarding 1 Desc',
    image: require('../../../assets/images/ob_empower.png'),
    gradient: ['#FF6F61', '#FEAC5E'], 
  },
  {
    id: '2',
    titleKey: 'Onboarding 2 Title',
    descKey: 'Onboarding 2 Desc',
    image: require('../../../assets/images/ob_learning.png'),
    gradient: ['#4ECDC4', '#556270'],
  },
  {
    id: '3',
    titleKey: 'Community',
    descKey: 'Onboarding 2 Desc',
    image: require('../../../assets/images/ob_community.png'),
    gradient: ['#6A11CB', '#2575FC'],
  },
];

export const OnboardingScreen = () => {
  const [ActiveSlideIndex, setActiveSlideIndex] = useState(0);
  const { t: AppTranslations, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  const ActiveLanguageCode = i18n.language;

  const SwitchLanguageAction = () => {
    const nextLang = ActiveLanguageCode === 'hi' ? 'en' : 'hi';
    i18n.changeLanguage(nextLang);
  };

  const ProceedToNextSlideAction = () => {
    if (ActiveSlideIndex < slides.length - 1) {
      setActiveSlideIndex(ActiveSlideIndex + 1);
    } else {
      navigation.navigate('Auth');
    }
  };

  const SkipOnboardingAction = () => {
    navigation.navigate('Auth');
  };

  const slide = slides[ActiveSlideIndex];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      {/* Background Image with Gradient Overlay */}
      <View style={styles.imageWrapper}>
        <Image 
          source={typeof slide.image === 'string' ? { uri: slide.image } : slide.image} 
          style={styles.backgroundImage} 
          resizeMode="cover"
        />
        <LinearGradient 
          colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.8)']} 
          style={styles.overlayGradient} 
        />
      </View>
      
      <SafeAreaView style={styles.safeArea}>
        {/* Top Header Buttons */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.langToggle} onPress={SwitchLanguageAction}>
            <Text style={styles.langToggleText}>
              {ActiveLanguageCode === 'hi' ? 'English' : 'हिंदी'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.skipButton} onPress={SkipOnboardingAction}>
            <Text style={styles.skipText}>{AppTranslations('Skip') || 'Skip'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.spacer} />

        {/* Text Content Area */}
        <View style={styles.textContainer}>
          <View style={styles.glassCard}>
            <Text style={styles.title}>
              {AppTranslations(slide.titleKey as any)}
            </Text>
            <Text style={styles.description}>
              {AppTranslations(slide.descKey as any)}
            </Text>
          </View>
        </View>

        {/* Footer Area */}
        <View style={styles.footer}>
          <View style={styles.footerTop}>
             <View style={styles.pagination}>
               {slides.map((_, index) => (
                 <View 
                   key={index} 
                   style={[
                     styles.dot, 
                     index === ActiveSlideIndex ? styles.activeDot : styles.inactiveDot
                   ]} 
                 />
               ))}
             </View>
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={ProceedToNextSlideAction}>
             <LinearGradient 
               colors={['#FF6F61', '#FEAC5E']} 
               start={{x:0, y:0}} 
               end={{x:1, y:1}} 
               style={styles.gradientBtn}
             >
                <Text style={styles.btnText}>
                  {ActiveSlideIndex === slides.length - 1 ? AppTranslations('Get Started') : AppTranslations('Continue')}
                </Text>
                <Ionicons name="arrow-forward" size={20} color={Colors.white} style={{ marginLeft: 8 }} />
             </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  imageWrapper: { ...StyleSheet.absoluteFillObject },
  backgroundImage: { width: '100%', height: '100%' },
  overlayGradient: { ...StyleSheet.absoluteFillObject },
  safeArea: { flex: 1 },
  spacer: { flex: 1 },
  topBar: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginTop: 20
  },
  langToggle: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  langToggleText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
  skipButton: { padding: 10 },
  skipText: { fontSize: 16, color: Colors.white, fontWeight: '700', opacity: 0.8 },
  textContainer: { paddingHorizontal: Spacing.xl, marginBottom: 30 },
  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: 24,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  title: { 
    fontSize: 40, 
    fontWeight: '900', 
    color: Colors.white, 
    marginBottom: 12,
    letterSpacing: -1,
    lineHeight: 38,
  },
  description: { 
    fontSize: 16, 
    color: Colors.white, 
    lineHeight: 24,
    opacity: 0.9,
    fontWeight: '500',
  },
  footer: { paddingHorizontal: Spacing.xl, paddingBottom: 50 },
  footerTop: { flexDirection: 'row', justifyContent: 'center', marginBottom: 30 },
  pagination: { flexDirection: 'row', alignItems: 'center' },
  dot: { height: 6, borderRadius: 3, marginHorizontal: 4 },
  activeDot: { width: 32, backgroundColor: Colors.white },
  inactiveDot: { width: 8, backgroundColor: 'rgba(255,255,255,0.3)' },
  primaryBtn: { height: 64, borderRadius: 20, overflow: 'hidden', elevation: 12 },
  gradientBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  btnText: { color: Colors.white, fontSize: 18, fontWeight: '800' },
});
import { Ionicons } from '@expo/vector-icons';
