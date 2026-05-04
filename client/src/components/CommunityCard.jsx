import { Link } from 'react-router-dom';

export default function CommunityCard({ community }) {
  const { _id, name, courseCode, description, members = [] } = community;
  return (
    <Link to={`/communities/${_id}`} className="block bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
          {courseCode?.slice(0, 2) || 'C'}
        </div>
        <div>
          <p className="font-semibold text-gray-800">{name}</p>
          <p className="text-xs text-blue-600 font-medium">{courseCode}</p>
        </div>
      </div>
      <p className="text-sm text-gray-500 line-clamp-2">{description || 'No description.'}</p>
      <p className="mt-3 text-xs text-gray-400">{members.length} member{members.length !== 1 ? 's' : ''}</p>
    </Link>
  );
}
