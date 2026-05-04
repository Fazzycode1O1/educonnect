import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';
import api from '../services/api';

const typeColors = {
  reply:   'bg-blue-100 text-blue-600',
  badge:   'bg-yellow-100 text-yellow-600',
  info:    'bg-gray-100 text-gray-600',
  success: 'bg-green-100 text-green-600',
  warning: 'bg-orange-100 text-orange-600',
};
const typeIcons = {
  reply:   '💬',
  badge:   '🏅',
  info:    '📢',
  success: '👍',
  warning: '⚠️',
};

const fmtDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString();
};

export default function Notifications() {
  const { clearUnread } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [markingAll, setMarkingAll] = useState(false);

  // Fetch on mount + clear badge
  useEffect(() => {
    api.get('/notifications')
      .then((r) => {
        setNotifications(r.data.notifications);
        clearUnread();
      })
      .catch((err) => setError(err.message || 'Failed to load notifications.'))
      .finally(() => setLoading(false));
  }, []);

  // Real-time: prepend incoming notification
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onNotification = (notif) => {
      setNotifications((prev) => [notif, ...prev]);
    };

    socket.on('notification', onNotification);
    return () => socket.off('notification', onNotification);
  }, []);

  const handleMarkOne = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => n._id === id ? { ...n, isRead: true } : n)
      );
    } catch { /* silent */ }
  };

  const handleMarkAll = async () => {
    setMarkingAll(true);
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      clearUnread();
    } catch (err) {
      alert(err.message || 'Failed to mark all as read.');
    } finally {
      setMarkingAll(false);
    }
  };

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
          {unread > 0 && <p className="text-sm text-gray-400 mt-0.5">{unread} unread</p>}
        </div>
        {unread > 0 && (
          <button onClick={handleMarkAll} disabled={markingAll}
            className="text-sm text-blue-600 hover:underline disabled:opacity-60">
            {markingAll ? 'Marking…' : 'Mark all as read'}
          </button>
        )}
      </div>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && (
        <div className="space-y-3 max-w-2xl">
          {notifications.length === 0 && (
            <p className="text-sm text-gray-400">No notifications yet.</p>
          )}
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.isRead && handleMarkOne(n._id)}
              className={`flex items-start gap-4 bg-white rounded-xl border p-4 transition-colors
                ${!n.isRead ? 'border-blue-200 cursor-pointer hover:bg-blue-50' : 'border-gray-200'}`}>

              <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 ${typeColors[n.type] || typeColors.info}`}>
                {typeIcons[n.type] || typeIcons.info}
              </div>

              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.isRead ? 'font-medium text-gray-800' : 'text-gray-600'}`}>
                  {n.message}
                </p>
                {n.link && (
                  <a href={n.link} className="text-xs text-blue-600 hover:underline mt-0.5 block">View →</a>
                )}
                <p className="text-xs text-gray-400 mt-1">{fmtDate(n.createdAt)}</p>
              </div>

              {!n.isRead && <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 shrink-0" />}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
