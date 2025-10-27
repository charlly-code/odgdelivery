import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

type Props = {
  onHome: () => void;
  onVendors: () => void;
  onOrders: () => void;
  onProfile: () => void;
};

function Item({ label, icon, onPress }: { label: string; icon: string; onPress: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.item, pressed && styles.itemPressed]} onPress={onPress}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

export default function AppFooter({ onHome, onVendors, onOrders, onProfile }: Props) {
  return (
    <View style={styles.container}>
      <Item label="Home" icon="🏠" onPress={onHome} />
      <Item label="Vendors" icon="🍽️" onPress={onVendors} />
      <Item label="Orders" icon="🧾" onPress={onOrders} />
      <Item label="Profile" icon="👤" onPress={onProfile} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 64, flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#e5e7eb', backgroundColor: 'white', borderTopLeftRadius: 16, borderTopRightRadius: 16, elevation: 6 },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemPressed: {
    opacity: 0.8,
  },
  icon: {
    fontSize: 16,
  },
  label: {
    marginTop: 2,
    fontWeight: '600',
    color: '#111827',
    fontSize: 12,
  },
});
