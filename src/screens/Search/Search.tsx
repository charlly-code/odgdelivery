import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import AppShell from '../../components/AppShell';

export default function Search({ navigation }: any) {
  const [q, setQ] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [category, setCategory] = useState<string>('All');
  // placeholder demo dataset
  const all: Array<{ id: number; name: string; category: string; priceCents: number }> = [];
  const categories = useMemo(() => ['All', 'Meals', 'Groceries', 'Drinks'], []);
  const results = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const min = parseInt(minPrice || '0', 10);
    const max = parseInt(maxPrice || '0', 10);
    return all.filter(x => {
      const passQ = !ql || x.name.toLowerCase().includes(ql);
      const passC = category === 'All' || x.category === category;
      const passMin = !min || x.priceCents >= min * 100;
      const passMax = !max || x.priceCents <= max * 100;
      return passQ && passC && passMin && passMax;
    });
  }, [q, minPrice, maxPrice, category]);
  return (
    <AppShell title="Search" showFooter onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('Cart')} onFavorites={() => navigation.navigate('Profile')}>
      <View style={styles.container}>
        <TextInput placeholder="Search vendors, meals" value={q} onChangeText={setQ} style={styles.input} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 8 }}>
          {categories.map(c => (
            <TouchableOpacity key={c} onPress={() => setCategory(c)} style={[styles.chip, category === c && styles.chipActive]}>
              <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <TextInput placeholder="Min" keyboardType="number-pad" value={minPrice} onChangeText={setMinPrice} style={[styles.input, { flex: 1, marginBottom: 0 }]} />
          <TextInput placeholder="Max" keyboardType="number-pad" value={maxPrice} onChangeText={setMaxPrice} style={[styles.input, { flex: 1, marginBottom: 0 }]} />
        </View>
        <FlatList data={results} keyExtractor={(i) => String(i.id)} renderItem={({ item }) => (
          <Text>{item.name} - ${(item.priceCents/100).toFixed(2)}</Text>
        )} ListEmptyComponent={<Text style={styles.empty}>Adjust filters or search terms…</Text>} />
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white', padding: 16 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 12, padding: 12, marginBottom: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 999, backgroundColor: '#F3F4F6' },
  chipActive: { backgroundColor: '#F97316' },
  chipText: { color: '#374151', fontWeight: '700' },
  chipTextActive: { color: 'white' },
  empty: { color: '#6b7280', padding: 12 },
});
