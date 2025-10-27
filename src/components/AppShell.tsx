import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import AppHeader from './AppHeader';
import AppFooter from './AppFooter';

type Props = {
  title?: string;
  avatarUri?: string | null;
  onBackPress?: () => void;
  showBack?: boolean;
  onAvatarPress?: () => void;
  onBellPress?: () => void;
  children: React.ReactNode;
  onHome?: () => void;
  onVendors?: () => void;
  onOrders?: () => void;
  onFavorites?: () => void;
  onProfile?: () => void;
  onNotifications?: () => void;
  showFooter?: boolean;
};

export default function AppShell({ title, avatarUri, onBackPress, showBack, onAvatarPress, onBellPress, children, onHome, onVendors, onOrders, onFavorites, onProfile, onNotifications, showFooter = true }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <View style={styles.container}>
      <AppHeader 
        title={title}
        avatarUri={avatarUri}
        onMenuPress={() => setMenuOpen(v => !v)}
        onBackPress={onBackPress}
        showBack={showBack}
        onAvatarPress={onAvatarPress}
        onBellPress={onBellPress}
        onSearchSubmit={() => onNotifications && onNotifications()}
        onSettingsPress={() => onNotifications && onNotifications()}
      />
      <View style={styles.content}>{children}</View>
      {showFooter && (
        <AppFooter onHome={onHome!} onVendors={onVendors!} onOrders={onOrders!} onProfile={onProfile!} />
      )}

      {menuOpen && (
        <Pressable style={styles.menuOverlay} onPress={() => setMenuOpen(false)}>
          <View style={styles.menu}>
            <Pressable style={styles.menuItem} onPress={onProfile}><Text style={styles.menuText}>Profile</Text></Pressable>
            <Pressable style={styles.menuItem} onPress={onNotifications}><Text style={styles.menuText}>Notifications</Text></Pressable>
            <Pressable style={styles.menuItem} onPress={() => setMenuOpen(false)}><Text style={styles.menuText}>Close</Text></Pressable>
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { flex: 1 },
  menuOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.2)', alignItems: 'flex-end' },
  menu: { backgroundColor: 'white', borderRadius: 12, margin: 12, paddingVertical: 8, minWidth: 160, elevation: 3 },
  menuItem: { paddingVertical: 12, paddingHorizontal: 16 },
  menuText: { fontWeight: '600', color: '#111827' },
});
