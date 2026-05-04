import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import api from '../services/api';

const Section = ({ title, items, renderItem, emptyMsg }) => {
  if (items.length === 0) return null;
  return (
    <div className="mb-6">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        {title} <span className="text-gray-400">({items.length})</span>
      </h2>
      <div className="space-y-2">{items.map(renderItem)}</div>
    </div>
  );
};

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [input, setInput] = useState(searchParams.get('query') || '');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runSearch = (q) => {
    if (!q || q.trim().length < 2) return;
    setLoading(true);
    setError('');
    api.get(`/search?query=${encodeURIComponent(q.trim())}`)
      .then((r) => setResults(r.data.results))
      .catch((err) => setError(err.message || 'Search failed.'))
      .finally(() => setLoading(false));
  };

  // Run search when ?query= param changes
  useEffect(() => {
    const q = searchParams.get('query');
    if (q) { setInput(q); runSearch(q); }
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setSearchParams({ query: input.trim() });
  };

  const total = results
    ? Object.values(results).reduce((s, arr) => s + arr.length, 0)
    : 0;

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Search</h1>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-6 max-w-xl">
        <input value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Search users, communities, posts, questions, resources…"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button type="submit"
          className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700">
          Search
        </button>
      </form>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} />}

      {results && !loading && (
        <>
          <p className="text-sm text-gray-500 mb-5">
            {total} result{total !== 1 ? 's' : ''} for <strong>"{searchParams.get('query')}"</strong>
          </p>

          {total === 0 && <p className="text-gray-400 text-sm">No results found.</p>}

          <Section title="Users" items={results.users} renderItem={(u) => (
            <div key={u._id} className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                {u.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-800">{u.name}</p>
                <p className="text-xs text-gray-400">{u.university || ''} {u.department ? `· ${u.department}` : ''}</p>
              </div>
            </div>
          )} />

          <Section title="Communities" items={results.communities} renderItem={(c) => (
            <Link key={c._id} to={`/communities/${c._id}`}
              className="block bg-white rounded-xl border border-gray-200 px-4 py-3 hover:shadow-sm transition-shadow">
              <p className="text-sm font-medium text-gray-800">{c.name}</p>
              <p className="text-xs text-blue-600">{c.courseCode}</p>
              {c.description && <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{c.description}</p>}
            </Link>
          )} />

          <Section title="Posts" items={results.posts} renderItem={(p) => (
            <div key={p._id} className="bg-white rounded-xl border border-gray-200 px-4 py-3">
              <p className="text-sm font-medium text-gray-800">{p.title}</p>
              <p className="text-xs text-gray-400 mt-0.5">by {p.authorId?.name || 'Unknown'} · {p.type}</p>
            </div>
          )} />

          <Section title="Questions" items={results.questions} renderItem={(q) => (
            <Link key={q._id} to={`/questions/${q._id}`}
              className="block bg-white rounded-xl border border-gray-200 px-4 py-3 hover:shadow-sm transition-shadow">
              <p className="text-sm font-medium text-gray-800">{q.title}</p>
              <div className="flex gap-1 mt-1">
                {q.tags?.map((t) => (
                  <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            </Link>
          )} />

          <Section title="Resources" items={results.resources} renderItem={(r) => (
            <div key={r._id} className="bg-white rounded-xl border border-gray-200 px-4 py-3">
              <p className="text-sm font-medium text-gray-800">{r.title}</p>
              <p className="text-xs text-gray-400 mt-0.5">by {r.uploaderId?.name || 'Unknown'}</p>
            </div>
          )} />
        </>
      )}
    </DashboardLayout>
  );
}
