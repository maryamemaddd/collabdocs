import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageSquare, Send, CheckCircle2, RotateCcw, Trash2, CornerDownRight } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function CommentsPanel({ docId, docRole, isOpen, onClose }) {
  const { user } = useAuth();
  const toast = useToast();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    api
      .get(`/documents/${docId}/comments`)
      .then((res) => setComments(res.data.comments || []))
      .catch(() => toast.error('Failed to load comments.'))
      .finally(() => setLoading(false));
  }, [docId, isOpen]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const res = await api.post(`/documents/${docId}/comments`, { text: newComment });
      setComments((prev) => [res.data.comment, ...prev]);
      setNewComment('');
      toast.success('Comment added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add comment.');
    }
  };

  const handleAddReply = async (commentId) => {
    if (!replyText.trim()) return;
    try {
      const res = await api.post(`/documents/${docId}/comments/${commentId}/replies`, {
        text: replyText,
      });
      setComments((prev) =>
        prev.map((c) => (c._id === commentId ? res.data.comment : c))
      );
      setReplyingTo(null);
      setReplyText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add reply.');
    }
  };

  const handleToggleResolve = async (commentId) => {
    try {
      const res = await api.patch(`/documents/${docId}/comments/${commentId}/resolve`);
      setComments((prev) =>
        prev.map((c) => (c._id === commentId ? res.data.comment : c))
      );
    } catch {
      toast.error('Failed to update comment status.');
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await api.delete(`/documents/${docId}/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      toast.info('Comment deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete comment.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 280 }}
          className="fixed inset-y-0 right-0 z-40 w-full sm:w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
        >
          <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="font-semibold text-slate-900 dark:text-white">Comments</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {comments.length}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleAddComment} className="p-4 border-b border-slate-100 dark:border-slate-800">
            <textarea
              rows={2}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment or discussion..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="flex justify-end mt-2">
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Post
              </button>
            </div>
          </form>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loading ? (
              <p className="text-sm text-slate-400 text-center py-8">Loading comments...</p>
            ) : comments.length === 0 ? (
              <div className="text-center py-10">
                <MessageSquare className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
                <p className="text-sm text-slate-500 dark:text-slate-400">No comments yet</p>
              </div>
            ) : (
              comments.map((c) => {
                const canDelete = c.author?._id === user?.id || docRole === 'owner';
                return (
                  <div
                    key={c._id}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      c.resolved
                        ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 opacity-75'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {c.author?.name || 'User'}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {new Date(c.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleToggleResolve(c._id)}
                          title={c.resolved ? 'Reopen' : 'Resolve'}
                          className="p-1 rounded text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                        >
                          {c.resolved ? (
                            <RotateCcw className="w-3.5 h-3.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {canDelete && (
                          <button
                            onClick={() => handleDelete(c._id)}
                            title="Delete comment"
                            className="p-1 rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className={`text-sm text-slate-700 dark:text-slate-200 ${c.resolved ? 'line-through' : ''}`}>
                      {c.text}
                    </p>

                    {c.replies?.length > 0 && (
                      <div className="mt-2.5 pl-3 border-l-2 border-slate-200 dark:border-slate-700 space-y-2">
                        {c.replies.map((r) => (
                          <div key={r._id}>
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                              {r.author?.name || 'User'}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300">{r.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {replyingTo === c._id ? (
                      <div className="mt-2.5 flex gap-1.5">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a reply..."
                          className="flex-1 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddReply(c._id)}
                          className="px-2.5 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg"
                        >
                          Reply
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingTo(c._id);
                          setReplyText('');
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <CornerDownRight className="w-3 h-3" />
                        Reply
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
