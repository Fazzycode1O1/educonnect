import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import api from '../services/api';

// ── helpers ────────────────────────────────────────────────────────────────
const MIME_LABELS = {
  'application/pdf': 'PDF',
  'application/msword': 'DOC',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'application/vnd.ms-powerpoint': 'PPT',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PPTX',
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/gif': 'GIF',
  'image/webp': 'WEBP',
};

const MIME_ICONS = {
  'application/pdf': '📄',
  'application/msword': '📝',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📝',
  'application/vnd.ms-powerpoint': '📊',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '📊',
};

const fileIcon = (mime) => MIME_ICONS[mime] || (mime?.startsWith('image/') ? '🖼️' : '📁');
const fileLabel = (mime) => MIME_LABELS[mime] || 'FILE';

// ── Upload form ────────────────────────────────────────────────────────────
function UploadForm({ onUploaded, onCancel }) {
  const [form, setForm] = useState({ title: '', description: '', communityId: '', tags: '' });
  const [file, setFile] = useState(null);
  const [communities, setCommunities] = useState([]);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    api.get('/communities').then((r) => setCommunities(r.data.communities)).catch(() => {});
  }, []);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!file) { setError('Please select a file.'); return; }

    const data = new FormData();
    data.append('file', file);
    data.append('title', form.title);
    data.append('description', form.description);
    data.append('communityId', form.communityId);
    data.append('tags', form.tags);

    setLoading(true);
    setProgress(0);
    try {
      const res = await api.post('/resources', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) setProgress(Math.round((e.loaded * 100) / e.total));
        },
      });
      onUploaded(res.data.resource);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-blue-200 p-5 mb-6">
      <h3 className="font-semibold text-gray-800 mb-4">Upload Resource</h3>
      {error && <div className="mb-3"><ErrorMessage message={error} /></div>}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Data Structures Lecture Notes Week 3"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Community</label>
            <select required value={form.communityId} onChange={(e) => setForm({ ...form, communityId: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select community…</option>
              {communities.map((c) => (
                <option key={c._id} value={c._id}>{c.name} ({c.courseCode})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
            <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="e.g. midterm,notes,cs201"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description of the resource…"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">File</label>
            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-lg px-4 py-6 text-center cursor-pointer hover:border-blue-400 transition-colors">
              {file ? (
                <p className="text-sm font-medium text-blue-600">{file.name} ({(file.size / 1024).toFixed(1)} KB)</p>
              ) : (
                <>
                  <p className="text-sm text-gray-500">Click to select a file</p>
                  <p className="text-xs text-gray-400 mt-1">PDF, DOC, DOCX, PPT, PPTX, images — max 10 MB</p>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" className="hidden"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.webp"
              onChange={handleFile} />
          </div>
        </div>

        {/* Progress bar */}
        {loading && progress > 0 && (
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full transition-all duration-200" style={{ width: `${progress}%` }} />
            <p className="text-xs text-gray-500 mt-1">{progress}% uploaded</p>
          </div>
        )}

        <div className="flex gap-2">
          <button type="submit" disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60">
            {loading ? `Uploading… ${progress}%` : 'Upload'}
          </button>
          <button type="button" onClick={onCancel} disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 border border-gray-300 hover:bg-gray-50 disabled:opacity-60">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Star rating ────────────────────────────────────────────────────────────
function StarRating({ resourceId, current, onRated }) {
  const [hover, setHover] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const handleRate = async (value) => {
    setSubmitting(true);
    try {
      const res = await api.post(`/resources/${resourceId}/rate`, { rating: value });
      onRated(resourceId, res.data.rating);
    } catch {
      // silent — not critical
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} disabled={submitting}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => handleRate(star)}
          className={`text-lg leading-none transition-colors ${(hover || current) >= star ? 'text-yellow-400' : 'text-gray-300'}`}>
          ★
        </button>
      ))}
    </div>
  );
}

// ── Resource item card ─────────────────────────────────────────────────────
function ResourceItem({ resource, onRated }) {
  const [downloading, setDownloading] = useState(false);
  const [downloads, setDownloads] = useState(resource.downloads || 0);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await api.post(`/resources/${resource._id}/download`);
      setDownloads(res.data.downloads);
      window.open(res.data.fileUrl, '_blank', 'noopener,noreferrer');
    } catch {
      window.open(resource.fileUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span className="text-2xl shrink-0">{fileIcon(resource.fileType)}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-gray-800 leading-snug">{resource.title}</p>
            <span className="shrink-0 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-mono">
              {fileLabel(resource.fileType)}
            </span>
          </div>
          {resource.description && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{resource.description}</p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            by {resource.uploaderId?.name || 'Unknown'}
          </p>
        </div>
      </div>

      {resource.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {resource.tags.map((t) => (
            <span key={t} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{t}</span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <StarRating resourceId={resource._id} current={resource.rating || 0} onRated={onRated} />
          <span className="text-xs text-gray-400">⬇ {downloads}</span>
        </div>
        <button onClick={handleDownload} disabled={downloading}
          className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 flex items-center gap-1">
          {downloading ? 'Opening…' : '⬇ Download'}
        </button>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function Resources() {
  const [resources, setResources] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCommunity, setFilterCommunity] = useState('');

  const fetchResources = (communityId = '') => {
    const params = communityId ? `?communityId=${communityId}` : '';
    api.get(`/resources${params}`)
      .then((r) => setResources(r.data.resources))
      .catch((err) => setError(err.message || 'Failed to load resources.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api.get('/communities').then((r) => setCommunities(r.data.communities)).catch(() => {});
    fetchResources();
  }, []);

  const handleCommunityFilter = (id) => {
    setFilterCommunity(id);
    setLoading(true);
    setError('');
    fetchResources(id);
  };

  const handleUploaded = (newResource) => {
    setResources((prev) => [newResource, ...prev]);
    setShowForm(false);
  };

  const handleRated = (resourceId, newRating) => {
    setResources((prev) =>
      prev.map((r) => r._id === resourceId ? { ...r, rating: newRating } : r)
    );
  };

  const filtered = resources.filter((r) => {
    const matchSearch = !search ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      (r.tags || []).some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchType = !filterType || r.fileType === filterType;
    return matchSearch && matchType;
  });

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Resource Hub</h1>
        <button onClick={() => setShowForm((v) => !v)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700">
          {showForm ? 'Cancel' : '+ Upload'}
        </button>
      </div>

      {showForm && <UploadForm onUploaded={handleUploaded} onCancel={() => setShowForm(false)} />}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input type="text" placeholder="Search by title or tag…" value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64" />

        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All file types</option>
          <option value="application/pdf">PDF</option>
          <option value="application/vnd.openxmlformats-officedocument.wordprocessingml.document">DOCX</option>
          <option value="application/vnd.openxmlformats-officedocument.presentationml.presentation">PPTX</option>
          <option value="image/jpeg">JPG</option>
          <option value="image/png">PNG</option>
        </select>

        <select value={filterCommunity} onChange={(e) => handleCommunityFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All communities</option>
          {communities.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && (
        <>
          <p className="text-xs text-gray-400 mb-3">{filtered.length} resource{filtered.length !== 1 ? 's' : ''}</p>
          {filtered.length === 0 ? (
            <p className="text-gray-400 text-sm">No resources found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((r) => (
                <ResourceItem key={r._id} resource={r} onRated={handleRated} />
              ))}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
