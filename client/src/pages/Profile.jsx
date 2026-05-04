import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Profile() {
  const { user, getCurrentUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    university: user?.university || '',
    department: user?.department || '',
    bio: user?.bio || '',
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  if (!user) return null;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');
    try {
      await api.put('/users/profile', form);
      await getCurrentUser();
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">My Profile</h1>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-5 mb-6">
            <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-3xl font-bold">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">{user.name}</h2>
              <p className="text-sm text-gray-500">{user.email}</p>
              <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">{user.role}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-gray-400">University</p><p className="font-medium text-gray-700">{user.university || '—'}</p></div>
            <div><p className="text-gray-400">Department</p><p className="font-medium text-gray-700">{user.department || '—'}</p></div>
            <div><p className="text-gray-400">Reputation</p><p className="font-medium text-gray-700">⭐ {user.reputation || 0} pts</p></div>
            <div><p className="text-gray-400">Bio</p><p className="font-medium text-gray-700">{user.bio || '—'}</p></div>
          </div>

          {user.badges?.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-400 mb-2">Badges</p>
              <div className="flex flex-wrap gap-2">
                {user.badges.map((b) => (
                  <span key={b._id} title={b.name} className="text-xl">{b.icon}</span>
                ))}
              </div>
            </div>
          )}

          {user.skills?.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-400 mb-2">Skills</p>
              <div className="flex flex-wrap gap-2">
                {user.skills.map((s) => <span key={s} className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full">{s}</span>)}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Edit Profile</h3>

          {success && <p className="text-sm text-green-600 bg-green-50 rounded-lg px-3 py-2 mb-4">{success}</p>}
          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">{error}</p>}

          <form onSubmit={handleSave} className="space-y-4">
            {[['Name', 'name'], ['University', 'university'], ['Department', 'department']].map(([label, name]) => (
              <div key={name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input value={form[name]} name={name} onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea value={form.bio} name="bio" onChange={handleChange} rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <button type="submit" disabled={saving}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors">
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
