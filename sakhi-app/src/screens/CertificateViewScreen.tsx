import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Dimensions, Alert } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { CustomHeader } from '../components/CustomHeader';
import { Ionicons } from '@expo/vector-icons';
import { skillsService } from '../services/skills.service';
import { useScaledFont } from '../utils/accessibility';
import { Card } from '../components/Card';

import { downloadAndShareFile } from '../utils/file';

const { width } = Dimensions.get('window');

export const CertificateViewScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { user: currentUser } = useAuthStore();
  
  const [certificates, setCertificates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCerts = async () => {
      try {
        const data = await skillsService.getMyCertificates();
        setCertificates(data);
      } catch (error) {
        console.error('fetchCerts error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCerts();
  }, []);

  const handleDownload = async (item: any) => {
    if (!item.pdfUrl) {
      // If no real URL exists yet, we show a notice
      // In a real app, the backend should provide a Cloudinary PDF link
      Alert.alert(
        'Feature Notice',
        'Official signed PDF generation is currently being finalized. You can save this view as an image for now.',
        [{ text: 'OK' }]
      );
      return;
    }
    const fileName = `Certificate_${item.courseName.replace(/\s+/g, '_')}.pdf`;
    await downloadAndShareFile(item.pdfUrl, fileName);
  };

  const renderCertificate = ({ item }: { item: any }) => (
    <Card style={styles.certCard}>
      <View style={styles.certTop}>
        <View style={styles.logoCircle}>
          <Image source={require('../../assets/images/logo.jpg')} style={styles.logo} resizeMode="contain" />
        </View>
        <Ionicons name="ribbon" size={40} color={Colors.primary} />
      </View>

      <View style={styles.certBody}>
        <Text style={styles.certLabel}>Certificate of Completion</Text>
        <Text style={styles.userName}>
          {item.user?.profile?.fullName || currentUser?.profile?.fullName || 'Sakhi User'}
        </Text>
        <View style={styles.divider} />
        <Text style={styles.courseName}>{item.courseName}</Text>
        <Text style={styles.date}>Issued on: {new Date(item.issuedAt).toLocaleDateString()}</Text>
      </View>

      <TouchableOpacity 
        style={styles.shareBtn} 
        onPress={() => handleDownload(item)}
        accessibilityRole="button" 
        accessibilityLabel="Download certificate"
      >
        <Ionicons name="download-outline" size={20} color={Colors.white} />
        <Text style={styles.shareText}>Download PDF</Text>
      </TouchableOpacity>
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="My Certificates" HindiTitle="मेरे प्रमाणपत्र" ShowBackButton />
      
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={certificates}
          keyExtractor={(item) => item.id}
          renderItem={renderCertificate}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="ribbon-outline" size={80} color={Colors.grey} />
              <Text style={styles.emptyTitle}>No Certificates Yet</Text>
              <Text style={styles.emptySub}>Complete a course and pass its quiz to earn certificates!</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: Spacing.lg },
  certCard: { 
    backgroundColor: Colors.white, 
    borderRadius: 20, 
    marginBottom: Spacing.xl, 
    padding: Spacing.xl,
    borderWidth: 8,
    borderColor: Colors.primary + '20',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  certTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  logoCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.lightGrey, alignItems: 'center', justifyContent: 'center', padding: 10 },
  logo: { width: '100%', height: '100%' },
  certBody: { alignItems: 'center', marginVertical: 10 },
  certLabel: { fontSize: 14, color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 10 },
  userName: { fontSize: 24, fontWeight: 'bold', color: Colors.textPrimary, textAlign: 'center' },
  divider: { width: '60%', height: 1, backgroundColor: Colors.primary, marginVertical: 15 },
  courseLabel: { fontSize: 14, color: Colors.textSecondary, marginBottom: 5 },
  courseName: { fontSize: 20, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 20 },
  date: { fontSize: 12, color: Colors.textSecondary },
  shareBtn: { 
    backgroundColor: Colors.primary, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: 12, 
    borderRadius: 12, 
    marginTop: 20 
  },
  shareText: { color: Colors.white, fontWeight: 'bold', marginLeft: 8 },
  emptyContainer: { flex: 1, alignItems: 'center', marginTop: 100, padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.textPrimary, marginTop: 20 },
  emptySub: { fontSize: 16, color: Colors.textSecondary, textAlign: 'center', marginTop: 10 }
});
