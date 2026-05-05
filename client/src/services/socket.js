import { io } from 'socket.io-client';

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL?.trim() ||
  (import.meta.env.PROD
    ? 'https://educonnect-backend-mb8p.onrender.com'
    : 'http://localhost:5000');

let socket = null;

export const connectSocket = (token) => {
  if (socket?.connected) return socket;

  socket = io(SOCKET_URL, {
    auth: { token },
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => console.log('[socket] connected:', socket.id));
  socket.on('connect_error', (err) => console.warn('[socket] connection error:', err.message));
  socket.on('disconnect', (reason) => console.log('[socket] disconnected:', reason));

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;
