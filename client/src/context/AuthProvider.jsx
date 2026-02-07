import { useState, useEffect } from 'react';
import api from '../utils/api';
import { AuthContext } from './AuthContext';

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
            const { data } = await api.get('/auth/me');
            //se obtiene datos del usuario
            setUser(data.user);
            setIsAuthenticated(true);
        } catch {
            setUser(null);
            setIsAuthenticated(false);
        } finally {
            setLoading(false);
        }
    };

    fetchUser();
  }, []);

  const login = async () => {
    try {
    const { data } = await api.get('/auth/me');
    setUser(data.user);
    setIsAuthenticated(true);
    //se retorna datos del usuario para el contexto
    return data.user;
  } catch {
    setUser(null);
    setIsAuthenticated(false);
  }
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
        <AuthContext.Provider
            value={{ user, isAuthenticated, loading, login, logout }}
        >
            {!loading && children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;
