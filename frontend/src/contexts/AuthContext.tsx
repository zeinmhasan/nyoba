import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { User, LoginResponse, RegisterResponse } from '@/types';

type AuthContextType = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, username?: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem('user');
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(false);

  const isAuthenticated = !!token;

  // Jika kamu punya helper di api.ts seperti setAuthToken/clearAuthToken, aktifkan blok ini.
  // Dengan pengetikan aman, tidak perlu ts-ignore.
  useEffect(() => {
    type ApiWithHelpers = typeof api & {
      setAuthToken?: (t: string) => void;
      clearAuthToken?: () => void;
    };
    const client = api as ApiWithHelpers;
    if (token) {
      client.setAuthToken?.(token);
    } else {
      client.clearAuthToken?.();
    }
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      // Backend: { success, data: { access_token, user } }
      const res = await api.post<LoginResponse>('/auth/login', { email, password });
      const payload = res as unknown as LoginResponse;

      const newToken = payload.data.access_token;
      const newUser = payload.data.user;

      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));

      setToken(newToken);
      setUser(newUser);

      navigate('/books');
    } catch (err: unknown) {
      if (err instanceof Error) throw err;
      throw new Error('Login failed');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const register = useCallback(async (email: string, password: string, username?: string) => {
    setLoading(true);
    try {
      await api.post<RegisterResponse>('/auth/register', { email, password, username });
      await login(email, password); // auto-login
    } catch (err: unknown) {
      if (err instanceof Error) throw err;
      throw new Error('Registration failed');
    } finally {
      setLoading(false);
    }
  }, [login]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    navigate('/auth/login');
  }, [navigate]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      isAuthenticated,
      loading,
      login,
      register,
      logout,
    }),
    [user, token, isAuthenticated, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
