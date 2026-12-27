import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText,
  Plus,
  Upload,
  Search,
  LogOut,
  FolderOpen,
  Users,
  AlertCircle,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import DocumentCard from '../components/DocumentCard';
import ThemeToggle from '../components/ThemeToggle';
import UserProfileMenu from '../components/UserProfileMenu';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [owned, setOwned] = useState([]);
  const [shared, setShared] = useState([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const fetchDocuments = async (query = '') => {
    try {
      setError('');
      const res = await api.get('/documents', {
        params: query ? { search: query } : {},
      });
      setOwned(res.data.owned || []);
      setShared(res.data.shared || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load documents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDocuments(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleCreate = async () => {
    setCreating(true);
    setError('');
    try {
      const res = await api.post('/documents', { title: 'Untitled Document' });
      navigate(`/documents/${res.data.document._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create document.');
      setCreating(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['txt', 'md', 'docx'].includes(ext)) {
      setError('Only .txt, .md, and .docx files are supported.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be 5MB or less.');
      return;
    }

    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/documents/${res.data.document._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload file.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc) => {
    if (!window.confirm(`Delete "${doc.title}"? This action cannot be undone.`)) return;
    try {
      await api.delete(`/documents/${doc._id}`);
      setOwned((prev) => prev.filter((d) => d._id !== doc._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete document.');
    }
  };

  const showOwned = activeTab === 'all' || activeTab === 'owned';
  const showShared = activeTab === 'all' || activeTab === 'shared';

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0B1120] transition-colors overflow-x-hidden">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-all duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${sidebarCollapsed ? 'lg:w-20' : 'w-64'}`}
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-6 px-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <FileText className="w-4 h-4" />
              </div>
              {!sidebarCollapsed && (
                <span className="text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate">
                  CollabDocs
                </span>
              )}
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSidebarCollapsed((c) => !c)}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          <button
            onClick={handleCreate}
            disabled={creating}
            title="New Document"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-xs transition-all active:scale-[0.98] mb-2.5"
          >
            <Plus className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && (creating ? 'Creating...' : 'New Document')}
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            title="Import .txt / .md / .docx"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium rounded-xl transition-all active:scale-[0.98] mb-6"
          >
            <Upload className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && (uploading ? 'Importing...' : 'Import Word / Text')}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.docx"
            onChange={handleFileChange}
            className="hidden"
          />

          <nav className="space-y-1">
            {[
              { id: 'all', label: 'All Documents', icon: FolderOpen },
              { id: 'owned', label: 'My Documents', icon: FileText },
              { id: 'shared', label: 'Shared with Me', icon: Users },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  title={item.label}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  } ${sidebarCollapsed ? 'justify-center' : ''}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation"
                className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search documents by title..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <ThemeToggle />
              <UserProfileMenu />
            </div>
          </div>
        </header>

        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
          {/* Welcome & Stats */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
          >
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Welcome back, {user?.name?.split(' ')[0] || 'there'}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {owned.length} owned {owned.length === 1 ? 'document' : 'documents'} &middot;{' '}
                {shared.length} shared with you
              </p>
            </div>
            <button
              onClick={handleCreate}
              disabled={creating}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-xs transition-all active:scale-[0.98] shrink-0"
            >
              <Plus className="w-4 h-4" />
              {creating ? 'Creating...' : 'New Document'}
            </button>
          </motion.div>

          {error && (
            <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-sm text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-44 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 animate-pulse"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 mb-4" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3 mb-2" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-800/60 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {showOwned && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                      My Documents
                    </h2>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {owned.length} {owned.length === 1 ? 'document' : 'documents'}
                    </span>
                  </div>

                  {owned.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center">
                      <FileText className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2.5" />
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">
                        No documents yet
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                        Create a new document or upload a .txt / .md file to get started.
                      </p>
                      <button
                        onClick={handleCreate}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Create Document
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {owned.map((doc, idx) => (
                        <DocumentCard
                          key={doc._id}
                          doc={doc}
                          index={idx}
                          onOpen={(id) => navigate(`/documents/${id}`)}
                          onDelete={handleDelete}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {showShared && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                      Shared with Me
                    </h2>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {shared.length} {shared.length === 1 ? 'document' : 'documents'}
                    </span>
                  </div>

                  {shared.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
                      <Users className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Documents shared with you by others will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {shared.map((doc, idx) => (
                        <DocumentCard
                          key={doc._id}
                          doc={doc}
                          index={idx}
                          onOpen={(id) => navigate(`/documents/${id}`)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
