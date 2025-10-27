import React from 'react';
import { View, Text, StyleSheet, Pressable, Image, ScrollView } from 'react-native';
import AppShell from '../../components/AppShell';

type Props = { navigation: any; route: { params?: { id?: number; name?: string } } };

export default function CategoryDetail({ navigation, route }: Props) {
  const categoryName = route?.params?.name || 'Category';

  const items = [
    { id: 1, name: `${categoryName} Special 1`, desc: 'Tasty and fresh with premium ingredients.', rating: 4.8, cal: 520, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAz1suhpqdTbg6t3MZ5ICVV_ASaTV3j7C48eQ8HEKYX66P62s86oy29lc-PoAr0iKH8px1R-xmJBBE2RIEYeOIDuDpKNwcIZnNBQoK9z2Ams7UdI1omQU2Lkf4NL8u2N2_oysOWwR_mIal0F7kyEjO8__-vhRJ2twkbFQ9H5G_LTsMemqQEsZ249IvgafvVPzJSa4_6xmccaDpt3-hMnDkgejdoBJdvDUPcbv1fmnwuNjSQMzZqbVRsrl94Xz8_adwR_BPIth5Pxzs0' },
    { id: 2, name: `${categoryName} Special 2`, desc: 'Customer favorite, rich and satisfying.', rating: 4.6, cal: 610, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCmn7_owXdeBo8flDDkSO45Z7FBI64WFYOc6-r6-39zJRBvRiu2MsoWavdmU5GSrIL_qitnURhk1SgO8_iTOtXLIHnjGpoAlf_05zUAwj4NLMXSGjbKGbpMr1CHjQRrp5RrDZ4dCc27S9pQ60rLtCUG5rYjyOVPTsp2FB1I3bZrA8nRcgcEH9NRJDm1iEhFsZuftqr4ZFnlZ-jeLTCbipKA3DnHnazbsGgURxV13BjweRSfTqQFSGMoLhBrL5t2kIpIHc0Y6xMY__qa' },
    { id: 3, name: `${categoryName} Special 3`, desc: 'Light, fresh, and nutritious.', rating: 4.7, cal: 430, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDYQ21tRkKKMzPGk6R1b-H4XmJUP0-xUGHcVzbZByWLzXYw8t7Rgw-yWWmsTDjKXx9kfi72WSj0dZGAP4SGtjAgm2wHS1n_5FkbDRdA-1lZnMjl6Z4DY8aDi7mtjGtAnHbhET08ri-4o6Re4RASu5sodPYLbNI1MtAkMRHywU0pxguJnmYhsUchJkJ--4Vw2hPWNgE714e_6fgkYE1QP8YMLMiKbx_Jk7QpWHVPdDdkyk4D2jQI2pM8eJGXVvU2OUpX0MR5KdbyDumv' },
  ];

  return (
    <AppShell
      title={categoryName}
      onBackPress={() => navigation.goBack()}
      showBack
      onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })}
      onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })}
      onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })}
      onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
      onProfile={() => navigation.navigate('Profile')}
      onNotifications={() => navigation.navigate('Notifications')}
    >
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {items.map((item) => (
          <View key={item.id} style={styles.card}>
            <Image source={{ uri: item.img }} style={styles.cardImage} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text>🤍</Text>
              </View>
              <Text style={styles.cardDesc}>{item.desc}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                <Text>⭐ {item.rating.toFixed(1)}</Text>
                <Text style={{ marginLeft: 12 }}>🔥 {item.cal} C</Text>
              </View>
              <View style={{ alignItems: 'flex-end', marginTop: 8 }}>
                <Pressable style={styles.addBtn} onPress={() => navigation.navigate('StudentStack', { screen: 'Cart' })}>
                  <Text style={styles.addBtnText}>add</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 12, elevation: 2, flexDirection: 'row', gap: 12, marginBottom: 12 },
  cardImage: { width: 96, height: 96, borderRadius: 12, backgroundColor: '#f3f4f6' },
  cardTitle: { fontWeight: '700', color: '#111827' },
  cardDesc: { color: '#6B7280', marginTop: 4 },
  addBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12 },
  addBtnText: { color: '#FF6B00', fontWeight: '700' },
});


