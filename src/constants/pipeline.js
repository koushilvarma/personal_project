export const PIPELINE_STAGES = [
  {
    id: 'Applied',
    shortLabel: 'Applied',
    label: 'Applied',
    dotClass: 'bg-blue-400',
    glowClass: 'shadow-[0_0_10px_rgba(96,165,250,0.65)]',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-400/25',
    columnHeaderClass: 'border-t-blue-400/70',
    countClass: 'bg-blue-500/15 text-blue-300',
  },
  {
    id: 'Revert Back',
    shortLabel: 'Revert',
    label: 'Revert Back',
    dotClass: 'bg-cyan-400',
    glowClass: 'shadow-[0_0_10px_rgba(34,211,238,0.65)]',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/25',
    columnHeaderClass: 'border-t-cyan-400/70',
    countClass: 'bg-cyan-500/15 text-cyan-300',
  },
  {
    id: 'HR Call',
    shortLabel: 'HR',
    label: 'HR Call',
    dotClass: 'bg-purple-400',
    glowClass: 'shadow-[0_0_10px_rgba(192,132,252,0.65)]',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-400/25',
    columnHeaderClass: 'border-t-purple-400/70',
    countClass: 'bg-purple-500/15 text-purple-300',
  },
  {
    id: 'Technical Round',
    shortLabel: 'Tech',
    label: 'Technical Round',
    dotClass: 'bg-amber-400',
    glowClass: 'shadow-[0_0_10px_rgba(251,191,36,0.65)]',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/25',
    columnHeaderClass: 'border-t-amber-400/70',
    countClass: 'bg-amber-500/15 text-amber-300',
  },
  {
    id: 'Accepted',
    shortLabel: 'Accepted',
    label: 'Accepted',
    dotClass: 'bg-emerald-400',
    glowClass: 'shadow-[0_0_12px_rgba(52,211,153,0.75)]',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
    columnHeaderClass: 'border-t-emerald-400/70',
    countClass: 'bg-emerald-500/15 text-emerald-300',
  },
  {
    id: 'Rejected',
    shortLabel: 'Rejected',
    label: 'Rejected',
    dotClass: 'bg-rose-400',
    glowClass: 'shadow-[0_0_10px_rgba(251,113,133,0.6)]',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-400/25',
    columnHeaderClass: 'border-t-rose-400/70',
    countClass: 'bg-rose-500/15 text-rose-300',
  },
];

export const STAGE_MAP = Object.fromEntries(
  PIPELINE_STAGES.map((stage) => [stage.id, stage])
);

export const ACTIVE_INTERVIEW_STAGES = new Set([
  'Revert Back',
  'HR Call',
  'Technical Round',
]);

export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];

export const PORTAL_PRESETS = [
  'LinkedIn',
  'Career Page',
  'Referral',
  'Wellfound',
  'Indeed',
];

export const DEFAULT_CHECKLIST = [
  { id: 'tailored-resume', label: 'Tailored Resume', done: false },
  { id: 'submitted-app', label: 'Submitted Application', done: true },
  { id: 'cold-message', label: 'Sent LinkedIn Cold Message', done: false },
  { id: 'company-questions', label: 'Prepared Company Questions', done: false },
];

export function daysSince(dateString) {
  if (!dateString) return 0;
  const applied = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(applied.getTime())) return 0;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = today.getTime() - applied.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function needsFollowUp(app) {
  return app?.status === 'Applied' && daysSince(app.dateApplied) > 7;
}

export function formatShortDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  return /^https?:\/\/.+/i.test(value.trim());
}
