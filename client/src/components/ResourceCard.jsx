const typeIcons = {
  'application/pdf': '📄',
  'image/jpeg': '🖼️',
  'image/png': '🖼️',
  default: '📁',
};

export default function ResourceCard({ resource }) {
  const { title, description, fileType, downloads = 0, rating = 0, uploaderId } = resource;
  const icon = typeIcons[fileType] || typeIcons.default;
  const uploader = typeof uploaderId === 'object' ? uploaderId?.name : 'Unknown';
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="font-semibold text-gray-800">{title}</p>
          <p className="text-xs text-gray-400">by {uploader}</p>
        </div>
      </div>
      <p className="text-sm text-gray-500 line-clamp-2">{description || 'No description.'}</p>
      <div className="mt-3 flex items-center gap-4 text-xs text-gray-400">
        <span>⬇ {downloads}</span>
        <span>★ {rating}/5</span>
      </div>
    </div>
  );
}
