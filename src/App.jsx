import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Columns3,
  Plus,
  Search,
  Table2,
  Upload,
  X,
} from 'lucide-react';
import ApplicationDrawer from './components/ApplicationDrawer';
import ApplicationsTable from './components/ApplicationsTable';
import BentoDashboard from './components/BentoDashboard';
import KanbanBoard from './components/KanbanBoard';
import LoginScreen from './components/LoginScreen';
import TopNav from './components/TopNav';
import { PIPELINE_STAGES, needsFollowUp } from './constants/pipeline';
import {
  clearAuthSession,
  exportApplicationsToJson,
  generateId,
  loadApplications,
  loadAuthSession,
  parseImportedApplicationsJson,
  saveApplications,
  saveAuthSession,
} from './utils/storage';

function fireOfferConfetti() {
  confetti({
    particleCount: 70,
    spread: 65,
    origin: { y: 0.65 },
    colors: ['#34d399', '#6366f1', '#22d3ee', '#fbbf24'],
  });
}

export default function App() {
  const [session, setSession] = useState(() => loadAuthSession());
  const [applications, setApplications] = useState(() => loadApplications());
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [activeQuickFilter, setActiveQuickFilter] = useState(null); // 'accepted' | 'overdue' | null
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [pendingImport, setPendingImport] = useState(null);
  const [toast, setToast] = useState(null);
  const searchInputRef = useRef(null);

  // Persist applications
  useEffect(() => {
    saveApplications(applications);
  }, [applications]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Cmd/Ctrl + K instant search shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
  };

  const selectedApp = useMemo(
    () => applications.find((app) => app.id === selectedAppId) || null,
    [applications, selectedAppId]
  );

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (activeQuickFilter === 'accepted' && app.status !== 'Accepted') {
        return false;
      }
      if (activeQuickFilter === 'overdue' && !needsFollowUp(app)) {
        return false;
      }
      if (statusFilter !== 'ALL' && app.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        app.companyName.toLowerCase().includes(q) ||
        app.roleTitle.toLowerCase().includes(q) ||
        app.location.toLowerCase().includes(q) ||
        app.portal.toLowerCase().includes(q)
      );
    });
  }, [applications, searchQuery, statusFilter, activeQuickFilter]);

  const handleToggleQuickFilter = (filterKey) => {
    setActiveQuickFilter((prev) => (prev === filterKey ? null : filterKey));
  };

  const handleLogin = (username) => {
    const newSession = saveAuthSession(username);
    setSession(newSession);
  };

  const handleLogout = () => {
    clearAuthSession();
    setSession(null);
    setDrawerOpen(false);
    setSelectedAppId(null);
  };

  const handleOpenAdd = () => {
    setSelectedAppId(null);
    setDrawerOpen(true);
  };

  const handleSelectApp = (app) => {
    setSelectedAppId(app.id);
    setDrawerOpen(true);
  };

  const handleSaveApplication = (formData, existingId) => {
    const nowIso = new Date().toISOString();

    if (existingId) {
      const prevApp = applications.find((a) => a.id === existingId);
      if (formData.status === 'Accepted' && prevApp?.status !== 'Accepted') {
        fireOfferConfetti();
      }
      setApplications((prev) =>
        prev.map((app) =>
          app.id === existingId
            ? { ...app, ...formData, updatedAt: nowIso }
            : app
        )
      );
      showToast(`Updated ${formData.companyName}`);
    } else {
      if (formData.status === 'Accepted') {
        fireOfferConfetti();
      }
      const newApp = {
        ...formData,
        id: generateId(),
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setApplications((prev) => [newApp, ...prev]);
      showToast(`Added ${formData.companyName} to pipeline`);
    }

    setDrawerOpen(false);
    setSelectedAppId(null);
  };

  const handleStatusChange = (appId, nextStatus) => {
    const target = applications.find((a) => a.id === appId);
    if (!target || target.status === nextStatus) return;

    if (nextStatus === 'Accepted') {
      fireOfferConfetti();
      showToast(`Offer accepted at ${target.companyName}!`);
    }

    const nowIso = new Date().toISOString();
    setApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? { ...app, status: nextStatus, updatedAt: nowIso }
          : app
      )
    );
  };

  const handleDeleteApplication = (appId) => {
    const target = applications.find((a) => a.id === appId);
    setApplications((prev) => prev.filter((app) => app.id !== appId));
    if (selectedAppId === appId) {
      setDrawerOpen(false);
      setSelectedAppId(null);
    }
    if (target) {
      showToast(`Deleted ${target.companyName}`);
    }
  };

  const handleExportJson = () => {
    exportApplicationsToJson(applications);
    showToast(`Exported ${applications.length} applications to JSON`);
  };

  const handleImportFile = async (file) => {
    try {
      const text = await file.text();
      const importedApps = parseImportedApplicationsJson(text);

      if (applications.length === 0) {
        setApplications(importedApps);
        showToast(`Imported ${importedApps.length} applications`);
      } else {
        setPendingImport({
          fileName: file.name,
          apps: importedApps,
        });
      }
    } catch (err) {
      showToast(err.message || 'Failed to import JSON file', 'error');
    }
  };

  const applyImport = (mode) => {
    if (!pendingImport) return;
    const incoming = pendingImport.apps;

    if (mode === 'replace') {
      setApplications(incoming);
      showToast(`Replaced pipeline with ${incoming.length} imported entries`);
    } else {
      setApplications((prev) => {
        const existingMap = new Map(prev.map((item) => [item.id, item]));
        for (const item of incoming) {
          existingMap.set(item.id, item);
        }
        return Array.from(existingMap.values());
      });
      showToast(`Merged ${incoming.length} imported entries`);
    }
    setPendingImport(null);
  };

  if (!session) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="relative min-h-screen bg-[#09090B] text-zinc-100 flex flex-col overflow-x-hidden"
    >
      {/* Subtle radial ambient lighting behind header */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[320px] bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.16),transparent_70%)]"
      />

      <TopNav
        username={session.username}
        onAddNew={handleOpenAdd}
        onExportJson={handleExportJson}
        onImportFile={handleImportFile}
        onLogout={handleLogout}
      />

      <main className="relative z-10 flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-6 space-y-6">
        {/* Interactive 4-Card Bento Grid */}
        <BentoDashboard
          applications={applications}
          activeQuickFilter={activeQuickFilter}
          onToggleQuickFilter={handleToggleQuickFilter}
        />

        {/* Controls Bar: Search (Cmd/Ctrl+K) + Status Pills + Segmented View Switcher */}
        <div className="rounded-2xl border border-white/10 bg-zinc-900/60 backdrop-blur-xl p-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
          {/* Instant Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company, role, location..."
              className="w-full rounded-xl border border-white/10 bg-zinc-950/70 pl-9 pr-20 py-2 text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/20 transition"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="p-0.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <kbd className="hidden sm:inline-flex items-center rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-mono text-zinc-400">
                ⌘K
              </kbd>
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('ALL');
                setActiveQuickFilter(null);
              }}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                statusFilter === 'ALL' && !activeQuickFilter
                  ? 'border-white/25 bg-white/10 text-white'
                  : 'border-white/10 bg-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              All
            </button>
            {PIPELINE_STAGES.map((stage) => {
              const active = statusFilter === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() =>
                    setStatusFilter(active ? 'ALL' : stage.id)
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? stage.badgeClass
                      : 'border-white/10 bg-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${stage.dotClass}`} />
                  <span>{stage.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Sleek Animated Segmented View Switcher */}
          <div className="relative inline-flex items-center rounded-xl border border-white/10 bg-zinc-950/80 p-1 self-start xl:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`relative z-10 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                viewMode === 'kanban'
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {viewMode === 'kanban' && (
                <motion.span
                  layoutId="view-switcher-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-lg bg-indigo-600 shadow-md shadow-indigo-950/60 -z-10"
                />
              )}
              <Columns3 className="h-3.5 w-3.5" />
              <span>Kanban</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`relative z-10 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                viewMode === 'table'
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {viewMode === 'table' && (
                <motion.span
                  layoutId="view-switcher-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-lg bg-indigo-600 shadow-md shadow-indigo-950/60 -z-10"
                />
              )}
              <Table2 className="h-3.5 w-3.5" />
              <span>Smart Table</span>
            </button>
          </div>
        </div>

        {/* Main Workspace */}
        {applications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/40 backdrop-blur-xl py-16 px-6 text-center">
            <p className="text-sm font-semibold text-zinc-200">
              Your pipeline is empty
            </p>
            <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto">
              Start tracking your internship and job applications or import a JSON backup from another device.
            </p>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/30 px-4 py-2 text-xs font-medium text-white transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add First Application</span>
            </button>
          </div>
        ) : viewMode === 'kanban' ? (
          <KanbanBoard
            applications={filteredApplications}
            onSelectApp={handleSelectApp}
            onStatusChange={handleStatusChange}
          />
        ) : (
          <ApplicationsTable
            applications={filteredApplications}
            onSelectApp={handleSelectApp}
            onStatusChange={handleStatusChange}
            onDeleteApp={handleDeleteApplication}
          />
        )}
      </main>

      {/* Tabbed Slide-Over Detail Drawer */}
      <ApplicationDrawer
        isOpen={drawerOpen}
        application={selectedApp}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedAppId(null);
        }}
        onSave={handleSaveApplication}
        onDelete={handleDeleteApplication}
        onTriggerConfetti={fireOfferConfetti}
      />

      {/* Import Merge vs Replace Modal */}
      {pendingImport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900/90 backdrop-blur-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300">
                  <Upload className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Import JSON Backup
                  </h3>
                  <p className="text-xs text-zinc-400 truncate max-w-[260px]">
                    {pendingImport.fileName} ({pendingImport.apps.length}{' '}
                    entries)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="p-1 rounded text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              You currently have {applications.length} application
              {applications.length === 1 ? '' : 's'} saved. Merge imported
              entries with your existing data or replace them?
            </p>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => applyImport('merge')}
                className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-medium text-white transition cursor-pointer"
              >
                Merge with Existing
              </button>
              <button
                type="button"
                onClick={() => applyImport('replace')}
                className="flex-1 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3.5 py-2 text-xs font-medium text-rose-300 transition cursor-pointer"
              >
                Replace All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-xl ${
            toast.tone === 'error'
              ? 'border-rose-500/30 bg-rose-950/90 text-rose-200'
              : 'border-white/15 bg-zinc-900/90 text-zinc-100'
          }`}
        >
          <CheckCircle2
            className={`h-4 w-4 shrink-0 ${
              toast.tone === 'error' ? 'text-rose-400' : 'text-emerald-400'
            }`}
          />
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </motion.div>
  );
}
