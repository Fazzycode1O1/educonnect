import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import CommunityCard from '../components/CommunityCard';
import PostCard from '../components/PostCard';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/communities?limit=4'),
      api.get('/posts?limit=5'),
    ])
      .then(([cRes, pRes]) => {
        setCommunities(cRes.data.communities || []);
        setPosts(pRes.data.posts || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Welcome back, {user?.name || 'Student'} 👋</h1>
        <p className="text-sm text-gray-500 mt-1">Here's what's happening in your communities.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <DashboardCard title="My Communities" value={communities.length} icon="📚" color="blue" />
        <DashboardCard title="Reputation Points" value={user?.reputation ?? 0} icon="⭐" color="orange" />
        <DashboardCard title="Badges Earned" value={user?.badges?.length ?? 0} icon="🏅" color="purple" />
        <DashboardCard title="Recent Posts" value={posts.length} icon="📝" color="green" />
      </div>

      {loading ? <Loader /> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Communities</h2>
            <div className="space-y-3">
              {communities.length === 0 && <p className="text-sm text-gray-400">No communities yet.</p>}
              {communities.map((c) => <CommunityCard key={c._id} community={c} />)}
            </div>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Recent Posts</h2>
            <div className="space-y-3">
              {posts.length === 0 && <p className="text-sm text-gray-400">No posts yet.</p>}
              {posts.map((p) => <PostCard key={p._id} post={p} />)}
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
