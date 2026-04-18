import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { useUIStore } from '../store/uiStore';
import { MultilingualText } from './MultilingualText';
import { useAccessibilityStore } from '../store/accessibilityStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MOCK_ORDERS } from '../data/mockData';

import { marketplaceService } from '../services/marketplace.service';

interface CustomHeaderProps {
  EnglishTitle: string;
  HindiTitle: string;
  MarathiTitle?: string;
  ShowBackButton?: boolean;
  onRefresh?: () => void;
}

export const CustomHeader = ({ EnglishTitle, HindiTitle, MarathiTitle, ShowBackButton, onRefresh }: CustomHeaderProps) => {
  const appNavigation = useNavigation();
  const canGoBack = appNavigation.canGoBack();
  const shouldShowBack = ShowBackButton !== undefined ? ShowBackButton : canGoBack;

  const { toggleDrawer } = useUIStore();
  const insets = useSafeAreaInsets();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  React.useEffect(() => {
    if (showNotifications) {
      setLoadingNotifs(true);
      Promise.all([
        marketplaceService.getMyOrders().catch(() => ({ data: [] })),
        marketplaceService.getSellerOrders().catch(() => ({ data: [] }))
      ])
        .then(([myRes, sellerRes]) => {
          const myOrders = myRes.data.map((o: any) => ({
            id: o.id,
            is_seller: false,
            status: o.status,
            product: o.items[0]?.product?.nameEn || 'Products',
            date: o.createdAt
          }));
          const sellerOrders = sellerRes.data.map((item: any) => ({
             id: 'seller-' + item.id,
             is_seller: true,
             status: item.order?.status || 'PAID',
             product: item.product?.nameEn || 'A Product',
             buyer: item.order?.user?.profile?.fullName || 'Someone',
             date: item.order?.createdAt || new Date().toISOString()
          }));
          const allNotifs = [...myOrders, ...sellerOrders].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setNotifications(allNotifs);
        })
        .finally(() => setLoadingNotifs(false));
    }
  }, [showNotifications]);

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top }]}>
      <View style={styles.appBarContainer}>
        <View style={styles.leftButtonGroup}>
          {shouldShowBack ? (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => appNavigation.canGoBack() ? appNavigation.goBack() : (appNavigation as any).navigate('Main')}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Go back / वापस जाएं"
              accessibilityHint="Returns to the previous screen / पिछली स्क्रीन पर वापस जाता है"
            >
              <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={toggleDrawer}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Open menu / मेनू खोलें"
              accessibilityHint="Opens the navigation drawer / नेविगेशन ड्रॉअर खोलता है"
            >
              <Ionicons name="menu" size={28} color={Colors.textPrimary} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.centerTitleContainer}>
          <MultilingualText 
            textEn={EnglishTitle} 
            textHi={HindiTitle}
            textMr={MarathiTitle}
            style={styles.headerTitleText} 
            showBoth={false} 
          />
        </View>

        <View style={styles.rightButtonGroup}>
          {onRefresh && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={onRefresh}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Refresh / ताज़ा करें"
            >
              <Ionicons name="refresh-outline" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setShowNotifications(true)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Notifications / सूचनाएं"
            accessibilityHint="View your notifications / अपनी सूचनाएं देखें"
          >
            <Ionicons name="notifications-outline" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <Modal visible={showNotifications} transparent={true} animationType="fade" onRequestClose={() => setShowNotifications(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPressOut={() => setShowNotifications(false)}>
          <View style={styles.notificationsContainer} onStartShouldSetResponder={() => true}>
            <View style={styles.notificationsHeader}>
              <Text style={styles.notificationsTitle}>Notifications</Text>
              <TouchableOpacity onPress={() => setShowNotifications(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.notificationsList} showsVerticalScrollIndicator={false}>
              {loadingNotifs ? (
                 <Text style={{ textAlign: 'center', marginVertical: 20 }}>Loading...</Text>
              ) : notifications.length === 0 ? (
                 <Text style={{ textAlign: 'center', marginVertical: 20, color: Colors.textSecondary }}>No new notifications</Text>
              ) : (
                notifications.map(order => (
                  <View key={order.id} style={styles.notificationCard}>
                    <View style={[styles.notificationIcon, { backgroundColor: order.is_seller ? Colors.success + '20' : Colors.primary + '20' }]}>
                      <Ionicons name={order.is_seller ? "cash-outline" : "cube-outline"} size={20} color={order.is_seller ? Colors.success : Colors.primary} />
                    </View>
                    <View style={styles.notificationContent}>
                      {!order.is_seller ? (
                        <Text style={styles.notificationText}>
                          <Text style={{fontWeight: 'bold'}}>Order Placed</Text> - {order.status === 'PROCESSING' ? 'Packing' : order.status} for <Text style={{fontWeight: '500'}}>{order.product}</Text>.
                        </Text>
                      ) : (
                        <Text style={styles.notificationText}>
                          <Text style={{fontWeight: 'bold'}}>{order.buyer || 'Someone'}</Text> has bought <Text style={{fontWeight: 'bold'}}>{order.product}</Text>, payed thru Razorpay.
                        </Text>
                      )}
                      <Text style={styles.notificationTime}>{new Date(order.date).toLocaleDateString()}</Text>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: Colors.white,
    zIndex: 100,
  },
  appBarContainer: {
    height: 64, // The padding is now applied to inner spacing or outer wrapper, so making 64 the pure content height
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  leftButtonGroup: {
    position: 'absolute',
    left: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  rightButtonGroup: {
    position: 'absolute',
    right: Spacing.sm,
    flexDirection: 'row', // Ensure icons are in a row
    alignItems: 'center',
    zIndex: 10,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  centerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleText: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
  },
  notificationsContainer: {
    width: '85%',
    maxWidth: 350,
    maxHeight: '70%',
    backgroundColor: Colors.white,
    borderRadius: 16,
    marginTop: 60,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
    overflow: 'hidden',
  },
  notificationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: '#F9F9F9',
  },
  notificationsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  notificationsList: {
    padding: 16,
  },
  notificationCard: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationText: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  notificationTime: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
});
