import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, setAuthToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('pulse-token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  useEffect(() => {
    async function bootstrap() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        setUser(response.data.user);
      } catch (error) {
        localStorage.removeItem('pulse-token');
        setToken(null);
        setAuthToken(null);
      } finally {
        setLoading(false);
      }
    }

    bootstrap();
  }, [token]);

  async function login(credentials) {
    const response = await api.post('/auth/login', credentials);
    const nextToken = response.data.accessToken;
    localStorage.setItem('pulse-token', nextToken);
    setToken(nextToken);
    setUser(response.data.user);
    return response.data;
  }

  async function register(payload) {
    const response = await api.post('/auth/register', payload);
    const nextToken = response.data.accessToken;
    localStorage.setItem('pulse-token', nextToken);
    setToken(nextToken);
    setUser(response.data.user);
    return response.data;
  }

  async function logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('pulse-token');
      setToken(null);
      setUser(null);
      setAuthToken(null);
    }
  }

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(user && token),
      login,
      register,
      logout,
      setUser,
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
