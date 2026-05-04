import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const typeColors = {
  discussion: 'bg-blue-100 text-blue-700',
  announcement: 'bg-yellow-100 text-yellow-700',
  poll: 'bg-purple-100 text-purple-700',
};

// ── Inline post item with comments and upvote ──────────────────────────────
function PostItem({ post, currentUserId, onUpvote, onComment, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isAuthor = post.authorId?._id === currentUserId;
  const hasUpvoted = post.upvotes?.includes(currentUserId);

  const submitComment = async () => {
    if (!commentBody.trim()) return;
    setSubmitting(true);
    await onComment(post._id, commentBody);
    setCommentBody('');
    setSubmitting(false);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-gray-800">{post.title}</h3>
        <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[post.type] || typeColors.discussion}`}>
          {post.type}
        </span>
      </div>
      <p className="text-sm text-gray-600 mb-3">{post.body}</p>

      <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
        <span>by {post.authorId?.name || 'Unknown'}</span>

        <button onClick={() => onUpvote(post._id)}
          className={`flex items-center gap-1 font-medium transition-colors ${hasUpvoted ? 'text-blue-600' : 'hover:text-blue-600'}`}>
          ▲ {post.upvotes?.length || 0}
        </button>

        <button onClick={() => setExpanded((v) => !v)} className="hover:text-gray-700">
          💬 {post.comments?.length || 0} comment{post.comments?.length !== 1 ? 's' : ''}
        </button>

        {isAuthor && (
          <button onClick={() => onDelete(post._id)} className="ml-auto text-red-400 hover:text-red-600">
            Delete
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-4 border-t border-gray-100 pt-4 space-y-3">
          {post.comments?.length === 0 && <p className="text-xs text-gray-400">No comments yet.</p>}
          {post.comments?.map((c, i) => (
            <div key={c._id || i} className="text-sm">
              <span className="font-medium text-gray-700">{c.authorId?.name || 'Unknown'}: </span>
              <span className="text-gray-600">{c.body}</span>
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            <input value={commentBody} onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Add a comment…"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button onClick={submitComment} disabled={submitting || !commentBody.trim()}
              className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60">
              {submitting ? '…' : 'Post'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Create post form ───────────────────────────────────────────────────────
function CreatePostForm({ communityId, onCreated, onCancel }) {
  const [form, setForm] = useState({ title: '', body: '', type: 'discussion', tags: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        communityId,
        title: form.title,
        body: form.body,
        type: form.type,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      };
      const res = await api.post('/posts', payload);
      onCreated(res.data.post);
    } catch (err) {
      setError(err.message || 'Failed to create post.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-blue-200 p-5 mb-4">
      <h3 className="font-semibold text-gray-800 mb-4">New Post</h3>
      {error && <div className="mb-3"><ErrorMessage message={error} /></div>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Post title"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <textarea required rows={3} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })}
          placeholder="Write your post…"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <div className="flex gap-3">
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="discussion">Discussion</option>
            <option value="announcement">Announcement</option>
            <option value="poll">Poll</option>
          </select>
          <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="Tags (comma separated)"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60">
            {loading ? 'Posting…' : 'Post'}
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

// ── Main page ──────────────────────────────────────────────────────────────
export default function CommunityDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loadingPage, setLoadingPage] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('posts');
  const [showPostForm, setShowPostForm] = useState(false);
  const [membershipLoading, setMembershipLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/communities/${id}`),
      api.get(`/posts/community/${id}`),
    ])
      .then(([cRes, pRes]) => {
        setCommunity(cRes.data.community);
        setPosts(pRes.data.posts);
      })
      .catch((err) => setError(err.message || 'Failed to load community.'))
      .finally(() => setLoadingPage(false));
  }, [id]);

  const isMember = community?.members?.some((m) => (m._id || m) === user?._id);

  const handleJoin = async () => {
    setMembershipLoading(true);
    try {
      await api.post(`/communities/${id}/join`);
      setCommunity((prev) => ({ ...prev, members: [...(prev.members || []), { _id: user._id, name: user.name }] }));
    } catch (err) {
      alert(err.message);
    } finally {
      setMembershipLoading(false);
    }
  };

  const handleLeave = async () => {
    setMembershipLoading(true);
    try {
      await api.post(`/communities/${id}/leave`);
      setCommunity((prev) => ({ ...prev, members: prev.members.filter((m) => (m._id || m) !== user._id) }));
    } catch (err) {
      alert(err.message);
    } finally {
      setMembershipLoading(false);
    }
  };

  const handleUpvote = async (postId) => {
    try {
      const res = await api.post(`/posts/${postId}/upvote`);
      setPosts((prev) => prev.map((p) => {
        if (p._id !== postId) return p;
        const upvotes = res.data.voted
          ? [...(p.upvotes || []), user._id]
          : (p.upvotes || []).filter((u) => u !== user._id);
        return { ...p, upvotes };
      }));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleComment = async (postId, body) => {
    try {
      const res = await api.post(`/posts/${postId}/comment`, { body });
      setPosts((prev) => prev.map((p) => p._id === postId ? { ...p, comments: res.data.comments } : p));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setShowPostForm(false);
  };

  if (loadingPage) return <DashboardLayout><Loader /></DashboardLayout>;
  if (error) return <DashboardLayout><ErrorMessage message={error} /></DashboardLayout>;

  return (
    <DashboardLayout>
      {/* Community header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl">
              {community?.courseCode?.slice(0, 2)}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">{community?.name}</h1>
              <p className="text-sm text-blue-600 font-medium">{community?.courseCode}</p>
              <p className="text-sm text-gray-500 mt-0.5">{community?.members?.length || 0} members</p>
            </div>
          </div>
          <button
            onClick={isMember ? handleLeave : handleJoin}
            disabled={membershipLoading}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60
              ${isMember ? 'bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-600 border border-gray-300' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
            {membershipLoading ? '…' : isMember ? 'Leave' : 'Join Community'}
          </button>
        </div>
        <p className="mt-3 text-sm text-gray-500">{community?.description}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {['posts'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors
              ${tab === t ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {t} ({posts.length})
          </button>
        ))}
        <button onClick={() => setShowPostForm((v) => !v)}
          className="ml-auto bg-blue-50 text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-100">
          {showPostForm ? 'Cancel' : '+ New Post'}
        </button>
      </div>

      {showPostForm && (
        <CreatePostForm communityId={id} onCreated={handlePostCreated} onCancel={() => setShowPostForm(false)} />
      )}

      <div className="space-y-3">
        {posts.length === 0 && <p className="text-gray-400 text-sm">No posts yet. Be the first to post!</p>}
        {posts.map((p) => (
          <PostItem key={p._id} post={p} currentUserId={user?._id}
            onUpvote={handleUpvote} onComment={handleComment} onDelete={handleDelete} />
        ))}
      </div>
    </DashboardLayout>
  );
}
