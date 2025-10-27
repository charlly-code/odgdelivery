import React, { useRef, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';

export default function PaystackWebView({ route, navigation }: any) {
  const { token } = useAuth();
  const { url, reference } = route.params as { url: string; reference: string };
  const [verifying, setVerifying] = useState(false);
  const webRef = useRef<WebView>(null);

  async function verifyAndClose() {
    if (!token || verifying) return;
    setVerifying(true);
    try {
      const res = await apiRequest(`/payments/verify?reference=${encodeURIComponent(reference)}`);
      // Return to checkout to show success modal
      navigation.navigate('Checkout', { paymentSuccess: res?.status === 'paid' });
    } catch {
      navigation.navigate('Checkout', { paymentSuccess: false });
    }
  }

  function onNavChange(navState: any) {
    const currentUrl: string = navState.url || '';
    if (currentUrl.includes('paystack.co/close') || currentUrl.includes('close')) {
      verifyAndClose();
    }
  }

  return (
    <View style={{ flex: 1 }}>
      {verifying && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.8)' }}>
          <ActivityIndicator />
          <Text style={{ marginTop: 8 }}>Verifying payment…</Text>
        </View>
      )}
      <WebView ref={webRef} source={{ uri: url }} onNavigationStateChange={onNavChange} />
    </View>
  );
}


