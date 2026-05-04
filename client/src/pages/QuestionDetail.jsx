import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function QuestionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answerBody, setAnswerBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [answerError, setAnswerError] = useState('');

  useEffect(() => {
    api.get(`/questions/${id}`)
      .then((res) => setQuestion(res.data.question))
      .catch((err) => setError(err.message || 'Failed to load question.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpvote = async () => {
    try {
      const res = await api.post(`/questions/${id}/upvote`);
      setQuestion((prev) => ({
        ...prev,
        upvotes: res.data.voted
          ? [...(prev.upvotes || []), user._id]
          : (prev.upvotes || []).filter((u) => u !== user._id),
      }));
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePostAnswer = async (e) => {
    e.preventDefault();
    if (!answerBody.trim()) return;
    setAnswerError('');
    setSubmitting(true);
    try {
      const res = await api.post(`/questions/${id}/answer`, { body: answerBody });
      setQuestion((prev) => ({ ...prev, answers: res.data.answers }));
      setAnswerBody('');
    } catch (err) {
      setAnswerError(err.message || 'Failed to post answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (answerId) => {
    try {
      const res = await api.post(`/questions/${id}/verify-answer`, { answerId });
      setQuestion((prev) => ({ ...prev, verifiedAnswer: res.data.verifiedAnswer }));
    } catch (err) {
      alert(err.message);
    }
  };

  const canVerify = user && question && (
    question.authorId?._id === user._id ||
    user.role === 'Moderator' ||
    user.role === 'Admin'
  );

  const hasUpvoted = question?.upvotes?.includes(user?._id);

  if (loading) return <DashboardLayout><Loader /></DashboardLayout>;
  if (error) return <DashboardLayout><ErrorMessage message={error} /></DashboardLayout>;
  if (!question) return null;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">

        {/* Question */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h1 className="text-xl font-bold text-gray-800 mb-3">{question.title}</h1>
          <p className="text-gray-600 text-sm mb-4">{question.body}</p>

          <div className="flex flex-wrap gap-2 mb-4">
            {question.tags?.map((t) => (
              <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{t}</span>
            ))}
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-400">
            <button onClick={handleUpvote}
              className={`flex items-center gap-1 font-medium transition-colors ${hasUpvoted ? 'text-blue-600' : 'hover:text-blue-600'}`}>
              ▲ {question.upvotes?.length || 0} upvotes
            </button>
            <span>by {question.authorId?.name || 'Unknown'}</span>
          </div>
        </div>

        {/* Answers */}
        <h2 className="text-lg font-semibold text-gray-800 mb-3">
          {question.answers?.length || 0} Answer{question.answers?.length !== 1 ? 's' : ''}
        </h2>

        <div className="space-y-4 mb-6">
          {question.answers?.length === 0 && (
            <p className="text-sm text-gray-400">No answers yet. Be the first to answer!</p>
          )}
          {question.answers?.map((a) => {
            const isVerified = question.verifiedAnswer?.toString() === a._id?.toString();
            return (
              <div key={a._id} className={`bg-white rounded-xl border p-5 ${isVerified ? 'border-green-300' : 'border-gray-200'}`}>
                {isVerified && (
                  <span className="inline-block mb-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                    ✓ Verified Answer
                  </span>
                )}
                <p className="text-sm text-gray-700 mb-3">{a.body}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
                  <span className="font-medium text-gray-600">{a.authorId?.name || 'Unknown'}</span>
                  <span>▲ {a.upvotes?.length || 0}</span>
                  {canVerify && !isVerified && (
                    <button onClick={() => handleVerify(a._id)}
                      className="ml-auto text-green-600 hover:text-green-800 font-medium">
                      Mark as Verified
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Post answer */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Your Answer</h3>
          {answerError && <div className="mb-3"><ErrorMessage message={answerError} /></div>}
          <form onSubmit={handlePostAnswer}>
            <textarea rows={4} value={answerBody} onChange={(e) => setAnswerBody(e.target.value)}
              placeholder="Write your answer…"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3" />
            <button type="submit" disabled={submitting || !answerBody.trim()}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60">
              {submitting ? 'Posting…' : 'Post Answer'}
            </button>
          </form>
        </div>

      </div>
    </DashboardLayout>
  );
}
