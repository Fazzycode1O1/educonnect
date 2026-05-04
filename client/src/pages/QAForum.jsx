import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import QuestionCard from '../components/QuestionCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import api from '../services/api';

function CreateQuestionForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({ communityId: '', title: '', body: '', tags: '' });
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/communities').then((res) => setCommunities(res.data.communities)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        communityId: form.communityId,
        title: form.title,
        body: form.body,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      };
      const res = await api.post('/questions', payload);
      onCreated(res.data.question);
    } catch (err) {
      setError(err.message || 'Failed to post question.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-blue-200 p-5 mb-6">
      <h3 className="font-semibold text-gray-800 mb-4">Ask a Question</h3>
      {error && <div className="mb-3"><ErrorMessage message={error} /></div>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Community</label>
          <select required value={form.communityId} onChange={(e) => setForm({ ...form, communityId: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Select a community…</option>
            {communities.map((c) => (
              <option key={c._id} value={c._id}>{c.name} ({c.courseCode})</option>
            ))}
          </select>
        </div>
        <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Question title"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <textarea required rows={3} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })}
          placeholder="Describe your question in detail…"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
          placeholder="Tags (comma separated, e.g. react,hooks)"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <div className="flex gap-2">
          <button type="submit" disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60">
            {loading ? 'Posting…' : 'Post Question'}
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

export default function QAForum() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api.get('/questions')
      .then((res) => setQuestions(res.data.questions))
      .catch((err) => setError(err.message || 'Failed to load questions.'))
      .finally(() => setLoading(false));
  }, []);

  const handleCreated = (q) => {
    setQuestions((prev) => [q, ...prev]);
    setShowForm(false);
  };

  const filtered = questions.filter((q) =>
    q.title.toLowerCase().includes(search.toLowerCase()) ||
    (q.tags || []).some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Q&A Forum</h1>
        <button onClick={() => setShowForm((v) => !v)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700">
          {showForm ? 'Cancel' : '+ Ask Question'}
        </button>
      </div>

      {showForm && <CreateQuestionForm onCreated={handleCreated} onCancel={() => setShowForm(false)} />}

      <input type="text" placeholder="Search questions or tags…" value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md border border-gray-300 rounded-lg px-4 py-2.5 text-sm mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500" />

      {loading && <Loader />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && (
        <div className="space-y-3">
          {filtered.length === 0 && <p className="text-gray-400 text-sm">No questions found.</p>}
          {filtered.map((q) => (
            <div key={q._id} onClick={() => navigate(`/questions/${q._id}`)} className="cursor-pointer">
              <QuestionCard question={q} />
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
