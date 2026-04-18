import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { MultilingualText } from '../components/MultilingualText';
import { Ionicons } from '@expo/vector-icons';
import { CustomHeader } from '../components/CustomHeader';
import { useScaledFont } from '../utils/accessibility';

export const SchemeDetailScreen = ({ route, navigation }: any) => {
  const { scheme } = route.params;
  const scaledFont = useScaledFont();
  const { t: AppTranslations, i18n } = useTranslation();

  if (!scheme) {
    return (
      <View style={styles.container}>
        <CustomHeader EnglishTitle="Scheme Details" HindiTitle="योजना विवरण" ShowBackButton />
        <View style={styles.emptyState}>
          <Text>Scheme details not found.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Scheme Details" HindiTitle="योजना विवरण" ShowBackButton />
      
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.detailHeader, (!scheme.imageUrl || scheme.imageUrl.startsWith('icon:')) && styles.detailHeaderNoImage]}>
           {scheme.imageUrl?.startsWith('icon:') ? (
             <View style={styles.iconHeaderContainer}>
               <Ionicons name={scheme.imageUrl.replace('icon:', '') as any} size={80} color={Colors.white} />
             </View>
           ) : scheme.imageUrl ? (
             <Image 
               source={{ uri: scheme.imageUrl }} 
               style={styles.headerImage}
               resizeMode="cover"
             />
           ) : (
             <View style={styles.iconHeaderContainer}>
               <Ionicons name="ribbon" size={80} color={Colors.white} />
             </View>
           )}
           <View style={styles.headerOverlay}>
             <MultilingualText 
               textEn={scheme.titleEn} 
               textHi={scheme.titleHi} 
               textMr={scheme.titleMr} 
               style={styles.detailName} 
               showBoth 
             />
           </View>
        </View>

        <View style={styles.content}>
          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>{AppTranslations('Description')}</Text>
            <Text style={styles.detailText}>
              {i18n.language === 'hi' ? scheme.descriptionHi : i18n.language === 'mr' ? scheme.descriptionMr : scheme.descriptionEn}
            </Text>
          </View>

          {scheme.eligibility && scheme.eligibility.length > 0 && (
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>{AppTranslations('Eligibility')}</Text>
              {scheme.eligibility.map((item: string, idx: number) => (
                <View key={idx} style={styles.listItem}>
                  <Ionicons name="checkmark-circle" size={18} color={Colors.secondary} style={{ marginRight: 8, marginTop: 2 }} />
                  <Text style={styles.detailText}>{item}</Text>
                </View>
              ))}
            </View>
          )}

          {scheme.documents && scheme.documents.length > 0 && (
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>{AppTranslations('Documents Required')}</Text>
              {scheme.documents.map((item: string, idx: number) => (
                <View key={idx} style={styles.listItem}>
                  <Ionicons name="document-text" size={18} color={Colors.primary} style={{ marginRight: 8, marginTop: 2 }} />
                  <Text style={styles.detailText}>{item}</Text>
                </View>
              ))}
            </View>
          )}

          {scheme.steps && scheme.steps.length > 0 && (
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>{AppTranslations('How to Apply')}</Text>
              {scheme.steps.map((item: string, idx: number) => (
                <View key={idx} style={styles.listItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{idx + 1}</Text>
                  </View>
                  <Text style={styles.detailText}>{item}</Text>
                </View>
              ))}
            </View>
          )}

          {scheme.link && (
            <TouchableOpacity
              style={styles.applyBtn}
              onPress={() => Linking.openURL(scheme.link)}
            >
              <Ionicons name="earth-outline" size={20} color="white" style={{ marginRight: 8 }} />
              <MultilingualText textEn="Official Website" textHi="आधिकारिक वेबसाइट" textMr="अधिकृत संकेतस्थळ" style={styles.applyBtnText} />
            </TouchableOpacity>
          )}

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  detailHeader: { height: 250, width: '100%', position: 'relative' },
  headerImage: { width: '100%', height: '100%' },
  headerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: Spacing.lg,
  },
  detailName: { fontSize: Typography.fontSizeLG, fontWeight: '800', color: Colors.white },
  content: { padding: Spacing.lg },
  detailSection: { 
    marginBottom: Spacing.xl, 
    backgroundColor: Colors.white, 
    padding: Spacing.md, 
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  detailTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.primary, marginBottom: Spacing.sm },
  detailText: { fontSize: Typography.fontSizeSM, color: Colors.textPrimary, lineHeight: 22, flex: 1 },
  listItem: { flexDirection: 'row', marginBottom: 8, alignItems: 'flex-start' },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  stepNumberText: { color: Colors.white, fontSize: 12, fontWeight: 'bold' },
  applyBtn: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: Spacing.md,
    elevation: 4,
  },
  applyBtnText: { color: Colors.white, fontWeight: 'bold', fontSize: 16 },
  detailHeaderNoImage: { backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  iconHeaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
