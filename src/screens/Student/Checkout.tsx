import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import AppShell from '../../components/AppShell';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';

type Address = { id: number; label: string; address_text: string; is_default: 0 | 1 };

const Checkout = ({ navigation, route }: any) => {
  const { token, user } = useAuth();
  const { items, vendorId, totalCents, clearCart } = useCart();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [selectedPayment, setSelectedPayment] = useState('card');
  const [loading, setLoading] = useState(false);

  const deliveryFee = 1000; // 10.00 in cents
  const subtotal = totalCents();
  const total = subtotal + deliveryFee;

  useEffect(() => {
    loadAddresses();
  }, [token]);

  const loadAddresses = async () => {
    if (!token) return;
    try {
      const data = await apiRequest('/addresses', { headers: { Authorization: `Bearer ${token}` } });
      setAddresses(data as Address[]);
      const defaultAddr = data.find((a: Address) => a.is_default === 1);
      if (defaultAddr) setSelectedAddressId(defaultAddr.id);
    } catch (error) {
      console.error('Failed to load addresses:', error);
    }
  };

  const handleAddressSelect = (addressId: number) => {
    setSelectedAddressId(addressId);
  };

  const handlePaymentSelect = (paymentId: string) => {
    setSelectedPayment(paymentId);
  };

  const handleAddAddress = () => {
    navigation.navigate('Addresses');
  };

  const handleConfirmation = async () => {
    if (!selectedAddressId || !vendorId || !token) {
      return;
    }

    setLoading(true);
    try {
      // Create order
      const orderData = await apiRequest('/orders', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          vendor_id: vendorId,
          address_id: selectedAddressId,
          items: items.map(item => ({
            menu_item_id: item.menuItemId,
            quantity: item.quantity
          }))
        })
      });

      const orderId = orderData.id;

      // Initiate payment based on selected method
      if (selectedPayment === 'card') {
        const paymentData = await apiRequest('/payments/initiate', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ orderId, method: 'card' })
        });
        
        navigation.navigate('Paystack', { url: paymentData.redirectUrl, reference: paymentData.reference });
      } else if (selectedPayment === 'ussd') {
        const paymentData = await apiRequest('/payments/initiate', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ orderId, method: 'ussd' })
        });
        
        navigation.navigate('UssdPending', { reference: paymentData.reference, instructions: paymentData.instructions });
      } else if (selectedPayment === 'bank_transfer') {
        const paymentData = await apiRequest('/payments/initiate', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ orderId, method: 'bank_transfer' })
        });
        
        navigation.navigate('BankTransferPending', { reference: paymentData.reference, instructions: paymentData.instructions });
      } else {
        // Cash on delivery - no payment needed
        clearCart();
        navigation.navigate('MyOrders');
      }
    } catch (error) {
      console.error('Failed to create order:', error);
      alert('Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const paymentMethods = [
    { id: 'card', name: 'Credit / Debit Card', icon: '💳' },
    { id: 'cash', name: 'Cash on delivery', icon: '💰' },
    { id: 'ussd', name: 'USSD Payment', icon: '📱' },
    { id: 'bank_transfer', name: 'Bank Transfer', icon: '🏦' },
  ];

  return (
    <AppShell
      title="Checkout"
      onBackPress={() => navigation.goBack()}
      showBack
      onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })}
      onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })}
      onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })}
      onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
      onProfile={() => navigation.navigate('Profile')}
      onNotifications={() => navigation.navigate('Notifications')}
    >
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120 }}>
        {route?.params?.paymentSuccess === true && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={{ fontSize: 48, textAlign: 'center' }}>😍</Text>
              <Text style={{ fontSize: 18, fontWeight: '700', textAlign: 'center', marginTop: 8 }}>Congratulations</Text>
              <Text style={{ textAlign: 'center', color: '#6B7280', marginTop: 4 }}>Your order has been confirmed successfully</Text>
              <Pressable style={styles.modalOk} onPress={() => navigation.setParams({ paymentSuccess: undefined })}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Ok</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Shipping Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Shipping Address:</Text>
            <Pressable onPress={handleAddAddress}>
              <Text style={styles.addAddressText}>+ Add Address</Text>
            </Pressable>
          </View>

          {addresses.length === 0 ? (
            <View style={{ backgroundColor: '#FEF3C7', padding: 16, borderRadius: 12, marginBottom: 16 }}>
              <Text style={{ color: '#92400E', textAlign: 'center', marginBottom: 12 }}>No addresses found</Text>
              <Pressable onPress={handleAddAddress} style={{ backgroundColor: '#F97316', padding: 12, borderRadius: 8, alignItems: 'center' }}>
                <Text style={{ color: 'white', fontWeight: '700' }}>Add Your First Address</Text>
              </Pressable>
            </View>
          ) : (
            addresses.map((address) => (
              <Pressable
                key={address.id}
                style={[
                  styles.addressCard,
                  selectedAddressId === address.id && styles.selectedAddressCard,
                ]}
                onPress={() => handleAddressSelect(address.id)}
              >
                <View style={styles.addressContent}>
                  <View style={styles.addressIcon}>
                    <Text style={styles.addressIconText}>
                      {address.label === 'Home' ? '🏠' : '📍'}
                    </Text>
                  </View>
                  <View style={styles.addressInfo}>
                    <Text style={styles.addressType}>{address.label} {address.is_default ? '(Default)' : ''}</Text>
                    <Text style={[styles.addressText, selectedAddressId === address.id && styles.selectedAddressText]}>
                      {address.address_text}
                    </Text>
                  </View>
                  <View style={[styles.radio, selectedAddressId === address.id && styles.radioActive]} />
                </View>
              </Pressable>
            ))
          )}
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method:</Text>
          
          {paymentMethods.map((payment) => (
            <Pressable
              key={payment.id}
              style={[
                styles.paymentCard,
                selectedPayment === payment.id && styles.selectedPaymentCard,
              ]}
              onPress={() => handlePaymentSelect(payment.id)}
            >
              <Text style={styles.paymentIcon}>{payment.icon}</Text>
              <Text style={[styles.paymentText, selectedPayment === payment.id && styles.selectedPaymentText]}>
                {payment.name}
              </Text>
              <View style={[styles.radio, selectedPayment === payment.id && styles.radioActive]} />
            </Pressable>
          ))}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary:</Text>
          <View style={styles.summaryContainer}> 
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={styles.summaryLabelDark}>Subtotal</Text>
              <Text style={styles.summaryValueDark}>₦{(subtotal / 100).toFixed(2)}</Text>
              <Text style={{ marginHorizontal: 8, color: '#111827' }}>＋</Text>
              <Text style={styles.summaryLabelDark}>Delivery</Text>
              <Text style={styles.summaryValueDark}>₦{(deliveryFee / 100).toFixed(2)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={styles.totalDark}>Total</Text>
              <Text style={styles.totalDark}>₦{(total / 100).toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <Pressable 
        style={[styles.confirmCta, (loading || !selectedAddressId) && styles.confirmCtaDisabled]} 
        onPress={handleConfirmation}
        disabled={loading || !selectedAddressId}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.confirmCtaText}>Confirm Order</Text>
        )}
      </Pressable>
    </AppShell>
  );
};

const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  addAddressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F97316',
  },
  addressCard: {
    backgroundColor: '#E5E7EB',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedAddressCard: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F97316',
  },
  addressContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  addressIconText: {
    fontSize: 24,
  },
  addressInfo: {
    flex: 1,
  },
  addressType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: '#6B7280',
  },
  selectedAddressText: { color: '#111827' },
  radio: { 
    width: 20, 
    height: 20, 
    borderRadius: 10, 
    borderWidth: 2, 
    borderColor: '#D1D5DB' 
  },
  radioActive: { 
    borderColor: '#F97316', 
    backgroundColor: '#F97316' 
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  selectedPaymentCard: {
    borderColor: '#F97316',
    backgroundColor: '#FFF7ED',
  },
  paymentIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  paymentText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  selectedPaymentText: {
    color: '#F97316',
  },
  summaryContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
  },
  summaryLabelDark: { 
    fontSize: 14,
    color: '#111827' 
  },
  summaryValueDark: { 
    fontSize: 14,
    color: '#111827', 
    fontWeight: '600' 
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 10,
  },
  totalDark: { 
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827' 
  },
  confirmCta: { 
    backgroundColor: '#F97316', 
    borderRadius: 16, 
    paddingVertical: 18, 
    alignItems: 'center', 
    marginHorizontal: 16, 
    marginTop: 16,
    marginBottom: 24,
  },
  confirmCtaDisabled: {
    backgroundColor: '#D1D5DB',
  },
  confirmCtaText: { 
    color: '#fff', 
    fontWeight: '700', 
    fontSize: 18 
  },
  modalOverlay: { 
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0, 
    backgroundColor: 'rgba(0,0,0,0.7)', 
    alignItems: 'center', 
    justifyContent: 'center', 
    zIndex: 10 
  },
  modalCard: { 
    backgroundColor: '#fff', 
    width: '80%', 
    borderRadius: 16, 
    padding: 24, 
    elevation: 6 
  },
  modalOk: { 
    backgroundColor: '#F97316', 
    borderRadius: 12, 
    paddingVertical: 14, 
    alignItems: 'center', 
    marginTop: 16 
  },
});

export default Checkout;
