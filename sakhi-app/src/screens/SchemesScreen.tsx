import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Modal } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { BilingualText } from '../components/BilingualText';
import { MOCK_SCHEMES } from '../data/mockData';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CustomHeader } from '../components/CustomHeader';
import { useScaledFont } from '../utils/accessibility';

export const SchemesScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();
  const [ActiveSelectedScheme, setActiveSelectedScheme] = React.useState<typeof MOCK_SCHEMES[0] | null>(null);

  const SchemeCardComponent = ({ item }: { item: typeof MOCK_SCHEMES[0] }) => (
    <Card style={styles.schemeCard} onPress={() => setActiveSelectedScheme(item)}>
      <View style={styles.schemeHeader}>
        <View style={[styles.iconBox, { backgroundColor: item.color + '20' }]}>
          <Text style={{ fontSize: 24 }}>{item.icon}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: Spacing.md }}>
          <BilingualText 
            textEn={item.name_en} 
            textHi={item.name_hi} 
            style={styles.schemeName}
          />
        </View>
      </View>
      
      <Text style={styles.benefitText} numberOfLines={3}>
        {AppTranslations('Benefits')}: {AppTranslations('Hi') === 'hi' ? item.benefit_hi : item.benefit_en}
      </Text>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.actionBtn, { borderColor: item.color }]}
          onPress={() => setActiveSelectedScheme(item)}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={`Check eligibility for ${item.name_en} / ${item.name_hi} के लिए पात्रता जांचें`}
          accessibilityHint="Opens scheme details to check eligibility / पात्रता जांचने के लिए योजना विवरण खोलता है"
        >
          <Text style={[styles.actionBtnText, { color: item.color }]}>{AppTranslations('Check Eligibility')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: item.color, borderColor: item.color }]}
          onPress={() => setActiveSelectedScheme(item)}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={`How to apply for ${item.name_en} / ${item.name_hi} के लिए आवेदन कैसे करें`}
          accessibilityHint="Opens scheme details with application steps / आवेदन चरणों के साथ योजना विवरण खोलता है"
        >
          <Text style={[styles.actionBtnText, { color: Colors.white }]}>{AppTranslations('How To Apply')}</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Govt Schemes" HindiTitle="सरकारी योजनाएं" ShowBackButton />

      <FlatList
        data={MOCK_SCHEMES}
        keyExtractor={(item) => item.id}
        renderItem={SchemeCardComponent}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Scheme Detail Modal */}
      <Modal
        visible={!!ActiveSelectedScheme}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveSelectedScheme(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{AppTranslations('Scheme Details')}</Text>
              <TouchableOpacity
                onPress={() => setActiveSelectedScheme(null)}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Close scheme details / योजना विवरण बंद करें"
                accessibilityHint="Closes this modal / यह मॉडल बंद करता है"
              >
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {ActiveSelectedScheme && (
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <View style={[styles.detailHeader, { backgroundColor: ActiveSelectedScheme.color + '10' }]}>
                   <Text style={{ fontSize: 40, marginBottom: 10 }}>{ActiveSelectedScheme.icon}</Text>
                   <BilingualText 
                     textEn={ActiveSelectedScheme.name_en} 
                     textHi={ActiveSelectedScheme.name_hi} 
                     style={styles.detailName}
                     showBoth
                   />
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailTitle}>{AppTranslations('Benefits')}</Text>
                  <Text style={styles.detailText}>
                    {AppTranslations('Hi') === 'hi' ? ActiveSelectedScheme.benefit_hi : ActiveSelectedScheme.benefit_en}
                  </Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailTitle}>{AppTranslations('Eligibility')}</Text>
                  {ActiveSelectedScheme.eligibility.map((item, index) => (
                    <View key={index} style={styles.bulletItem}>
                      <Ionicons name="checkmark-circle" size={16} color={Colors.primary} />
                      <Text style={styles.bulletText}>{item}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailTitle}>{AppTranslations('Required Documents')}</Text>
                  {ActiveSelectedScheme.documents.map((item, index) => (
                    <View key={index} style={styles.bulletItem}>
                      <Ionicons name="document-text-outline" size={16} color={Colors.secondary} />
                      <Text style={styles.bulletText}>{item}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailTitle}>{AppTranslations('How To Apply')}</Text>
                  {ActiveSelectedScheme.steps.map((step, index) => (
                    <View key={index} style={styles.stepItem}>
                      <View style={[styles.stepNumber, { backgroundColor: ActiveSelectedScheme.color }]}>
                        <Text style={styles.stepNumberText}>{index + 1}</Text>
                      </View>
                      <Text style={styles.bulletText}>{step}</Text>
                    </View>
                  ))}
                </View>

                <View style={{ height: 40 }} />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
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
  headerSub: { color: Colors.white, fontSize: Typography.fontSizeSM, opacity: 0.9 },
  listContent: { padding: Spacing.lg },
  schemeCard: { marginBottom: Spacing.md },
  schemeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  iconBox: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  schemeName: { fontWeight: Typography.fontWeightBold, fontSize: scaledFont(Typography.fontSizeBase) },
  benefitText: { fontSize: scaledFont(Typography.fontSizeSM), color: Colors.textSecondary, lineHeight: 20, marginBottom: Spacing.md },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  actionBtn: { 
    flex: 1, 
    paddingVertical: 10, 
    borderRadius: 8, 
    borderWidth: 1, 
    alignItems: 'center',
    marginHorizontal: 4,
  },
  actionBtnText: { fontSize: scaledFont(12), fontWeight: Typography.fontWeightBold },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: '92%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: scaledFont(Typography.fontSizeLG),
    fontWeight: Typography.fontWeightBold,
  },
  modalScroll: {
    flex: 1,
  },
  detailHeader: {
    padding: Spacing.xl,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  detailName: {
    fontSize: Typography.fontSizeXL,
    fontWeight: Typography.fontWeightBold,
    textAlign: 'center',
  },
  detailSection: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGrey,
  },
  detailTitle: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightBold,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  detailText: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  bulletText: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textPrimary,
    marginLeft: 10,
    flex: 1,
    lineHeight: 20,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  stepNumberText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
});
