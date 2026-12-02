import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axiosClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mmc_user') || 'null'); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('mmc_token')));

  useEffect(() => {
    if (!localStorage.getItem('mmc_token')) { setLoading(false); return; }
    api.get('/auth/me').then(({ data }) => {
      setUser(data.user); localStorage.setItem('mmc_user', JSON.stringify(data.user));
    }).catch(() => {
      localStorage.removeItem('mmc_token'); localStorage.removeItem('mmc_user'); localStorage.removeItem('mmc_demo_email'); setUser(null);
    }).finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('mmc_token', data.token);
    localStorage.setItem('mmc_user', JSON.stringify(data.user));
    setUser(data.user);
  };
  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('mmc_token', data.token);
    localStorage.setItem('mmc_user', JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => {
    localStorage.removeItem('mmc_token'); localStorage.removeItem('mmc_user'); localStorage.removeItem('mmc_demo_email'); setUser(null);
  };
  const value = useMemo(() => ({ user, loading, login, register, logout, refreshUser: async () => {
    const { data } = await api.get('/auth/me'); setUser(data.user); localStorage.setItem('mmc_user', JSON.stringify(data.user));
  } }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
