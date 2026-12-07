import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken, setUnauthorizedHandler } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setStoredToken(null);
      setUser(null);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    async function restore() {
      const token = getStoredToken();
      if (!token) {
        if (mounted) setLoading(false);
        return;
      }
      try {
        const res = await api.me();
        if (mounted) setUser(res.user || null);
      } catch {
        setStoredToken(null);
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    restore();
    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (email, senha) => {
    const res = await api.login(email, senha);
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await api.register(payload);
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const applySession = useCallback((res) => {
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const createChurch = useCallback(
    async (nome) => applySession(await api.createChurch(nome)),
    [applySession]
  );

  const joinChurch = useCallback(
    async (code) => applySession(await api.joinChurch(code)),
    [applySession]
  );

  const isTesoureira = user?.role === 'tesoureira';
  const isFechamento = user?.role === 'fechamento';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        createChurch,
        joinChurch,
        logout,
        isTesoureira,
        isFechamento,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
