export default function Loader({ fullScreen = false }) {
  const base = 'flex items-center justify-center';
  return (
    <div className={fullScreen ? `${base} min-h-screen` : `${base} py-16`}>
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
