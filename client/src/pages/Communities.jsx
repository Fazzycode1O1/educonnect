import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import CommunityCard from '../components/CommunityCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import api from '../services/api';

function CreateCommunityForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({ name: '', courseCode: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/communities', form);
      onCreated(res.data.community);
    } catch (err) {
      setError(err.message || 'Failed to create community.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-blue-200 p-5 mb-6">
      <h3 className="font-semibold text-gray-800 mb-4">Create New Community</h3>
      {error && <div className="mb-3"><ErrorMessage message={error} /></div>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Community Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Web Engineering"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Course Code</label>
            <input required value={form.courseCode} onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
              placeholder="e.g. CS-301"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What is this community about?"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60">
            {loading ? 'Creating…' : 'Create'}
          </button>
          <button type="button" onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 border border-gray-300 hover:bg-gray-50">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Communities() {
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api.get('/communities')
      .then((res) => setCommunities(res.data.communities))
      .catch((err) => setError(err.message || 'Failed to load communities.'))
      .finally(() => setLoading(false));
  }, []);

  const handleCreated = (newCommunity) => {
    setCommunities((prev) => [newCommunity, ...prev]);
    setShowForm(false);
  };

  const filtered = communities.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) ||
           c.courseCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Communities</h1>
        <button onClick={() => setShowForm((v) => !v)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700">
          {showForm ? 'Cancel' : '+ New Community'}
        </button>
      </div>

      {showForm && <CreateCommunityForm onCreated={handleCreated} onCancel={() => setShowForm(false)} />}

      <input type="text" placeholder="Search by name or course code…" value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md border border-gray-300 rounded-lg px-4 py-2.5 text-sm mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500" />

      {loading && <Loader />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.length ? filtered.map((c) => <CommunityCard key={c._id} community={c} />) : (
            <p className="text-gray-400 text-sm col-span-3">No communities found.</p>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
