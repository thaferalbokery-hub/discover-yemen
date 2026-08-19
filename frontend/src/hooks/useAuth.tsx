import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, client, AppRole } from '@/lib/api';

type AuthUser = {
  id?: string;
  email?: string;
  name?: string;
  [key: string]: unknown;
};

export type RoleName = 'Admin' | 'GovernorateManager' | 'Tourist';

type AuthContextValue = {
  status: 'loading' | 'authenticated' | 'anonymous';
  user: AuthUser | null;
  role: RoleName;
  managedGovernorateId: number | null;
  isAdmin: boolean;
  isManager: boolean;
  login: () => void;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'authenticated' | 'anonymous'>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [role, setRole] = useState<RoleName>('Tourist');
  const [managedGovernorateId, setManagedGovernorateId] = useState<number | null>(null);

  const loadRole = useCallback(async (email?: string) => {
    if (!email) return;
    try {
      const rows = await api.queryPublic<AppRole>('app_roles', {
        query: { user_email: email, is_active: true },
        limit: 5,
      });
      if (rows.length > 0) {
        setRole(rows[0].role);
        setManagedGovernorateId(rows[0].governorate_id ?? null);
      } else {
        setRole('Tourist');
        setManagedGovernorateId(null);
      }
    } catch {
      setRole('Tourist');
      setManagedGovernorateId(null);
    }
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const response = await client.auth.me();
      const currentUser = response?.data as AuthUser | undefined;
      if (currentUser) {
        setUser(currentUser);
        setStatus('authenticated');
        await loadRole(currentUser.email as string | undefined);
        return;
      }
      setStatus('anonymous');
    } catch {
      setStatus('anonymous');
    }
  }, [loadRole]);

  useEffect(() => {
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(() => {
    client.auth.toLogin();
  }, []);

  const logout = useCallback(async () => {
    try {
      await client.auth.logout();
    } finally {
      setUser(null);
      setRole('Tourist');
      setManagedGovernorateId(null);
      setStatus('anonymous');
      window.location.href = '/';
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      role,
      managedGovernorateId,
      isAdmin: status === 'authenticated' && role === 'Admin',
      isManager: status === 'authenticated' && role === 'GovernorateManager',
      login,
      logout,
      refresh: checkAuth,
    }),
    [status, user, role, managedGovernorateId, login, logout, checkAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth يجب أن يُستخدم داخل AuthProvider');
  return ctx;
}