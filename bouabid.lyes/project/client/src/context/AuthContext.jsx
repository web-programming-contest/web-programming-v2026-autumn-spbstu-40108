import React, {createContext, useContext, useState} from 'react';
import {api} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({children}) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('gadget_hub_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authError, setAuthError] = useState(null);

  const login = async (username, password) => {
    try {
      setAuthError(null);
      const data = await api.login(username, password);
      const userData = data.user || {username};
      setUser(userData);
      localStorage.setItem('gadget_hub_user', JSON.stringify(userData));
      return {success: true};
    } catch (err) {
      setAuthError(err.message);
      return {success: false, error: err.message};
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (err) {
      console.warn('Logout api warn:', err.message);
    } finally {
      setUser(null);
      localStorage.removeItem('gadget_hub_user');
    }
  };

  const clearAuthError = () => setAuthError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        logout,
        authError,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
