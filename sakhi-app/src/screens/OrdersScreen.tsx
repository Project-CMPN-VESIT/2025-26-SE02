import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { CustomHeader } from '../components/CustomHeader';
import { marketplaceService, Order } from '../services/marketplace.service';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';

export const OrdersScreen = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async () => {
    try {
      const { data } = await marketplaceService.getMyOrders();
      setOrders(data);
    } catch (error) {
      console.error('Fetch orders error:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <Card style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderId}>Order #{item.id.slice(0, 8)}</Text>
          <Text style={styles.orderDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {item.items.map((orderItem) => (
        <View key={orderItem.id} style={styles.productRow}>
          <Text style={styles.productName}>{orderItem.product.nameEn}</Text>
          <Text style={styles.productQty}>x{orderItem.quantity}</Text>
          <Text style={styles.productPrice}>₹{orderItem.price * orderItem.quantity}</Text>
        </View>
      ))}

      <View style={styles.footer}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.totalAmount}>₹{item.totalAmount}</Text>
      </View>
    </Card>
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return Colors.grey;
      case 'PROCESSING': return Colors.primary;
      case 'DELIVERED': return Colors.success || '#4CAF50';
      default: return Colors.textSecondary;
    }
  };

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="My Orders" HindiTitle="मेरे आदेश" ShowBackButton />
      
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrder}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={64} color={Colors.grey} />
              <Text style={styles.emptyText}>No orders found yet</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: Spacing.md },
  orderCard: { marginBottom: Spacing.md },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { fontSize: 16, fontWeight: 'bold', color: Colors.textPrimary },
  orderDate: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  statusText: { color: Colors.white, fontSize: 10, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: Colors.lightGrey, marginVertical: 12 },
  productRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  productName: { flex: 2, fontSize: 14, color: Colors.textPrimary },
  productQty: { flex: 0.5, fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  productPrice: { flex: 1, fontSize: 14, color: Colors.textPrimary, textAlign: 'right', fontWeight: 'bold' },
  footer: { marginTop: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.lightGrey, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 14, color: Colors.textSecondary },
  totalAmount: { fontSize: 18, fontWeight: 'bold', color: Colors.primary },
  emptyContainer: { flex: 1, alignItems: 'center', marginTop: 100 },
  emptyText: { textAlign: 'center', marginTop: 16, color: Colors.textSecondary, fontSize: 16 },
});
