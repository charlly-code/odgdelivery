import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator, Image } from 'react-native';
import AppShell from '../../components/AppShell';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';

interface FavoriteVendor {
  id: number;
  name: string;
  description?: string;
  image_url?: string;
  category?: string;
  favorited_at: string;
}

interface FavoriteMenuItem {
  id: number;
  name: string;
  description?: string;
  price_cents: number;
  image_url?: string;
  vendor_id: number;
  vendor_name: string;
  favorited_at: string;
}

export default function Favorites({ navigation }: any) {
  const { token } = useAuth();
  const [vendors, setVendors] = useState<FavoriteVendor[]>([]);
  const [menuItems, setMenuItems] = useState<FavoriteMenuItem[]>([]);
  const [tab, setTab] = useState<'vendors' | 'menu'>('vendors');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, [token, tab]);

  const fetchFavorites = async () => {
    if (!token) return;
    
    try {
      setLoading(true);
      if (tab === 'vendors') {
        const data = await apiRequest('/favorites/vendors', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setVendors(data as FavoriteVendor[]);
      } else {
        const data = await apiRequest('/favorites/menu-items', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMenuItems(data as FavoriteMenuItem[]);
      }
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const data = tab === 'vendors' ? vendors : menuItems;

  return (
    <AppShell
      title="Favorites"
      onBackPress={navigation.canGoBack() ? () => navigation.goBack() : undefined}
      showBack={navigation.canGoBack()}
      onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })}
      onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })}
      onOrders={() => navigation.navigate('Cart')}
      onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
      onProfile={() => navigation.navigate('Profile')}
      onNotifications={() => navigation.navigate('Notifications')}
    >
      <View style={styles.container}>
        <View style={styles.tabs}>
          <Pressable 
            style={[styles.tab, tab === 'vendors' && styles.tabActive]} 
            onPress={() => setTab('vendors')}
          >
            <Text style={[styles.tabText, tab === 'vendors' && styles.tabTextActive]}>Vendors</Text>
          </Pressable>
          <Pressable 
            style={[styles.tab, tab === 'menu' && styles.tabActive]} 
            onPress={() => setTab('menu')}
          >
            <Text style={[styles.tabText, tab === 'menu' && styles.tabTextActive]}>Menu Items</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#F97316" />
          </View>
        ) : data.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>⭐</Text>
            <Text style={styles.emptyTitle}>No favorites yet</Text>
            <Text style={styles.emptySub}>Save {tab === 'vendors' ? 'vendors' : 'meals'} for quick reordering.</Text>
            <Pressable style={styles.cta} onPress={() => navigation.navigate('StudentStack', { screen: 'Categories' })}>
              <Text style={styles.ctaText}>Browse vendors</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={data}
            keyExtractor={i => String(i.id)}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <Pressable 
                style={styles.row}
                onPress={() => {
                  if (tab === 'vendors') {
                    navigation.navigate('VendorDetail', { vendorId: (item as FavoriteVendor).id, vendorName: item.name });
                  } else {
                    const menuItem = item as FavoriteMenuItem;
                    navigation.navigate('ProductDetail', { mealId: menuItem.id, vendorId: menuItem.vendor_id });
                  }
                }}
              >
                {tab === 'vendors' ? (
                  <>
                    {(item as FavoriteVendor).image_url ? (
                      <Image source={{ uri: (item as FavoriteVendor).image_url! }} style={styles.image} />
                    ) : (
                      <View style={[styles.image, styles.imagePlaceholder]}>
                        <Text style={styles.imageIcon}>🍽️</Text>
                      </View>
                    )}
                    <View style={styles.content}>
                      <Text style={styles.name}>{item.name}</Text>
                      <Text style={styles.sub}>{formatDate((item as FavoriteVendor).favorited_at)}</Text>
                    </View>
                  </>
                ) : (
                  <>
                    {(item as FavoriteMenuItem).image_url ? (
                      <Image source={{ uri: (item as FavoriteMenuItem).image_url! }} style={styles.image} />
                    ) : (
                      <View style={[styles.image, styles.imagePlaceholder]}>
                        <Text style={styles.imageIcon}>🍽️</Text>
                      </View>
                    )}
                    <View style={styles.content}>
                      <Text style={styles.name}>{item.name}</Text>
                      <Text style={styles.sub}>{(item as FavoriteMenuItem).vendor_name}</Text>
                      <Text style={styles.price}>₦{(((item as FavoriteMenuItem).price_cents) / 100).toFixed(0)}</Text>
                    </View>
                  </>
                )}
              </Pressable>
            )}
          />
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  tabs: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: '#F1F5F9',
  },
  tabActive: {
    backgroundColor: '#F97316',
  },
  tabText: {
    fontWeight: '700',
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  list: { padding: 16 },
  row: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  imagePlaceholder: {
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageIcon: {
    fontSize: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  name: { fontWeight: '700', fontSize: 16, color: '#1F2937' },
  sub: { color: '#6b7280', marginTop: 4 },
  price: { color: '#059669', fontWeight: '700', marginTop: 4 },
  emptyWrap: { alignItems: 'center', marginTop: 40, paddingHorizontal: 32 },
  emptyIcon: { fontSize: 64 },
  emptyTitle: { fontWeight: '700', fontSize: 20, marginTop: 16, color: '#1F2937' },
  emptySub: { color: '#6b7280', marginTop: 8, textAlign: 'center' },
  cta: { marginTop: 24, backgroundColor: '#F97316', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12 },
  ctaText: { color: '#FFFFFF', fontWeight: '700' },
});


