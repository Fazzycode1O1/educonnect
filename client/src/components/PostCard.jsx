import { Link } from 'react-router-dom';

const typeColors = {
  discussion: 'bg-blue-100 text-blue-700',
  announcement: 'bg-yellow-100 text-yellow-700',
  poll: 'bg-purple-100 text-purple-700',
};

export default function PostCard({ post }) {
  const { _id, title, type = 'discussion', authorId, upvotes = [], comments = [], createdAt } = post;
  const author = typeof authorId === 'object' ? authorId?.name : 'Unknown';
  return (
    <Link to={`/posts/${_id}`} className="block bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-800 line-clamp-2">{title}</h3>
        <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[type]}`}>{type}</span>
      </div>
      <p className="mt-2 text-xs text-gray-400">
        by {author} · {upvotes.length} upvotes · {comments.length} comments
      </p>
    </Link>
  );
}
