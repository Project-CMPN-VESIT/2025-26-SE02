import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, Image, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import RazorpayCheckout from 'react-native-razorpay';
import { toastService } from '../utils/toast';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { MultilingualText } from './MultilingualText';
import { marketplaceService, Product } from '../services/marketplace.service';
import { useScaledFont } from '../utils/accessibility';

interface Props {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ProductDetailsModal: React.FC<Props> = ({ visible, product, onClose, onSuccess }) => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations, i18n } = useTranslation();
  
  const [quantity, setQuantity] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!product) return null;

  const handleBuyNow = async () => {
    try {
      setIsProcessing(true);
      
      const items = [{
        productId: product.id,
        quantity,
        price: product.price
      }];

      // Create Razorpay Payment Order (backend will create the PENDING DB Order)
      const rzpRes = await marketplaceService.createPaymentOrder(product.price * quantity, items);
      const { razorpayOrderId, amount, currency, key } = rzpRes.data;

      // 3. Trigger Razorpay Checkout directly using the actual credentials
      if (razorpayOrderId.startsWith('sim_')) {
        // Fallback backward compat if keys aren't actually present but user runs this anyway
        Alert.alert(
          "Payment Process (Mock)",
          `Simulating payment of ₹${product.price * quantity} for order ${razorpayOrderId}`,
          [
            { text: "Cancel", style: "cancel", onPress: () => setIsProcessing(false) },
            { text: "Simulate Success", onPress: () => verifyAndConfirm(razorpayOrderId, "pay_simulated_123", "sig_simulated_456") }
          ]
        );
        return;
      }

      const options = {
        description: `Buying ${quantity}x ${product.nameEn}`,
        image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7',
        currency,
        key,
        amount,
        name: 'Sakhi Marketplace',
        order_id: razorpayOrderId,
        theme: { color: Colors.primary }
      };

      try {
        const data = await RazorpayCheckout.open(options);
        await verifyAndConfirm(data.razorpay_order_id, data.razorpay_payment_id, data.razorpay_signature);
      } catch (error: any) {
        toastService.error('Payment Cancelled', error.code || 'Transaction was cancelled');
        setIsProcessing(false);
      }

    } catch (error) {
      console.error('Buy error:', error);
      toastService.error('Purchase Failed', 'Could not initiate transaction. Please try again.');
      setIsProcessing(false);
    }
  };

  const verifyAndConfirm = async (rzp_order_id: string, rzp_payment_id: string, rzp_signature: string) => {
    try {
      await marketplaceService.verifyPayment({
        razorpay_order_id: rzp_order_id,
        razorpay_payment_id: rzp_payment_id,
        razorpay_signature: rzp_signature
      });
      
      toastService.success('📦 Order Confirmed!', 'Your order has been placed successfully.');
      onSuccess();
      onClose();
    } catch (error) {
      toastService.error('Verification Error', 'Payment success could not be verified.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.imageContainer}>
            <Image 
              source={{ uri: product.imageUrl || 'https://via.placeholder.com/400' }} 
              style={styles.image} 
              resizeMode="cover" 
            />
            <TouchableOpacity 
              style={styles.closeBtn} 
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close details"
            >
              <Ionicons name="close" size={24} color={Colors.white} />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.header}>
              <View>
                <MultilingualText 
                  textEn={product.nameEn} 
                  textHi={product.nameHi} 
                  textMr={product.nameMr}
                  style={styles.title} 
                  showBoth 
                />
                <Text style={styles.sellerName}>By {product.seller?.businessName || 'Seller'}</Text>
              </View>
              <Text style={styles.price}>₹{product.price}</Text>
            </View>

            <View style={styles.divider} />

            <Text style={styles.sectionTitle}>{AppTranslations('description')}</Text>
            <Text style={styles.description}>
              {i18n.language === 'hi' ? product.descriptionHi : i18n.language === 'mr' ? product.descriptionMr : product.descriptionEn}
            </Text>

            <View style={styles.stockInfo}>
              <Ionicons name="cube-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.stockText}>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</Text>
            </View>

            <View style={styles.quantityContainer}>
              <Text style={styles.sectionTitle}>Quantity</Text>
              <View style={styles.counter}>
                <TouchableOpacity 
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                  style={styles.counterBtn}
                >
                  <Ionicons name="remove" size={24} color={Colors.primary} />
                </TouchableOpacity>
                <Text style={styles.quantityText}>{quantity}</Text>
                <TouchableOpacity 
                  onPress={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  style={styles.counterBtn}
                >
                  <Ionicons name="add" size={24} color={Colors.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.totalInfo}>
            <Text style={styles.totalLabel}>Total Price</Text>
            <Text style={styles.totalAmount}>₹{product.price * quantity}</Text>
          </View>
          <TouchableOpacity 
            style={[styles.buyBtn, (isProcessing || product.stock === 0) && styles.buyBtnDisabled]}
            onPress={handleBuyNow}
            disabled={isProcessing || product.stock === 0}
            accessibilityRole="button"
            accessibilityLabel={`Buy now for ${product.price * quantity} rupees`}
          >
            {isProcessing ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.buyBtnText}>{product.stock > 0 ? 'Buy Now' : 'Out of Stock'}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  imageContainer: { height: 400, width: '100%', position: 'relative' },
  image: { width: '100%', height: '100%' },
  closeBtn: { 
    position: 'absolute', 
    top: Platform.OS === 'ios' ? 60 : 40, 
    right: 20, 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  content: { padding: Spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontSize: scaledFont(24), fontWeight: 'bold', color: Colors.textPrimary },
  sellerName: { fontSize: scaledFont(14), color: Colors.primary, marginTop: 4 },
  price: { fontSize: scaledFont(24), fontWeight: 'bold', color: Colors.primary },
  divider: { height: 1, backgroundColor: Colors.lightGrey, marginVertical: Spacing.lg },
  sectionTitle: { fontSize: scaledFont(18), fontWeight: 'bold', color: Colors.textPrimary, marginBottom: 8 },
  description: { fontSize: scaledFont(16), color: Colors.textSecondary, lineHeight: 24, marginBottom: 16 },
  stockInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  stockText: { marginLeft: 8, fontSize: scaledFont(14), color: Colors.textSecondary },
  quantityContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  counter: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.lightGrey, borderRadius: 25, padding: 4 },
  counterBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  quantityText: { fontSize: scaledFont(18), fontWeight: 'bold', marginHorizontal: 16 },
  footer: { 
    padding: Spacing.lg, 
    paddingBottom: Platform.OS === 'ios' ? 40 : Spacing.lg, 
    borderTopWidth: 1, 
    borderTopColor: Colors.lightGrey, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between' 
  },
  totalInfo: { flex: 1 },
  totalLabel: { fontSize: scaledFont(12), color: Colors.textSecondary },
  totalAmount: { fontSize: scaledFont(20), fontWeight: 'bold', color: Colors.textPrimary },
  buyBtn: { flex: 1.5, backgroundColor: Colors.primary, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  buyBtnDisabled: { backgroundColor: Colors.grey },
  buyBtnText: { color: Colors.white, fontSize: scaledFont(18), fontWeight: 'bold' },
});
