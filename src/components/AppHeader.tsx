import React from 'react';
import { View, Text, Image, Pressable, StyleSheet, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  title?: string;
  onMenuPress?: () => void;
  onAvatarPress?: () => void;
  onBackPress?: () => void;
  onBellPress?: () => void;
  showBack?: boolean;
  avatarUri?: string | null;
  onSearchSubmit?: (query: string) => void;
  onSettingsPress?: () => void;
};

export default function AppHeader({ title = 'Home', onMenuPress, onAvatarPress, onBackPress, onBellPress, showBack, avatarUri, onSearchSubmit, onSettingsPress }: Props) {
  const insets = useSafeAreaInsets();
  const topPad = Math.max(8, insets.top);
  const [query, setQuery] = React.useState('');
  return (
    <View style={[styles.container, { paddingTop: topPad }]}> 
      <View style={styles.row}>
        <Pressable onPress={showBack ? onBackPress : onMenuPress} style={styles.iconBtn}>
          <Text style={styles.iconText}>{showBack ? '‹' : '☰'}</Text>
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Pressable onPress={onBellPress} style={styles.iconBtn}>
          <Text style={styles.iconText}>🔔</Text>
        </Pressable>
        <Pressable onPress={onAvatarPress} style={styles.avatarWrap}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitials}>AB</Text>
            </View>
          )}
        </Pressable>
      </View>
      <View style={styles.searchRow}>
        <View style={styles.searchInput}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => onSearchSubmit && onSearchSubmit(query)}
            placeholder="Search"
            placeholderTextColor="#6b7280"
            style={{ flex: 1, color: '#111827' }}
            returnKeyType="search"
          />
        </View>
        <Pressable style={styles.pill} onPress={onSettingsPress}><Text>⚙️</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 12, backgroundColor: '#F5F5F5' },
  row: { flexDirection: 'row', alignItems: 'center' },
  title: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  iconText: { color: '#111827', fontSize: 18, fontWeight: '700' },
  avatarWrap: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb' },
  avatarFallback: { backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb' },
  avatarInitials: { color: '#111827', fontWeight: '700', fontSize: 12 },
  searchRow: { flexDirection: 'row', gap: 8, paddingBottom: 8 },
  searchInput: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 12, paddingHorizontal: 10, height: 40 },
  searchIcon: { color: '#6b7280', marginRight: 6 },
  searchPlaceholder: { color: '#6b7280' },
  pill: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db', alignItems: 'center', justifyContent: 'center' },
});
