import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { User } from '../types';
import { authService } from '../services/authService';
import {
  getCurrentBaseUrl,
  initApiConfig,
  setInMemoryToken,
  setUnauthorizedHandler,
  updateApiBaseUrl,
} from '../services/api';
import { clearAuthToken, getAuthToken, saveAuthToken, storage, ONBOARDING_STORAGE_KEY } from '../utils/storage';
import { useToast } from './ToastContext';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  initializing: boolean;
  apiBaseUrl: string;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  setSession: (token: string, user: User) => Promise<void>;
  logout: (reason?: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  updateLocalUser: (partial: Partial<User>) => void;
  changeServerUrl: (url: string) => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [apiBaseUrl, setApiBaseUrl] = useState<string>(getCurrentBaseUrl());
  const { showToast } = useToast();
  const loggingOutRef = useRef(false);

  const clearSession = useCallback(async () => {
    await clearAuthToken();
    setInMemoryToken(null);
    setUser(null);
  }, []);

  const logout = useCallback(
    async (reason?: string) => {
      await clearSession();
      if (reason) showToast(reason, 'info', 4500);
    },
    [clearSession, showToast]
  );

  useEffect(() => {
    loggingOutRef.current = false;
    setUnauthorizedHandler(() => {
      if (!loggingOutRef.current) {
        loggingOutRef.current = true;
        clearSession().then(() => {
          showToast('Your session expired. Please sign in again.', 'info', 4500);
          setTimeout(() => {
            loggingOutRef.current = false;
          }, 2000);
        });
      }
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession, showToast]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await initApiConfig();
        if (cancelled) return;
        setApiBaseUrl(getCurrentBaseUrl());
        const token = await getAuthToken();
        if (token) {
          setInMemoryToken(token);
          try {
            const me = await authService.me();
            if (!cancelled) setUser(me);
          } catch (err) {
            const status = (err as { response?: { status?: number } })?.response?.status;
            if (status === 401) {
              try {
                await clearAuthToken();
              } catch {
                // ignore
              }
              setInMemoryToken(null);
            }
            if (!cancelled) setUser(null);
          }
        }
      } finally {
        if (!cancelled) setInitializing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistAuth = useCallback(async (token: string, nextUser: User) => {
    setInMemoryToken(token);
    await saveAuthToken(token);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authService.login(email.trim(), password);
      await persistAuth(res.token, res.user);
    },
    [persistAuth]
  );

  const register = useCallback(
    async (name: string, email: string, password: string, confirmPassword: string) => {
      const res = await authService.register({ name: name.trim(), email: email.trim(), password, confirmPassword });
      await persistAuth(res.token, res.user);
    },
    [persistAuth]
  );

  const refreshUser = useCallback(async () => {
    const me = await authService.me();
    setUser(me);
  }, []);

  const updateLocalUser = useCallback((partial: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : prev));
  }, []);

  const changeServerUrl = useCallback(async (url: string) => {
    const updated = await updateApiBaseUrl(url);
    setApiBaseUrl(updated);
    return updated;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      initializing,
      apiBaseUrl,
      login,
      register,
      setSession: persistAuth,
      logout,
      refreshUser,
      updateLocalUser,
      changeServerUrl,
    }),
    [user, initializing, apiBaseUrl, login, register, persistAuth, logout, refreshUser, updateLocalUser, changeServerUrl]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

export const checkOnboardingDone = () => storage.get<boolean>(ONBOARDING_STORAGE_KEY);
