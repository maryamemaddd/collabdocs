import { motion } from 'framer-motion';
import { FileText, Trash2, Users, Clock, ArrowUpRight } from 'lucide-react';

export default function DocumentCard({ doc, onOpen, onDelete, index = 0 }) {
  const isOwner = doc.role === 'owner';
  const formattedDate = new Date(doc.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.24) }}
      whileHover={{ y: -3 }}
      onClick={() => onOpen(doc._id)}
      className="group relative bg-white dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 hover:border-blue-400/80 dark:hover:border-blue-500/60 hover:shadow-lg hover:shadow-blue-500/5 dark:hover:shadow-blue-500/10 transition-all cursor-pointer flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isOwner
                ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400'
                : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
            }`}
          >
            <FileText className="w-5 h-5" />
          </div>

          <div className="flex items-center gap-1.5">
            {!isOwner && (
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${
                  doc.role === 'editor'
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {doc.role}
              </span>
            )}
            {isOwner && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(doc);
                }}
                title="Delete document"
                className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 mb-1">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {doc.title || 'Untitled Document'}
          </h3>
          <ArrowUpRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 shrink-0 transition-colors" />
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
          {isOwner ? 'Owned by you' : `Shared by ${doc.owner?.name || 'Unknown'}`}
        </p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          {formattedDate}
        </span>
        {doc.collaborators?.length > 0 && (
          <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
            <Users className="w-3.5 h-3.5" />
            {doc.collaborators.length}
          </span>
        )}
      </div>
    </motion.div>
  );
}
