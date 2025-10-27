import { Platform, NativeModules } from 'react-native';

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

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

const getBaseURL = () => {
  const envUrl = (process.env.API_URL as string | undefined)?.trim();

  if (__DEV__) {
    if (envUrl) {
      console.log('[api] Using API_URL from environment:', envUrl);
      return envUrl;
    }

            // For development, use the IP address instead of localhost
            // This allows the mobile app to connect to the server running on the computer
            const devUrl = 'http://192.168.249.205:4000';
            console.log('[api] Using development IP address:', devUrl);
            return devUrl;
  }

  const productionUrl = envUrl || 'http://192.168.249.205:4000';
  console.log('[api] Using production URL:', productionUrl);
  return productionUrl;
};

const baseURL = getBaseURL();
// eslint-disable-next-line no-console
console.log('[api] baseURL =', baseURL);

export async function apiRequest(path: string, options: RequestInit = {}) {
  const url = `${baseURL}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  try {
    // eslint-disable-next-line no-console
    console.log('[api] →', options.method || 'GET', url);
    const res = await fetch(url, { ...options, headers });

    if (!res.ok) {
      const raw = await res.text();
      let body: unknown = raw;
      try {
        body = raw ? JSON.parse(raw) : undefined;
      } catch {}
      const serverMessage = (body as any)?.message as string | undefined;
      const message = serverMessage || raw || `Request failed: ${res.status}`;
      // eslint-disable-next-line no-console
      console.warn('[api] ←', res.status, url, message);
      throw new ApiError(message, res.status, body);
    }

    // eslint-disable-next-line no-console
    console.log('[api] ←', res.status, url);
    return res.json();
  } catch (err: any) {
    const status = (err as ApiError)?.status ?? 0;
    const message = err?.message || String(err);
    // eslint-disable-next-line no-console
    console.warn('[api] ✖', url, message, status ? `(status ${status})` : '');
    
    // Provide more helpful error messages for common network issues
    if (err.name === 'TypeError' && err.message.includes('Network request failed')) {
      throw new Error(`Cannot connect to server at ${baseURL}. Please check your network connection and ensure the server is running.`);
    }
    
    throw err instanceof Error ? err : new Error(`Network error for ${url}: ${message}`);
  }
}


