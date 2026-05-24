/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useState, useEffect } from 'react';
import apiClient from '../api/client';

export type UserRole = 'ADMIN' | 'CLINICIAN' | 'RECEPTIONIST';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  checkAuthSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('caretrack_token', newToken);
    localStorage.setItem('caretrack_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('caretrack_token');
    localStorage.removeItem('caretrack_user');
    setToken(null);
    setUser(null);
  }, []);

  const checkAuthSession = useCallback(async () => {
    const savedToken = localStorage.getItem('caretrack_token');
    const savedUser = localStorage.getItem('caretrack_user');

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        
        // Validate token against backend /me
        const response = await apiClient.get('/auth/me');
        if (response.data && response.data.success) {
          setUser(response.data.user);
          localStorage.setItem('caretrack_user', JSON.stringify(response.data.user));
        } else {
          logout();
        }
      } catch {
        logout();
      }
    }
    setIsLoading(false);
  }, [logout]);

  useEffect(() => {
    checkAuthSession();
  }, [checkAuthSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        checkAuthSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
