// Firebase messaging disabled - using mock implementations
import { Platform } from 'react-native';
import { apiRequest } from '../api/client';

export async function requestPushPermission(): Promise<boolean> {
  // Mock implementation - always return false when Firebase is disabled
  console.log('Push notifications disabled - Firebase not configured');
  return false;
}

export async function getAndRegisterFcmToken(token: string | null): Promise<string | null> {
  // Mock implementation - return null when Firebase is disabled
  console.log('FCM token registration disabled - Firebase not configured');
  return null;
}

export function setupBackgroundHandler() {
  // Mock implementation - no-op when Firebase is disabled
  console.log('Background message handler disabled - Firebase not configured');
}


