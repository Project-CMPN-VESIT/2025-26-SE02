import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { useAuthStore } from '../store/authStore';
import { LinearGradient } from 'expo-linear-gradient';
import { Modal, TextInput, ActivityIndicator, Alert } from 'react-native';
import { updateMe } from '../services/user.service';

interface AdminTile {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  screen: string;
  params?: any;
}

const ADMIN_TILES: AdminTile[] = [
  {
    id: 'courses',
    title: 'Manage Courses',
    subtitle: 'Edit, update or add courses',
    icon: 'book-outline',
    color: '#F5A623',
    screen: 'AdminManageContent',
    params: { type: 'courses' },
  },
  {
    id: 'categories',
    title: 'Manage Categories',
    subtitle: 'Manage skill categories',
    icon: 'grid-outline',
    color: '#50E3C2',
    screen: 'AdminManageContent',
    params: { type: 'categories' },
  },
  {
    id: 'health_cats',
    title: 'Health Categories',
    subtitle: 'Manage health topics',
    icon: 'list-outline',
    color: '#10B981',
    screen: 'AdminManageContent',
    params: { type: 'healthCategories' },
  },
  {
    id: 'health',
    title: 'Health Articles',
    subtitle: 'Manage health content',
    icon: 'heart-outline',
    color: '#FF6B6B',
    screen: 'AdminManageContent',
    params: { type: 'healthArticles' },
  },
  {
    id: 'schemes',
    title: 'Gov Schemes',
    subtitle: 'Manage govt schemes',
    icon: 'document-text-outline',
    color: '#06B6D4',
    screen: 'AdminManageContent',
    params: { type: 'schemes' },
  },
  {
    id: 'users',
    title: 'Users',
    subtitle: 'Manage user roles',
    icon: 'people-outline',
    color: '#EC4899',
    screen: 'AdminManageUsers',
  },
  {
    id: 'seller_approvals',
    title: 'Seller Approvals',
    subtitle: 'Review business apps',
    icon: 'briefcase-outline',
    color: '#8B5CF6',
    screen: 'AdminSellerApprovals',
  },
];

export const AdminDashboardScreen = () => {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuthStore();
  const [showAccountModal, setShowAccountModal] = React.useState(false);
  const [editName, setEditName] = React.useState(user?.profile?.fullName || '');
  const [isUpdating, setIsUpdating] = React.useState(false);

  const handleUpdateProfile = async () => {
    if (!editName.trim()) return;
    try {
      setIsUpdating(true);
      await updateMe({ fullName: editName.trim() });
      Alert.alert('Success', 'Profile updated successfully');
      setShowAccountModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1A1A2E', '#16213E']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Main')} style={{ marginRight: 12 }}>
              <Ionicons name="arrow-back" size={24} color={Colors.white} />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Admin Dashboard</Text>
              <Text style={styles.headerSubtitle}>
                {user?.email || 'Administrator'}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => setShowAccountModal(true)}
            style={styles.logoutBtn}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Account Settings"
          >
            <Ionicons name="settings-outline" size={24} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} contentContainerStyle={styles.grid}>
        <Text style={styles.sectionTitle}>Content Management</Text>

        <View style={styles.tilesContainer}>
          {ADMIN_TILES.map((tile) => (
            <TouchableOpacity
              key={tile.id}
              style={styles.tile}
              onPress={() => navigation.navigate(tile.screen, tile.params)}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={tile.title}
              accessibilityHint={tile.subtitle}
            >
              <View style={[styles.tileIcon, { backgroundColor: tile.color + '20' }]}>
                <Ionicons name={tile.icon as any} size={28} color={tile.color} />
              </View>
              <Text style={styles.tileTitle}>{tile.title}</Text>
              <Text style={styles.tileSubtitle}>{tile.subtitle}</Text>
              <View style={[styles.tileArrow, { backgroundColor: tile.color }]}>
                <Ionicons name="arrow-forward" size={14} color={Colors.white} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Minimal Account Modal */}
      <Modal
        visible={showAccountModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAccountModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Account Management</Text>
              <TouchableOpacity onPress={() => setShowAccountModal(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.infoGroup}>
                <Text style={styles.infoLabel}>Email Address</Text>
                <Text style={styles.infoValue}>{user?.email}</Text>
              </View>

              <View style={styles.infoGroup}>
                <Text style={styles.infoLabel}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Your Name"
                />
              </View>

              <TouchableOpacity 
                style={[styles.updateBtn, isUpdating && { opacity: 0.7 }]} 
                onPress={handleUpdateProfile}
                disabled={isUpdating}
              >
                {isUpdating ? <ActivityIndicator color="white" /> : <Text style={styles.updateBtnText}>Update Profile</Text>}
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity 
                style={styles.logoutActionBtn} 
                onPress={() => {
                  setShowAccountModal(false);
                  logout();
                }}
              >
                <Ionicons name="log-out-outline" size={20} color={Colors.error} />
                <Text style={styles.logoutActionText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    paddingTop: 40,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.white,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  logoutBtn: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
  },
  content: { flex: 1 },
  grid: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  tilesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    width: '47%',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  tileIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  tileTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  tileSubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
    marginBottom: 12,
  },
  tileArrow: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  modalBody: {
    padding: 24,
  },
  infoGroup: {
    marginBottom: 20,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  updateBtn: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  updateBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 24,
  },
  logoutActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  logoutActionText: {
    color: Colors.error,
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
});
