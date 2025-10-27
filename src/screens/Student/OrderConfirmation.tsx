import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const OrderConfirmation = ({ navigation }: any) => {
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    // Show success modal after a short delay
    const timer = setTimeout(() => {
      setShowSuccessModal(true);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const handleOK = () => {
    setShowSuccessModal(false);
    // Navigate back to home or orders screen
    navigation.navigate('Home');
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
      
      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.successEmoji}>🥰</Text>
            <Text style={styles.successTitle}>
              Your order has been confirmed successfully
            </Text>
            <Pressable style={styles.okButton} onPress={handleOK}>
              <Text style={styles.okButtonText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Main Content (Checkout screen content) */}
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.headerButton} onPress={handleBack}>
            <Text style={styles.headerIcon}>←</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Checkout</Text>
          <Pressable style={styles.headerButton}>
            <Text style={styles.headerIcon}>🔔</Text>
          </Pressable>
        </View>

        {/* Shipping Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Shipping Address:</Text>
            <Pressable>
              <Text style={styles.addAddressText}>add address</Text>
            </Pressable>
          </View>

          <View style={styles.selectedAddressCard}>
            <View style={styles.addressContent}>
              <View style={styles.addressIcon}>
                <Text style={styles.addressIconText}>🏠</Text>
              </View>
              <View style={styles.addressInfo}>
                <Text style={styles.addressType}>Home</Text>
                <Text style={styles.addressText}>9 Sunset Boulevard, Palm Town</Text>
                <Text style={styles.addressPhone}>012345678</Text>
              </View>
              <Text style={styles.editIcon}>✏️</Text>
            </View>
          </View>

          <View style={styles.unselectedAddressCard}>
            <View style={styles.addressContent}>
              <View style={styles.unselectedAddressIcon}>
                <Text style={styles.unselectedAddressIconText}>🏢</Text>
              </View>
              <View style={styles.addressInfo}>
                <Text style={styles.unselectedAddressType}>Work</Text>
                <Text style={styles.unselectedAddressText}>246 Green Avenue, Dream City</Text>
                <Text style={styles.unselectedAddressPhone}>012345678</Text>
              </View>
              <Text style={styles.unselectedEditIcon}>✏️</Text>
            </View>
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method:</Text>
          
          <View style={styles.selectedPaymentCard}>
            <Text style={styles.paymentIcon}>💳</Text>
            <Text style={styles.selectedPaymentText}>Cash on delivery</Text>
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary:</Text>
          
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>$74.00</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery</Text>
              <Text style={styles.summaryValue}>$10.00</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>$84.00</Text>
            </View>
          </View>
        </View>

        {/* Confirmation Button */}
        <View style={styles.confirmationContainer}>
          <Pressable style={styles.confirmationButton} onPress={() => setShowSuccessModal(true)}>
            <Text style={styles.confirmationButtonText}>Confirmation</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
  },
  successEmoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 32,
  },
  okButton: {
    backgroundColor: '#F97316',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  okButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  headerButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 8,
  },
  headerIcon: {
    fontSize: 20,
    color: '#1F2937',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    fontFamily: 'Roboto',
  },
  section: {
    paddingHorizontal: 16,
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
  selectedAddressCard: {
    backgroundColor: '#F97316',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  unselectedAddressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
  },
  unselectedAddressIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addressIconText: {
    fontSize: 20,
  },
  unselectedAddressIconText: {
    fontSize: 20,
    color: '#6B7280',
  },
  addressInfo: {
    flex: 1,
    marginLeft: 16,
  },
  addressType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  unselectedAddressType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 2,
  },
  unselectedAddressText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  addressPhone: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  unselectedAddressPhone: {
    fontSize: 14,
    color: '#6B7280',
  },
  editIcon: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  unselectedEditIcon: {
    fontSize: 16,
    color: '#6B7280',
  },
  selectedPaymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#F97316',
  },
  paymentIcon: {
    fontSize: 20,
    marginRight: 16,
  },
  selectedPaymentText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F97316',
  },
  summaryContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 14,
    color: '#1F2937',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  confirmationContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  confirmationButton: {
    backgroundColor: '#F97316',
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: 'center',
  },
  confirmationButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default OrderConfirmation;
