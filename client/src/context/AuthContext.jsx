import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { connectSocket, disconnectSocket, getSocket } from '../services/socket';

const AuthContext = createContext(null);

const USER_KEY = 'ec_user';
const TOKEN_KEY = 'ec_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  // On mount: verify stored token, then connect socket
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setLoading(false); return; }

    api.get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
        _initSocket(token, res.data.user._id);
      })
      .catch(() => {
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => setLoading(false));
  }, []);

  const _initSocket = (token, userId) => {
    const s = connectSocket(token);

    // Join personal room so server can push notifications directly
    s.emit('joinRoom', userId);

    // Increment badge on incoming notification
    s.off('notification');
    s.on('notification', () => setUnreadCount((n) => n + 1));
  };

  const _persist = (userData, token) => {
    setUser(userData);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    if (token) localStorage.setItem(TOKEN_KEY, token);
  };

  const _clear = () => {
    setUser(null);
    setUnreadCount(0);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
  };

  const loginUser = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    _persist(res.data.user, res.data.token);
    _initSocket(res.data.token, res.data.user._id);
    return res.data.user;
  };

  const registerUser = async (formData) => {
    const res = await api.post('/auth/register', formData);
    _persist(res.data.user, res.data.token);
    _initSocket(res.data.token, res.data.user._id);
    return res.data.user;
  };

  const logoutUser = async () => {
    try { await api.post('/auth/logout'); } catch { /* ignore if offline */ }
    disconnectSocket();
    _clear();
  };

  const getCurrentUser = async () => {
    const res = await api.get('/auth/me');
    setUser(res.data.user);
    localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
    return res.data.user;
  };

  const clearUnread = () => setUnreadCount(0);

  return (
    <AuthContext.Provider value={{ user, loading, unreadCount, clearUnread, loginUser, registerUser, logoutUser, getCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
