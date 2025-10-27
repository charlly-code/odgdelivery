import { io, Socket } from 'socket.io-client';
import { Platform, NativeModules } from 'react-native';

let socket: Socket | null = null;

function getDevHostFromBundle(): string | null {
  try {
    const scriptURL: string | undefined = (NativeModules as any)?.SourceCode?.scriptURL;
    if (!scriptURL) return null;
    const match = scriptURL.match(/^https?:\/\/([^/:]+)(?::\d+)?\//i);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

function getSocketBaseURL(): string {
  if (__DEV__) {
    if (Platform.OS === 'android') {
      const host = getDevHostFromBundle();
      if (host && host !== 'localhost' && host !== '127.0.0.1') return `http://${host}:4000`;
      return 'http://localhost:4000';
    }
    return 'http://localhost:4000';
  }
  return process.env.API_URL || 'http://192.168.244.206:4000';
}

export function getSocket(baseUrl?: string): Socket {
  if (socket) return socket;
  const url = baseUrl || getSocketBaseURL();
  socket = io(url, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
  socket.on('connect', () => console.log('[socket] connected', socket?.id));
  socket.on('disconnect', (reason) => console.log('[socket] disconnected', reason));
  socket.on('connect_error', (err) => console.warn('[socket] error', err?.message));
  return socket;
}

export function joinUserRoom(userId: string) {
  socket?.emit('join', { userId });
}

export function subscribeToMessages(handler: (msg: any) => void) {
  socket?.on('message', handler);
  return () => socket?.off('message', handler);
}

export function subscribeToNotifications(handler: (notif: any) => void) {
  socket?.on('notification', handler);
  return () => socket?.off('notification', handler);
}

// Subscribe to order status updates
export function subscribeToOrderStatus(orderId: number, handler: (data: any) => void) {
  socket?.emit('join-order', orderId);
  socket?.on('order-status-changed', handler);
  return () => {
    socket?.off('order-status-changed', handler);
  };
}

// Subscribe to driver location updates
export function subscribeToDriverLocation(orderId: number, handler: (data: any) => void) {
  socket?.on('driver-location-updated', handler);
  return () => socket?.off('driver-location-updated', handler);
}

// Update driver location (for riders)
export function updateDriverLocation(orderId: number | null, latitude: number, longitude: number) {
  socket?.emit('driver-location-update', { orderId, latitude, longitude });
}

// Subscribe to new orders (for riders)
export function subscribeToNewOrders(handler: (order: any) => void) {
  socket?.on('new-order', handler);
  return () => socket?.off('new-order', handler);
}

// Subscribe to order updates (for students)
export function subscribeToOrderUpdates(userId: number, handler: (order: any) => void) {
  socket?.emit('join-user-room', userId);
  socket?.on('order-updated', handler);
  return () => socket?.off('order-updated', handler);
}