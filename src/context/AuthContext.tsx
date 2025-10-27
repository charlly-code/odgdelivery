import React, { createContext, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import { getAndRegisterFcmToken, requestPushPermission } from '../notifications/fcm';

type Role = 'student' | 'rider' | null;

type AuthState = {
  token: string | null;
  role: Role;
  isVerified?: boolean;
};

type AuthContextValue = AuthState & {
  signup: (input: { name: string; email: string; phone: string; password: string; agreedToTerms: boolean }) => Promise<void>;
  login: (emailOrPhone: string, password: string) => Promise<void>;
  selectRole: (role: Exclude<Role, null>) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ token: null, role: null });

  async function refreshMe(token: string) {
    const res = await apiRequest('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
    setState(s => ({ ...s, role: (res.role as Role) ?? null, isVerified: !!res.isVerified }));
  }

  const value = useMemo<AuthContextValue>(() => ({
    ...state,
    async signup(input) {
      await apiRequest('/auth/signup', { method: 'POST', body: JSON.stringify(input) });
    },
    async login(emailOrPhone, password) {
      const res = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ emailOrPhone, password }) });
      setState({ token: res.token, role: (res.role as Role) ?? null, isVerified: !!res.isVerified });
      try { await refreshMe(res.token); } catch {}
      try {
        const granted = await requestPushPermission();
        if (granted) await getAndRegisterFcmToken(res.token);
      } catch {}
    },
    async selectRole(role) {
      if (!state.token) throw new Error('Not authenticated');
      const res = await apiRequest('/auth/select-role', {
        method: 'POST',
        headers: { Authorization: `Bearer ${state.token}` },
        body: JSON.stringify({ role }),
      });
      setState(s => ({ ...s, role: res.role, token: res.token }));
      try { await refreshMe(res.token); } catch {}
    },
    logout() { setState({ token: null, role: null }); },
  }), [state]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}


