import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../store/authStore';
import { useNavigation } from '@react-navigation/native';
import { useScaledFont } from '../utils/accessibility';
import { CustomHeader } from '../components/CustomHeader';

const { width } = Dimensions.get('window');

export const LanguageSelectionScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations, i18n } = useTranslation();
  const navigation = useNavigation<any>();

  const ChangeAppLanguageAction = (lang: string) => {
    i18n.changeLanguage(lang);
    // After selection, navigate to Main app
    navigation.replace('Main');
  };

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Language" HindiTitle="भाषा" MarathiTitle="भाषा" ShowBackButton />
      <LinearGradient colors={['#F5A623', '#FF6F61']} style={styles.banner}>
        <Text style={styles.title}>नमस्ते / Welcome / स्वागत आहे</Text>
        <Text style={styles.subtitle}>Select your preferred language / भाषा निवडा</Text>
      </LinearGradient>

      <View style={styles.content}>
        <TouchableOpacity 
          style={styles.langButton}
          onPress={() => ChangeAppLanguageAction('en')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="English - Continue in English / अंग्रेज़ी में जारी रखें"
          accessibilityHint="Sets the app language to English / ऐप भाषा अंग्रेज़ी पर सेट करता है"
          accessibilityState={{ selected: i18n.language === 'en' }}
        >
          <View style={styles.btnContent}>
            <Text style={styles.langName}>English</Text>
            <Text style={styles.langSub}>Continue in English</Text>
          </View>
          <View style={[styles.indicator, i18n.language === 'en' && styles.activeIndicator]} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.langButton}
          onPress={() => ChangeAppLanguageAction('hi')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="हिंदी - हिंदी में जारी रखें / Hindi"
          accessibilityHint="Sets the app language to Hindi / ऐप भाषा हिंदी पर सेट करता है"
          accessibilityState={{ selected: i18n.language === 'hi' }}
        >
          <View style={styles.btnContent}>
            <Text style={styles.langName}>हिंदी</Text>
            <Text style={styles.langSub}>हिंदी में जारी रखें</Text>
          </View>
          <View style={[styles.indicator, i18n.language === 'hi' && styles.activeIndicator]} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.langButton}
          onPress={() => ChangeAppLanguageAction('mr')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="मराठी - मराठीमध्ये सुरू ठेवा / Marathi"
          accessibilityHint="Sets the app language to Marathi / अ‍ॅप भाषा मराठीवर सेट करते"
          accessibilityState={{ selected: i18n.language === 'mr' }}
        >
          <View style={styles.btnContent}>
            <Text style={styles.langName}>मराठी</Text>
            <Text style={styles.langSub}>मराठीमध्ये सुरू ठेवा</Text>
          </View>
          <View style={[styles.indicator, i18n.language === 'mr' && styles.activeIndicator]} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.continueBtn}
          onPress={() => navigation.replace('Main')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Continue / जारी रखें"
          accessibilityHint="Proceeds to the main app / मुख्य ऐप पर जाता है"
        >
          <Text style={styles.continueText}>{AppTranslations('Continue')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  banner: { 
    height: '30%', 
    justifyContent: 'center', 
    alignItems: 'center', 
    paddingHorizontal: Spacing.xl,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  title: { fontSize: scaledFont(32), fontWeight: '900', color: Colors.white, marginBottom: 12 },
  subtitle: { fontSize: scaledFont(16), color: 'rgba(255,255,255,0.9)', textAlign: 'center', lineHeight: 22 },
  content: { flex: 1, padding: Spacing.xl, marginTop: -40 },
  langButton: { 
    backgroundColor: Colors.white, 
    borderRadius: 20, 
    padding: Spacing.lg, 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: Spacing.md,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  btnContent: { flex: 1 },
  langName: { fontSize: scaledFont(20), fontWeight: '700', color: Colors.textPrimary },
  langSub: { fontSize: scaledFont(12), color: Colors.textSecondary, marginTop: 4 },
  indicator: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: Colors.border },
  activeIndicator: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  continueBtn: { 
    backgroundColor: Colors.primary, 
    paddingVertical: 16, 
    borderRadius: 30, 
    alignItems: 'center', 
    marginTop: Spacing.xl,
    elevation: 8,
  },
  continueText: { color: Colors.white, fontSize: scaledFont(18), fontWeight: '800' },
});
