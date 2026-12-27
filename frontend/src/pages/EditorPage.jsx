import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { TextStyle } from '@tiptap/extension-text-style';
import FontFamily from '@tiptap/extension-font-family';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';
import { ResizableImage } from '../utils/resizableImageExtension';
import { FontSize } from '../utils/fontSizeExtension';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Share2,
  Check,
  Loader2,
  AlertCircle,
  Lock,
  MessageSquare,
  History,
  Search,
  Download,
} from 'lucide-react';
import api from '../api/client';
import EditorToolbar from '../components/EditorToolbar';
import ShareModal from '../components/ShareModal';
import ThemeToggle from '../components/ThemeToggle';
import UserProfileMenu from '../components/UserProfileMenu';
import CommentsPanel from '../components/CommentsPanel';
import VersionHistoryPanel from '../components/VersionHistoryPanel';
import FindReplaceBar from '../components/FindReplaceBar';
import { useToast } from '../context/ToastContext';
import { exportAsTxt, exportAsMarkdown, exportAsPdf, exportAsDocx } from '../utils/exportDoc';

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [doc, setDoc] = useState(null);
  const [title, setTitle] = useState('');
  const [saveStatus, setSaveStatus] = useState('saved');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shareOpen, setShareOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [findOpen, setFindOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [docText, setDocText] = useState('');
  const [pageCount, setPageCount] = useState(1);
  const canvasRef = useRef(null);

  const saveTimerRef = useRef(null);
  const isInitialLoadRef = useRef(true);
  const titleRef = useRef('');

  const isReadOnly = doc?.role === 'viewer';
  const isOwner = doc?.role === 'owner';
  const canRestore = doc?.role === 'owner' || doc?.role === 'editor';

  const saveChanges = useCallback(
    async (nextTitle, nextContent) => {
      if (!doc || isReadOnly) return;
      setSaveStatus('saving');
      try {
        await api.put(`/documents/${id}`, {
          title: nextTitle,
          content: nextContent,
        });
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
        toast.error('Auto-save failed. Check your connection.');
      }
    },
    [id, doc, isReadOnly, toast]
  );

  const scheduleAutoSave = useCallback(
    (nextTitle, nextContent) => {
      if (isReadOnly) return;
      setSaveStatus('unsaved');
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        saveChanges(nextTitle, nextContent);
      }, 800);
    },
    [saveChanges, isReadOnly]
  );

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      FontFamily,
      FontSize,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Subscript,
      Superscript,
      Table.extend({
        draggable: true,
        addAttributes() {
          return {
            ...this.parent?.(),
            align: {
              default: 'left',
              parseHTML: (el) => el.getAttribute('data-align') || 'left',
              renderHTML: (attrs) => {
                const margin =
                  attrs.align === 'center'
                    ? 'margin-left: auto; margin-right: auto;'
                    : attrs.align === 'right'
                    ? 'margin-left: auto; margin-right: 0;'
                    : 'margin-left: 0; margin-right: auto;';
                return { 'data-align': attrs.align || 'left', style: margin };
              },
            },
          };
        },
      }).configure({ resizable: true, cellMinWidth: 50 }),
      TableRow.extend({
        addAttributes() {
          return {
            height: {
              default: null,
              parseHTML: (element) => element.style.height || null,
              renderHTML: (attributes) => {
                if (!attributes.height) return {};
                return { style: `height: ${attributes.height}` };
              },
            },
          };
        },
      }),
      TableHeader,
      TableCell,
      ResizableImage.configure({ inline: false, allowBase64: true }),
      Placeholder.configure({
        placeholder: 'Start writing your document...',
      }),
    ],
    content: '',
    editable: !isReadOnly,
    editorProps: {
      handleDrop: (view, event, _slice, moved) => {
        if (moved) return false;
        const files = event.dataTransfer?.files;
        if (!files || files.length === 0) return false;
        const file = files[0];
        if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type)) {
          toast.error('Only PNG, JPG, GIF, and WEBP images are supported.');
          return true;
        }
        if (file.size > 2 * 1024 * 1024) {
          toast.error('Image size must be 2MB or less.');
          return true;
        }
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            const coords = view.posAtCoords({ left: event.clientX, top: event.clientY });
            const node = view.state.schema.nodes.image.create({ src: reader.result });
            const tr = view.state.tr.insert(coords ? coords.pos : view.state.selection.from, node);
            view.dispatch(tr);
          }
        };
        reader.readAsDataURL(file);
        return true;
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;
        for (const item of items) {
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (!file) continue;
            if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type)) {
              toast.error('Only PNG, JPG, GIF, and WEBP images are supported.');
              return true;
            }
            if (file.size > 2 * 1024 * 1024) {
              toast.error('Image size must be 2MB or less.');
              return true;
            }
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                const node = view.state.schema.nodes.image.create({ src: reader.result });
                view.dispatch(view.state.tr.replaceSelectionWith(node));
              }
            };
            reader.readAsDataURL(file);
            return true;
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      setDocText(ed.getText());
      if (isInitialLoadRef.current) return;
      scheduleAutoSave(titleRef.current, ed.getHTML());
    },
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get(`/documents/${id}`)
      .then((res) => {
        if (!active) return;
        const fetched = res.data.document;
        setDoc(fetched);
        setTitle(fetched.title);
        titleRef.current = fetched.title;
        if (editor) {
          isInitialLoadRef.current = true;
          editor.commands.setContent(fetched.content || '<p></p>');
          editor.setEditable(fetched.role !== 'viewer');
          setDocText(editor.getText());
          setTimeout(() => {
            isInitialLoadRef.current = false;
          }, 50);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load document.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [id, editor]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (saveStatus === 'unsaved' || saveStatus === 'saving') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [saveStatus]);

  const handleTitleChange = (e) => {
    const nextTitle = e.target.value;
    setTitle(nextTitle);
    titleRef.current = nextTitle;
    if (editor) {
      scheduleAutoSave(nextTitle, editor.getHTML());
    }
  };

  const handleVersionRestored = (updatedDoc) => {
    setDoc(updatedDoc);
    setTitle(updatedDoc.title);
    titleRef.current = updatedDoc.title;
    if (editor) {
      isInitialLoadRef.current = true;
      editor.commands.setContent(updatedDoc.content || '<p></p>');
      setDocText(editor.getText());
      setTimeout(() => {
        isInitialLoadRef.current = false;
      }, 50);
    }
    setSaveStatus('saved');
  };

  const stats = useMemo(() => {
    const trimmed = docText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = docText.length;
    const paragraphs = trimmed ? trimmed.split(/\n+/).filter(Boolean).length : 0;
    const readingTime = Math.max(1, Math.ceil(words / 200));
    return { words, chars, paragraphs, readingTime };
  }, [docText]);

  const handleEditorMouseDown = (e) => {
    if (isReadOnly || !editor) return;
    const cell = e.target.closest('td, th');
    if (!cell) return;
    const row = cell.parentElement;
    if (!row || row.tagName !== 'TR') return;
    const rect = row.getBoundingClientRect();
    // Check if mouse is near the bottom border of the row (within 6px)
    if (rect.bottom - e.clientY > 6) return;

    e.preventDefault();
    const startY = e.clientY;
    const startHeight = rect.height;

    const onMouseMove = (moveEvent) => {
      const nextHeight = Math.max(28, Math.round(startHeight + (moveEvent.clientY - startY)));
      row.style.height = `${nextHeight}px`;
    };

    const onMouseUp = (upEvent) => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      const finalHeight = Math.max(28, Math.round(startHeight + (upEvent.clientY - startY)));
      const pos = editor.view.posAtDOM(row, 0);
      if (pos >= 0) {
        const tr = editor.state.tr.setNodeMarkup(pos - 1, undefined, {
          ...editor.state.doc.nodeAt(pos - 1)?.attrs,
          height: `${finalHeight}px`,
        });
        editor.view.dispatch(tr);
      }
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const A4_CONTENT_PX = 971; // 297mm - 40mm padding at 96dpi
    const observer = new ResizeObserver(() => {
      const prose = el.querySelector('.ProseMirror');
      if (!prose) return;
      const needed = Math.max(1, Math.ceil((prose.scrollHeight - 20) / A4_CONTENT_PX));
      setPageCount(needed);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B1120]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 text-blue-600 dark:text-blue-400 animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Opening document...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B1120] px-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 max-w-md w-full text-center">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
            Cannot open document
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#0B1120] flex flex-col transition-colors">
      {/* Top Bar */}
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            onClick={() => navigate('/dashboard')}
            title="Back to Dashboard"
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            disabled={isReadOnly}
            placeholder="Untitled Document"
            className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white bg-transparent border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-blue-400 focus:bg-white dark:focus:bg-slate-800 rounded-xl px-2.5 py-1 outline-none truncate max-w-xs sm:max-w-md w-full disabled:hover:border-transparent"
          />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isReadOnly ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden md:inline">View only</span>
            </span>
          ) : (
            <span className="text-xs font-medium flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {saveStatus === 'saving' && (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                  <span className="hidden md:inline">Saving...</span>
                </>
              )}
              {saveStatus === 'saved' && (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden md:inline">Saved</span>
                </>
              )}
              {saveStatus === 'unsaved' && (
                <span className="hidden md:inline">Unsaved</span>
              )}
              {saveStatus === 'error' && (
                <span className="text-red-600 dark:text-red-400">Failed</span>
              )}
            </span>
          )}

          <button
            type="button"
            onClick={() => setFindOpen((v) => !v)}
            title="Find & Replace"
            className={`p-2 rounded-xl border transition-colors ${
              findOpen
                ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/40 text-blue-600 dark:text-blue-400'
                : 'border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setHistoryOpen((v) => !v);
              setCommentsOpen(false);
            }}
            title="Version History"
            className={`p-2 rounded-xl border transition-colors ${
              historyOpen
                ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/40 text-blue-600 dark:text-blue-400'
                : 'border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <History className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setCommentsOpen((v) => !v);
              setHistoryOpen(false);
            }}
            title="Comments"
            className={`p-2 rounded-xl border transition-colors ${
              commentsOpen
                ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/40 text-blue-600 dark:text-blue-400'
                : 'border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setExportOpen((v) => !v)}
              title="Export Document"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>
            {exportOpen && (
              <div
                onMouseLeave={() => setExportOpen(false)}
                className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg py-1.5 z-50"
              >
                <button
                  onClick={async () => {
                    setExportOpen(false);
                    await exportAsDocx(title, editor?.getHTML());
                    toast.success('Exported as Word (.docx)');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Export as Word (.docx)
                </button>
                <button
                  onClick={() => {
                    exportAsPdf(title, editor?.getHTML());
                    setExportOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Export as PDF
                </button>
                <button
                  onClick={() => {
                    exportAsMarkdown(title, editor?.getHTML());
                    setExportOpen(false);
                    toast.success('Exported as Markdown');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Export as Markdown (.md)
                </button>
                <button
                  onClick={() => {
                    exportAsTxt(title, editor?.getHTML());
                    setExportOpen(false);
                    toast.success('Exported as TXT');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Export as Plain Text (.txt)
                </button>
              </div>
            )}
          </div>

          <ThemeToggle />
          <UserProfileMenu />

          {isOwner && (
            <button
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-xs transition-all active:scale-95"
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">Share</span>
            </button>
          )}
        </div>
      </header>

      {/* Formatting Toolbar */}
      <EditorToolbar editor={editor} readOnly={isReadOnly} onError={(msg) => toast.error(msg)} />

      {/* Find & Replace Bar */}
      <FindReplaceBar
        editor={editor}
        isOpen={findOpen}
        onClose={() => setFindOpen(false)}
        readOnly={isReadOnly}
      />

      {/* Document Canvas */}
      <main className="flex-1 py-6 sm:py-10 px-3 sm:px-6">
        <motion.div
          ref={canvasRef}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          onMouseDown={handleEditorMouseDown}
          style={{ minHeight: `${pageCount * 297}mm` }}
          className="relative a4-page-canvas mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8 sm:p-[20mm] tiptap-editor"
        >
          {editor?.isActive('table') && !isReadOnly && (
            <div className="sticky top-28 z-30 mx-auto w-fit mb-2 flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg px-2 py-1 text-xs">
              <button
                type="button"
                onClick={() => editor.chain().focus().updateAttributes('table', { align: 'left' }).run()}
                title="Align Table Left"
                className={`px-2 py-1 rounded ${editor.getAttributes('table').align === 'left' || !editor.getAttributes('table').align ? 'bg-blue-100 text-blue-600 font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                Left
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().updateAttributes('table', { align: 'center' }).run()}
                title="Align Table Center"
                className={`px-2 py-1 rounded ${editor.getAttributes('table').align === 'center' ? 'bg-blue-100 text-blue-600 font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                Center
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().updateAttributes('table', { align: 'right' }).run()}
                title="Align Table Right"
                className={`px-2 py-1 rounded ${editor.getAttributes('table').align === 'right' ? 'bg-blue-100 text-blue-600 font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                Right
              </button>
              <div className="w-px h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />
              <button
                type="button"
                onClick={() => editor.chain().focus().deleteTable().run()}
                title="Delete Table"
                className="px-2 py-1 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-500/15 font-medium"
              >
                Delete
              </button>
            </div>
          )}
          {Array.from({ length: Math.max(0, pageCount - 1) }).map((_, idx) => (
            <div
              key={idx}
              style={{ top: `${(idx + 1) * 297}mm` }}
              className="pointer-events-none absolute left-0 right-0 h-5 -translate-y-1/2 bg-slate-100 dark:bg-[#0B1120] border-y border-slate-200 dark:border-slate-800 z-10"
            />
          ))}
          <EditorContent editor={editor} />
        </motion.div>
      </main>

      {/* Document Statistics Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-[816px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span>{stats.words} words</span>
            <span>{stats.chars} characters</span>
            <span>{stats.paragraphs} paragraphs</span>
          </div>
          <span>~{stats.readingTime} min read</span>
        </div>
      </footer>

      <CommentsPanel
        docId={id}
        docRole={doc?.role}
        isOpen={commentsOpen}
        onClose={() => setCommentsOpen(false)}
      />

      <VersionHistoryPanel
        docId={id}
        canRestore={canRestore}
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onRestored={handleVersionRestored}
      />

      {isOwner && (
        <ShareModal
          doc={doc}
          isOpen={shareOpen}
          onClose={() => setShareOpen(false)}
          onUpdated={(updatedDoc) => setDoc(updatedDoc)}
        />
      )}
    </div>
  );
}
