import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Image, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import AppShell from '../../components/AppShell';
import { useCart } from '../../context/CartContext';
import { apiRequest } from '../../api/client';

interface CartItem {
  menuItemId: number;
  name: string;
  unitPriceCents: number;
  quantity: number;
}

const Cart = ({ navigation }: any) => {
  const { items, vendorId, removeItem, addItem, totalCents, clearCart } = useCart();
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [menuItems, setMenuItems] = useState<Map<number, { name: string; description?: string; image_url?: string }>>(new Map());

  // Fetch menu item details for items in cart
  useEffect(() => {
    const fetchItemDetails = async () => {
      if (!vendorId || items.length === 0) return;
      
      try {
        const menu = await apiRequest(`/vendors/${vendorId}/menu`);
        const menuMap = new Map();
        (menu as any[]).forEach(item => {
          menuMap.set(item.id, item);
        });
        setMenuItems(menuMap);
      } catch (error) {
        console.error('Failed to fetch menu item details:', error);
      }
    };

    fetchItemDetails();
  }, [vendorId, items]);

  const updateQuantity = (menuItemId: number, change: number) => {
    const item = items.find(i => i.menuItemId === menuItemId);
    if (!item) return;
    
    if (change > 0) {
      addItem(vendorId!, item, 1);
    } else {
      if (item.quantity > 1) {
        addItem(vendorId!, item, -1);
      } else {
        removeItem(menuItemId);
      }
    }
  };

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    
    try {
      setLoading(true);
      // In a real app, this would validate the promo code
      // For now, just simulate a discount
      setPromoDiscount(500); // 500 cents = 5.00
    } catch (error) {
      console.error('Failed to apply promo:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSubtotal = () => {
    return totalCents();
  };

  const deliveryFee = 1000; // 10.00 in cents
  const subtotal = calculateSubtotal();
  const total = subtotal + deliveryFee - promoDiscount;

  const handleCheckout = () => {
    if (items.length === 0) return;
    navigation.navigate('Checkout', { vendorId });
  };

  if (!vendorId || items.length === 0) {
    return (
      <AppShell
        title="My Cart"
        onBackPress={() => navigation.goBack()}
        showBack
        onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })}
        onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })}
        onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })}
        onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
        onProfile={() => navigation.navigate('Profile')}
        onNotifications={() => navigation.navigate('Notifications')}
      >
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🛒</Text>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 8 }}>Your cart is empty</Text>
          <Text style={{ fontSize: 14, color: '#6B7280', textAlign: 'center', marginHorizontal: 40 }}>Add items from vendors to start ordering</Text>
          <Pressable 
            onPress={() => navigation.navigate('StudentStack', { screen: 'Categories' })} 
            style={{ backgroundColor: '#F97316', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, marginTop: 24 }}
          >
            <Text style={{ color: 'white', fontWeight: '700' }}>Browse Vendors</Text>
          </Pressable>
        </View>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="My Cart"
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
        {items.map((item) => {
          const details = menuItems.get(item.menuItemId);
          return (
            <View key={item.menuItemId} style={styles.cardOrange}>
              {details?.image_url ? (
                <Image source={{ uri: details.image_url }} style={styles.cardImg} />
              ) : (
                <View style={[styles.cardImg, { backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }]}>
                  <Text style={{ fontSize: 24 }}>🍽️</Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                {details?.description && <Text style={styles.cardSub}>{details.description}</Text>}
                <View style={styles.rowBetween}>
                  <Text style={styles.priceWhite}>₦{(item.unitPriceCents / 100).toFixed(2)}</Text>
                  <View style={styles.qtyWrap}>
                    <Pressable style={styles.qtyBtn} onPress={() => updateQuantity(item.menuItemId, -1)}>
                      <Text style={styles.qtyBtnText}>−</Text>
                    </Pressable>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <Pressable style={[styles.qtyBtn, styles.qtyPlus]} onPress={() => updateQuantity(item.menuItemId, 1)}>
                      <Text style={[styles.qtyBtnText, styles.qtyPlusText]}>+</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
              <Pressable onPress={() => removeItem(item.menuItemId)} style={{ padding: 8 }}>
                <Text style={{ color: '#fff', fontSize: 20 }}>🗑️</Text>
              </Pressable>
            </View>
          );
        })}

        <View style={styles.promoBox}>
          <Text style={styles.promoBadge}>%</Text>
          <TextInput
            style={styles.promoField}
            placeholder="Enter Promo Code"
            placeholderTextColor="#9CA3AF"
            value={promoCode}
            onChangeText={setPromoCode}
          />
          <Pressable style={styles.applyPill} onPress={handleApplyPromo} disabled={loading}>
            <Text style={styles.applyPillText}>{loading ? '...' : 'Apply'}</Text>
          </Pressable>
        </View>

        {promoDiscount > 0 && (
          <View style={{ backgroundColor: '#D1FAE5', padding: 12, borderRadius: 12, marginVertical: 8 }}>
            <Text style={{ color: '#065F46', fontWeight: '700' }}>
              Promo applied! Discount: ₦{(promoDiscount / 100).toFixed(2)}
            </Text>
          </View>
        )}

        <View style={styles.summaryBox}>
          <View style={styles.summaryInline}>
            <Text style={styles.summaryLabelDark}>Subtotal</Text>
            <Text style={styles.summaryValueDark}>₦{(subtotal / 100).toFixed(2)}</Text>
            <Text style={{ marginHorizontal: 8, color: '#111827' }}>＋</Text>
            <Text style={styles.summaryLabelDark}>Delivery</Text>
            <Text style={styles.summaryValueDark}>₦{(deliveryFee / 100).toFixed(2)}</Text>
          </View>
          {promoDiscount > 0 && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 }}>
              <Text style={styles.summaryLabelDark}>Discount</Text>
              <Text style={{ color: '#10B981', fontWeight: '600' }}>-₦{(promoDiscount / 100).toFixed(2)}</Text>
            </View>
          )}
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRowBetween}>
            <Text style={styles.totalDark}>Total</Text>
            <Text style={styles.totalDark}>₦{(total / 100).toFixed(2)}</Text>
          </View>
        </View>

        <Pressable style={styles.checkoutCta} onPress={handleCheckout}>
          <Text style={styles.checkoutCtaText}>Proceed To Checkout</Text>
        </Pressable>
      </ScrollView>
    </AppShell>
  );
};

const styles = StyleSheet.create({
  cardOrange: { backgroundColor: '#FF6B00', borderRadius: 16, padding: 12, flexDirection: 'row', gap: 12, marginBottom: 12 },
  cardImg: { width: 74, height: 74, borderRadius: 8, backgroundColor: '#fff' },
  cardTitle: { color: '#fff', fontWeight: '700', fontSize: 16 },
  cardSub: { color: '#fff', opacity: 0.9, marginTop: 2, fontSize: 12 },
  chipsRow: { flexDirection: 'row', marginTop: 6 },
  chip: { backgroundColor: '#ffe3d1', color: '#f97316', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: 'hidden', fontSize: 12, fontWeight: '700' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  priceWhite: { color: '#fff', fontWeight: '700', fontSize: 16 },
  qtyWrap: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { backgroundColor: '#fff', width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { color: '#6b7280', fontWeight: '800', fontSize: 16 },
  qtyText: { color: '#fff', fontWeight: '700', marginHorizontal: 8 },
  qtyPlus: { backgroundColor: '#fff' },
  qtyPlusText: { color: '#f97316' },
  promoBox: { backgroundColor: '#fff', borderRadius: 16, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8, elevation: 2 },
  promoBadge: { backgroundColor: '#F3F4F6', color: '#111827', width: 36, height: 36, borderRadius: 8, textAlign: 'center', textAlignVertical: 'center', fontWeight: '700', fontSize: 16 },
  promoField: { flex: 1, color: '#111827', paddingVertical: 8 },
  applyPill: { backgroundColor: '#ffedd5', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  applyPillText: { color: '#F97316', fontWeight: '700' },
  summaryBox: { backgroundColor: '#fff', borderRadius: 16, padding: 12, marginTop: 12, elevation: 2 },
  summaryInline: { flexDirection: 'row', alignItems: 'center' },
  summaryLabelDark: { color: '#111827' },
  summaryValueDark: { color: '#111827', fontWeight: '600' },
  summaryDivider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 10 },
  summaryRowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  totalDark: { color: '#111827', fontWeight: '700', fontSize: 18 },
  checkoutCta: { backgroundColor: '#F97316', borderRadius: 20, paddingVertical: 14, alignItems: 'center', marginTop: 12 },
  checkoutCtaText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

export default Cart;
