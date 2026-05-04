import { Link } from 'react-router-dom';

const features = [
  { icon: '📚', title: 'Course Communities', desc: 'Join course-based communities to collaborate with peers.' },
  { icon: '❓', title: 'Q&A Forum', desc: 'Ask questions and get verified answers from classmates.' },
  { icon: '📁', title: 'Resource Hub', desc: 'Share and download notes, slides, and past papers.' },
  { icon: '💬', title: 'Study Groups', desc: 'Real-time group chat for focused study sessions.' },
  { icon: '🏆', title: 'Leaderboard', desc: 'Earn reputation points and badges for contributions.' },
  { icon: '🔔', title: 'Notifications', desc: 'Stay updated on replies, mentions, and activity.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <header className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold text-blue-600">EduConnect</span>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-gray-600 hover:text-blue-600 font-medium">Login</Link>
          <Link to="/register" className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">Get Started</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20 px-6 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
          Learn Better, <span className="text-blue-600">Together</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-xl mx-auto mb-8">
          EduConnect is an academic social platform where students collaborate, share resources, and grow together.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link to="/register" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors">
            Join Now — It's Free
          </Link>
          <Link to="/login" className="bg-white text-blue-600 border border-blue-200 px-6 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors">
            Sign In
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-10">Everything you need to succeed academically</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon, title, desc }) => (
            <div key={title} className="p-6 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
              <div className="text-3xl mb-3">{icon}</div>
              <h3 className="font-semibold text-gray-800 mb-1">{title}</h3>
              <p className="text-sm text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-6 text-center text-sm text-gray-400">
        © 2025 EduConnect — Academic Social Learning Platform
      </footer>
    </div>
  );
}
