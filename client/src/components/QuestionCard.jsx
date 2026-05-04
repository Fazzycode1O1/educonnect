import { Link } from 'react-router-dom';

export default function QuestionCard({ question }) {
  const { _id, title, tags = [], upvotes = [], answers = [], verifiedAnswer } = question;
  return (
    <Link to={`/questions/${_id}`} className="block bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-800 line-clamp-2">{title}</h3>
        {verifiedAnswer && (
          <span className="shrink-0 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">✓ Solved</span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {tags.map((t) => (
          <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{t}</span>
        ))}
      </div>
      <p className="mt-2 text-xs text-gray-400">{upvotes.length} upvotes · {answers.length} answers</p>
    </Link>
  );
}
