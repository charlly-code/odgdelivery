import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList } from 'react-native';
import AppShell from '../../components/AppShell';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

type Address = { id: number; label: string; address_text: string; is_default: 0 | 1 };

export default function Addresses({ navigation }: any) {
  const { token } = useAuth();
  const [items, setItems] = useState<Address[]>([]);
  const [label, setLabel] = useState('');
  const [address, setAddress] = useState('');

  async function load() {
    if (!token) return;
    const res = await apiRequest('/addresses', { headers: { Authorization: `Bearer ${token}` } });
    setItems(res as Address[]);
  }

  useEffect(() => { load(); }, [token]);

  async function add() {
    if (!token) return;
    await apiRequest('/addresses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ label, address })
    });
    setLabel(''); setAddress('');
    load();
  }

  async function setDefault(id: number) {
    if (!token) return;
    await apiRequest(`/addresses/${id}/default`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } });
    load();
  }

  return (
    <AppShell
      title="Addresses"
      onBackPress={navigation?.canGoBack?.() ? () => navigation.goBack() : undefined}
      showBack={navigation?.canGoBack?.()}
      onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })}
      onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })}
      onOrders={() => navigation.navigate('Cart')}
      onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
      onProfile={() => navigation.navigate('Profile')}
      onNotifications={() => navigation.navigate('Notifications')}
    >
      <View style={{ flex: 1, padding: 16 }}>
        <FlatList
          data={items}
          keyExtractor={(i) => String(i.id)}
          ListEmptyComponent={<Text style={{ color: '#6B7280', textAlign: 'center', marginTop: 16 }}>No addresses yet</Text>}
          renderItem={({ item }) => (
            <View style={{ padding: 14, backgroundColor: '#fff', borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB', elevation: 1 }}>
              <Text style={{ fontWeight: '700', color: '#111827' }}>{item.label} {item.is_default ? '• Default' : ''}</Text>
              <Text style={{ color: '#6B7280', marginTop: 2 }}>{item.address_text}</Text>
              {!item.is_default && (
                <TouchableOpacity onPress={() => setDefault(item.id)} style={{ marginTop: 10, alignSelf: 'flex-start', backgroundColor: '#ffedd5', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10 }}>
                  <Text style={{ color: '#F97316', fontWeight: '700' }}>Set as default</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        />

        <Text style={{ fontSize: 16, fontWeight: '700', marginTop: 8, marginBottom: 8, color: '#111827' }}>Add new</Text>
        <TextInput placeholder="Label" placeholderTextColor="#9CA3AF" value={label} onChangeText={setLabel} style={{ borderWidth: 1, borderColor: '#D1D5DB', padding: 12, borderRadius: 12, marginBottom: 8, backgroundColor: '#fff' }} />
        <TextInput placeholder="Address" placeholderTextColor="#9CA3AF" value={address} onChangeText={setAddress} style={{ borderWidth: 1, borderColor: '#D1D5DB', padding: 12, borderRadius: 12, marginBottom: 8, backgroundColor: '#fff' }} />
        <TouchableOpacity onPress={add} style={{ padding: 14, backgroundColor: '#F97316', borderRadius: 12, alignItems: 'center' }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>Save</Text>
        </TouchableOpacity>
      </View>
    </AppShell>
  );
}


