import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';
import AppShell from '../../components/AppShell';
import { getSocket } from '../../realtime/socket';

export default function Chat({ navigation }: any) {
  const [messages, setMessages] = useState<{ id: string; text: string; mine?: boolean }[]>([]);
  const [input, setInput] = useState('');
  const socketRef = useRef<any>(null);

  useEffect(() => {
    const s = getSocket();
    socketRef.current = s;
    const room = 'support:me';
    s.emit('join', room);
    const onMsg = (payload: { room?: string; body?: string; senderId?: number }) => {
      if (payload?.body) {
        setMessages(ms => [...ms, { id: String(Date.now()), text: payload.body }]);
      }
    };
    s.on('message', onMsg);
    return () => { s.off('message', onMsg); };
  }, []);

  function send() {
    if (!input.trim()) return;
    setMessages(ms => [...ms, { id: String(Date.now()), text: input, mine: true }]);
    socketRef.current?.emit('message', { room: 'support:me', senderId: 0, body: input });
    setInput('');
  }

  return (
    <AppShell title="Support Chat" showFooter onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}>
      <View style={styles.container}>
        <FlatList data={messages} keyExtractor={m => m.id} contentContainerStyle={styles.list} renderItem={({ item }) => (
          <View style={[styles.bubble, item.mine ? styles.mine : styles.theirs]}><Text style={styles.bubbleText}>{item.text}</Text></View>
        )} ListEmptyComponent={<Text style={styles.empty}>Start a conversation…</Text>} />
        <View style={styles.inputRow}>
          <TextInput placeholder="Type a message" value={input} onChangeText={setInput} style={styles.input} />
          <Pressable onPress={send} style={styles.send}><Text style={styles.sendText}>Send</Text></Pressable>
        </View>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  list: { padding: 16 },
  bubble: { padding: 12, borderRadius: 14, marginBottom: 8, maxWidth: '75%' },
  mine: { backgroundColor: '#0ea5e9', marginLeft: 'auto' },
  theirs: { backgroundColor: '#f3f4f6', marginRight: 'auto' },
  bubbleText: { color: 'white' },
  empty: { textAlign: 'center', color: '#6b7280', padding: 24 },
  inputRow: { flexDirection: 'row', padding: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#e5e7eb' },
  input: { flex: 1, borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  send: { marginLeft: 8, backgroundColor: '#0ea5e9', borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' },
  sendText: { color: 'white', fontWeight: '700' },
});
