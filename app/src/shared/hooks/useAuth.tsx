import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { login as loginApi } from '@/features/auth/api/authApi';
import { clearSession, getSession, saveSession } from '@/features/auth/storage/secureStorage';
import type { LoginRequest, Session } from '@/features/auth/types';
import { setUnauthorizedHandler } from '@/shared/api/apiClient';

interface AuthState {
  session: Session | null;
  loading: boolean;
  signIn: (req: LoginRequest) => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSession().then(setSession).finally(() => setLoading(false));
  }, []);

  const signOut = useCallback(async () => {
    await clearSession();
    setSession(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => void signOut());
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const signIn = useCallback(async (req: LoginRequest) => {
    const s = await loginApi(req);
    await saveSession(s);
    setSession(s);
  }, []);

  const value = useMemo(() => ({ session, loading, signIn, signOut }), [session, loading, signIn, signOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return v;
}
