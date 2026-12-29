import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

export interface AuthUser {
  id?: string;
  fullName?: string;
  email: string;
  role?: 'USER' | 'ADMIN' | string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  districtOrCity?: string;
}

interface LoginResponse {
  id: string;
  fullName: string;
  email: string;
  role: string;
  accessToken: string;
  tokenType: string;
  message: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken === 'mock-dev-token') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setLoading(false);
      return;
    }

    if (savedToken) setToken(savedToken);
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const saveSession = (newToken: string, newUser: AuthUser) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const login = async (payload: LoginPayload) => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    const res = await api.post<LoginResponse>('/api/auth/login', payload);
    const data = res.data;

    if (!data?.accessToken) {
      throw new Error('Login succeeded but no accessToken was returned.');
    }

    saveSession(data.accessToken, {
      id: data.id,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    });
  };

  const register = async (payload: RegisterPayload) => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    await api.post('/api/auth/register', payload);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}