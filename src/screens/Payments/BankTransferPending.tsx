import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { apiRequest } from '../../api/client';

export default function BankTransferPending({ route, navigation }: any) {
  const { reference, accountInfo } = route.params as { reference: string; accountInfo: string };
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const res = await apiRequest(`/payments/status?reference=${encodeURIComponent(reference)}`);
        if (res.status === 'paid') {
          setStatus('paid');
          clearInterval(t);
          navigation.replace('OrderTracking');
        } else if (res.status === 'failed') {
          setStatus('failed');
          clearInterval(t);
        }
      } catch {}
    }, 5000);
    return () => clearInterval(t);
  }, [reference]);

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: '700', marginBottom: 12 }}>Bank Transfer</Text>
      <Text>{accountInfo}</Text>
      <Text style={{ marginTop: 16 }}>Status: {status}</Text>
    </View>
  );
}


