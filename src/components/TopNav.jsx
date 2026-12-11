import { useRef } from 'react';
import {
  Briefcase,
  Download,
  LogOut,
  Plus,
  Upload,
} from 'lucide-react';

export default function TopNav({
  username,
  onAddNew,
  onExportJson,
  onImportFile,
  onLogout,
}) {
  const fileInputRef = useRef(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportFile(file);
    }
    e.target.value = '';
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090B]/75 backdrop-blur-xl">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500/25 to-violet-500/20 border border-white/15 flex items-center justify-center text-indigo-300 shadow-inner">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-semibold tracking-tight text-white">
                OrbitTrack
              </span>
              <span className="hidden sm:inline-flex items-center rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
                @{username}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-900/70 hover:bg-zinc-800/80 hover:border-white/25 px-3 py-1.5 text-xs font-medium text-zinc-200 transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Export JSON</span>
            <span className="sm:hidden">Export</span>
          </button>

          <button
            type="button"
            onClick={handleImportClick}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-900/70 hover:bg-zinc-800/80 hover:border-white/25 px-3 py-1.5 text-xs font-medium text-zinc-200 transition cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Import JSON</span>
            <span className="sm:hidden">Import</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/30 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg shadow-indigo-950/50 transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Application</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-900/50 hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300 px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition cursor-pointer"
            title="Logout"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
