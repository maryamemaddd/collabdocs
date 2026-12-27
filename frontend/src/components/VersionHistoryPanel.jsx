import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, History, RotateCcw, Eye } from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';

export default function VersionHistoryPanel({ docId, canRestore, isOpen, onClose, onRestored }) {
  const toast = useToast();
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [restoringId, setRestoringId] = useState(null);
  const [previewVersion, setPreviewVersion] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    api
      .get(`/documents/${docId}/versions`)
      .then((res) => setVersions(res.data.versions || []))
      .catch(() => toast.error('Failed to load version history.'))
      .finally(() => setLoading(false));
  }, [docId, isOpen]);

  const handleRestore = async (versionId) => {
    if (!window.confirm('Restore this version? Your current document will be saved as a snapshot first.')) {
      return;
    }
    setRestoringId(versionId);
    try {
      const res = await api.post(`/documents/${docId}/versions/${versionId}/restore`);
      onRestored(res.data.document);
      toast.success('Version restored');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to restore version.');
    } finally {
      setRestoringId(null);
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
              <History className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="font-semibold text-slate-900 dark:text-white">Version History</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loading ? (
              <p className="text-sm text-slate-400 text-center py-8">Loading versions...</p>
            ) : versions.length === 0 ? (
              <div className="text-center py-10">
                <History className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Snapshots are created automatically as you edit.
                </p>
              </div>
            ) : (
              versions.map((v) => (
                <div
                  key={v._id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {v.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {v.savedBy?.name || 'User'} &middot;{' '}
                        {new Date(v.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPreviewVersion(previewVersion?._id === v._id ? null : v)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {previewVersion?._id === v._id ? 'Hide' : 'Preview'}
                    </button>
                    {canRestore && (
                      <button
                        type="button"
                        disabled={restoringId === v._id}
                        onClick={() => handleRestore(v._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {restoringId === v._id ? 'Restoring...' : 'Restore'}
                      </button>
                    )}
                  </div>

                  {previewVersion?._id === v._id && (
                    <div
                      className="mt-2 p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 max-h-40 overflow-y-auto prose-sm"
                      dangerouslySetInnerHTML={{ __html: v.content || '<p>(Empty)</p>' }}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
