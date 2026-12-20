import { createContext, useContext, useEffect, useState } from 'react';
import api, { setAuthToken, setUnauthorizedHandler } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [notice, setNotice] = useState('');

  // When the API answers 401 (expired/invalid JWT) the session is cleared in memory.
  useEffect(() => {
    setUnauthorizedHandler((message) => {
      setAuthToken(null);
      setToken(null);
      setUser(null);
      setNotice(message || 'Your session has expired, please log in again');
    });
  }, []);

  const startSession = (data) => {
    setAuthToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setNotice('');
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    startSession(data.data);
  };

  const signup = async (name, email, password) => {
    const { data } = await api.post('/auth/signup', { name, email, password });
    startSession(data.data);
  };

  const logout = (message = '') => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setNotice(message);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token),
    notice,
    clearNotice: () => setNotice(''),
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
