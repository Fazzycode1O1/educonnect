import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import api from '../services/api';

const roleColors = {
  Admin: 'bg-red-100 text-red-700',
  Moderator: 'bg-yellow-100 text-yellow-700',
  Student: 'bg-blue-100 text-blue-700',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/stats')
      .then((r) => setStats(r.data.stats))
      .catch((err) => setError(err.message || 'Failed to load stats.'))
      .finally(() => setLoadingStats(false));

    api.get('/admin/users')
      .then((r) => setUsers(r.data.users))
      .catch(() => {})
      .finally(() => setLoadingUsers(false));
  }, []);

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete user.');
    }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/admin/posts/${id}`);
      alert('Post deleted.');
    } catch (err) {
      alert(err.message || 'Failed to delete post.');
    }
  };

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

      {error && <div className="mb-4"><ErrorMessage message={error} /></div>}

      {/* Stats */}
      {loadingStats ? <Loader /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <DashboardCard title="Users"       value={stats?.users       ?? '—'} icon="👥" color="blue" />
          <DashboardCard title="Communities" value={stats?.communities  ?? '—'} icon="📚" color="purple" />
          <DashboardCard title="Posts"       value={stats?.posts        ?? '—'} icon="📝" color="green" />
          <DashboardCard title="Questions"   value={stats?.questions    ?? '—'} icon="❓" color="orange" />
          <DashboardCard title="Resources"   value={stats?.resources    ?? '—'} icon="📁" color="blue" />
        </div>
      )}

      {/* Users table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-800">Manage Users</h2>
          <p className="text-xs text-gray-400 mt-0.5">{users.length} total</p>
        </div>

        {loadingUsers ? <Loader /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Name', 'Email', 'Role', 'Reputation', 'Joined', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">{u.name}</td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColors[u.role] || roleColors.Student}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">⭐ {u.reputation || 0}</td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDeleteUser(u._id, u.name)}
                        className="text-xs text-red-500 hover:text-red-700 font-medium">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400 text-sm">No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
