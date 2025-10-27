import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import AppShell from '../../components/AppShell';
import { apiRequest } from '../../api/client';
import { getSocket } from '../../realtime/socket';

export default function Notifications({ navigation }: any) {
  const [items, setItems] = useState<Array<{ id: number; title: string; body: string; unread?: boolean; time?: string }>>([]);
  const markAllRead = () => setItems(is => is.map(i => ({ ...i, unread: false })));

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiRequest('/notify/mine');
        if (mounted) setItems((res as any[]).map(r => ({ ...r, unread: !r.read_at })));
      } catch {}
    })();
    const s = getSocket();
    const onMsg = (payload: any) => {
      if (payload?.notification) {
        setItems(is => [{ id: Date.now(), title: payload.notification.title, body: payload.notification.body, unread: true }, ...is]);
      }
    };
    s.on('notification', onMsg);
    return () => { mounted = false; s.off('notification', onMsg); };
  }, []);

  return (
    <AppShell title="Notifications" showFooter onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('Cart')} onFavorites={() => navigation.navigate('Profile')}>
      <View style={styles.container}>
        <View style={styles.header}> 
          <Text style={styles.title}>Notifications</Text>
          <Pressable onPress={markAllRead}><Text style={styles.link}>Mark all read</Text></Pressable>
        </View>
        <FlatList
          data={items}
          keyExtractor={i => String(i.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={[styles.row, item.unread && styles.rowUnread]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.itemTitle, item.unread && styles.itemTitleUnread]}>{item.title}</Text>
                <Text style={styles.itemBody}>{item.body}</Text>
              </View>
              <Text style={styles.time}>{item.time}</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No notifications</Text>}
        />
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  header: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '700' },
  link: { color: '#0ea5e9', fontWeight: '700' },
  list: { },
  row: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#e5e7eb' },
  rowUnread: { backgroundColor: '#f0f9ff' },
  itemTitle: { fontWeight: '700' },
  itemTitleUnread: { color: '#0c4a6e' },
  itemBody: { color: '#6b7280', marginTop: 2 },
  time: { color: '#6b7280', marginLeft: 8 },
  empty: { textAlign: 'center', padding: 24, color: '#6b7280' },
});


