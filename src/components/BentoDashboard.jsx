import { motion } from 'framer-motion';
import {
  Activity,
  Award,
  BellRing,
  Layers,
} from 'lucide-react';
import {
  ACTIVE_INTERVIEW_STAGES,
  needsFollowUp,
} from '../constants/pipeline';

export default function BentoDashboard({
  applications,
  activeQuickFilter,
  onToggleQuickFilter,
}) {
  const total = applications.length;
  const appliedCount = applications.filter((a) => a.status === 'Applied').length;
  const activeCount = applications.filter((a) =>
    ACTIVE_INTERVIEW_STAGES.has(a.status)
  ).length;
  const acceptedCount = applications.filter((a) => a.status === 'Accepted').length;
  const followUpCount = applications.filter(needsFollowUp).length;

  const revertCount = applications.filter((a) => a.status === 'Revert Back').length;
  const hrCount = applications.filter((a) => a.status === 'HR Call').length;
  const techCount = applications.filter(
    (a) => a.status === 'Technical Round'
  ).length;

  const appliedPct = total > 0 ? (appliedCount / total) * 100 : 0;
  const activePct = total > 0 ? (activeCount / total) * 100 : 0;
  const acceptedPct = total > 0 ? (acceptedCount / total) * 100 : 0;
  const offerRate = total > 0 ? Math.round((acceptedCount / total) * 100) : 0;

  // Circular SVG progress ring math
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (offerRate / 100) * circumference;

  const isOfferFilterActive = activeQuickFilter === 'accepted';
  const isOverdueFilterActive = activeQuickFilter === 'overdue';

  return (
    <section
      aria-label="Bento Pipeline Analytics"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* 1. Pipeline Pulse */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/60 backdrop-blur-xl p-5 hover:border-white/25 transition flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-zinc-400">Pipeline Pulse</p>
            <p className="mt-1.5 text-3xl font-semibold tracking-tight text-white tabular-nums">
              {total}
            </p>
          </div>
          <div className="h-9 w-9 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-indigo-400">
            <Layers className="h-4 w-4" />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <div className="h-2 w-full rounded-full bg-zinc-800/90 overflow-hidden flex">
            {appliedPct > 0 && (
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${appliedPct}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="h-full bg-blue-400"
                title={`Applied: ${appliedCount}`}
              />
            )}
            {activePct > 0 && (
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${activePct}%` }}
                transition={{ duration: 0.5, delay: 0.05, ease: 'easeOut' }}
                className="h-full bg-cyan-400"
                title={`Active Interviews: ${activeCount}`}
              />
            )}
            {acceptedPct > 0 && (
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${acceptedPct}%` }}
                transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
                className="h-full bg-emerald-400"
                title={`Offers: ${acceptedCount}`}
              />
            )}
          </div>
          <div className="flex items-center justify-between text-[11px] text-zinc-400 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              {appliedCount} Applied
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              {activeCount} Active
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {acceptedCount} Offers
            </span>
          </div>
        </div>
      </div>

      {/* 2. Active Stages */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/60 backdrop-blur-xl p-5 hover:border-white/25 transition flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-zinc-400">Active Stages</p>
            <p className="mt-1.5 text-3xl font-semibold tracking-tight text-white tabular-nums">
              {activeCount}
            </p>
          </div>
          <div className="h-9 w-9 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-cyan-400">
            <Activity className="h-4 w-4" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-[11px] tabular-nums">
          <div className="rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-1.5">
            <div className="flex items-center gap-1.5 text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
              <span>Revert</span>
            </div>
            <p className="mt-0.5 font-semibold text-zinc-100">{revertCount}</p>
          </div>
          <div className="rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-1.5">
            <div className="flex items-center gap-1.5 text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse shadow-[0_0_8px_rgba(192,132,252,0.8)]" />
              <span>HR</span>
            </div>
            <p className="mt-0.5 font-semibold text-zinc-100">{hrCount}</p>
          </div>
          <div className="rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-1.5">
            <div className="flex items-center gap-1.5 text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
              <span>Tech</span>
            </div>
            <p className="mt-0.5 font-semibold text-zinc-100">{techCount}</p>
          </div>
        </div>
      </div>

      {/* 3. Offer Conversion */}
      <button
        type="button"
        onClick={() => onToggleQuickFilter('accepted')}
        className={`text-left rounded-2xl border backdrop-blur-xl p-5 transition cursor-pointer flex items-center justify-between gap-4 ${
          isOfferFilterActive
            ? 'border-emerald-400/50 bg-emerald-500/10 ring-2 ring-emerald-500/20'
            : 'border-white/10 bg-zinc-900/60 hover:border-white/25'
        }`}
      >
        <div>
          <p className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-emerald-400" />
            <span>Offer Conversion</span>
          </p>
          <p className="mt-1.5 text-3xl font-semibold tracking-tight text-emerald-400 tabular-nums">
            {offerRate}%
          </p>
          <p className="mt-2 text-[11px] text-zinc-400">
            {isOfferFilterActive
              ? 'Showing Accepted only · Click to reset'
              : `${acceptedCount} accepted · Click to filter`}
          </p>
        </div>

        {/* Circular SVG Progress Ring */}
        <div className="relative h-14 w-14 shrink-0 flex items-center justify-center">
          <svg className="h-14 w-14 -rotate-90" viewBox="0 0 48 48">
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="4"
            />
            <motion.circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="#34d399"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
          </svg>
          <span className="absolute text-[11px] font-semibold text-zinc-200 tabular-nums">
            {acceptedCount}
          </span>
        </div>
      </button>

      {/* 4. Action Needed (Follow-up Radar) */}
      <button
        type="button"
        onClick={() => onToggleQuickFilter('overdue')}
        className={`text-left rounded-2xl border backdrop-blur-xl p-5 transition cursor-pointer flex flex-col justify-between ${
          isOverdueFilterActive
            ? 'border-amber-400/50 bg-amber-500/10 ring-2 ring-amber-500/20'
            : 'border-white/10 bg-zinc-900/60 hover:border-white/25'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-zinc-400">
              Action Needed
            </p>
            <p className="mt-1.5 text-3xl font-semibold tracking-tight text-amber-400 tabular-nums">
              {followUpCount}
            </p>
          </div>
          <div className="h-9 w-9 rounded-xl border border-amber-400/20 bg-amber-500/10 flex items-center justify-center text-amber-400">
            <BellRing className="h-4 w-4" />
          </div>
        </div>

        <p className="mt-4 text-[11px] text-zinc-400 flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full shrink-0 ${
              followUpCount > 0
                ? 'bg-amber-400 animate-pulse shadow-[0_0_8px_rgba(251,191,36,0.85)]'
                : 'bg-zinc-600'
            }`}
          />
          <span>
            {isOverdueFilterActive
              ? 'Filtering >7d overdue · Click to reset'
              : 'Waiting >7 days for revert · Click to filter'}
          </span>
        </p>
      </button>
    </section>
  );
}
