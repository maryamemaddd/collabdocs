import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Replace, X, ChevronUp, ChevronDown } from 'lucide-react';

export default function FindReplaceBar({ editor, isOpen, onClose, readOnly }) {
  const [query, setQuery] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchIndex, setMatchIndex] = useState(0);

  const matchesCount = useMemo(() => {
    if (!editor || !query) return 0;
    const text = editor.getText();
    const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    return (text.match(regex) || []).length;
  }, [editor, query, editor?.state.doc]);

  const handleReplaceOne = () => {
    if (!editor || !query || readOnly) return;
    const html = editor.getHTML();
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    if (regex.test(html)) {
      const updated = html.replace(regex, replaceText);
      editor.commands.setContent(updated, true);
    }
  };

  const handleReplaceAll = () => {
    if (!editor || !query || readOnly) return;
    const html = editor.getHTML();
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    const updated = html.replace(regex, replaceText);
    editor.commands.setContent(updated, true);
  };

  const stepMatch = (dir) => {
    if (matchesCount === 0) return;
    setMatchIndex((prev) => (prev + dir + matchesCount) % matchesCount);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.16 }}
          className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 shadow-xs"
        >
          <div className="max-w-5xl mx-auto flex flex-wrap items-center gap-2">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setMatchIndex(0);
                }}
                placeholder="Find in document..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-44 sm:w-52"
              />
            </div>

            <span className="text-xs text-slate-500 dark:text-slate-400 min-w-[52px]">
              {query ? `${matchesCount > 0 ? matchIndex + 1 : 0}/${matchesCount}` : '0/0'}
            </span>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => stepMatch(-1)}
                disabled={matchesCount === 0}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-40"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => stepMatch(1)}
                disabled={matchesCount === 0}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-40"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {!readOnly && (
              <>
                <div className="relative flex items-center">
                  <Replace className="w-3.5 h-3.5 text-slate-400 absolute left-2.5" />
                  <input
                    type="text"
                    value={replaceText}
                    onChange={(e) => setReplaceText(e.target.value)}
                    placeholder="Replace with..."
                    className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-40 sm:w-48"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleReplaceOne}
                  disabled={matchesCount === 0}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={handleReplaceAll}
                  disabled={matchesCount === 0}
                  className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40"
                >
                  Replace All
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close find and replace"
              className="ml-auto p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
