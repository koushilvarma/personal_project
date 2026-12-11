import {
  Activity,
  AlertTriangle,
  Award,
  Send,
} from 'lucide-react';
import {
  ACTIVE_INTERVIEW_STAGES,
  isGhostedApplication,
} from '../constants/pipeline';

export default function KpiCards({ applications }) {
  const totalApplied = applications.length;
  const activeInterviews = applications.filter((app) =>
    ACTIVE_INTERVIEW_STAGES.has(app.status)
  ).length;
  const acceptedCount = applications.filter(
    (app) => app.status === 'Accepted'
  ).length;
  const rejectedCount = applications.filter(
    (app) => app.status === 'Rejected'
  ).length;
  const ghostedCount = applications.filter(isGhostedApplication).length;

  const rejectionRate =
    totalApplied > 0 ? Math.round((rejectedCount / totalApplied) * 100) : 0;

  const cards = [
    {
      label: 'Total Applied',
      value: totalApplied,
      subtext:
        totalApplied === 1
          ? '1 active pipeline record'
          : `${totalApplied} tracked applications`,
      icon: Send,
      iconClass: 'text-indigo-600 bg-indigo-50 border-indigo-100',
      accentClass: 'text-slate-900',
    },
    {
      label: 'Active Interviews',
      value: activeInterviews,
      subtext: 'Revert Back + HR + Technical',
      icon: Activity,
      iconClass: 'text-cyan-600 bg-cyan-50 border-cyan-100',
      accentClass: 'text-slate-900',
    },
    {
      label: 'Offers / Accepted',
      value: acceptedCount,
      subtext:
        totalApplied > 0
          ? `${Math.round((acceptedCount / totalApplied) * 100)}% conversion rate`
          : 'No offers logged yet',
      icon: Award,
      iconClass: 'text-emerald-600 bg-emerald-50 border-emerald-100',
      accentClass: 'text-emerald-600',
    },
    {
      label: 'Rejection Rate & Ghosted',
      value: `${rejectionRate}%`,
      subtext: `${rejectedCount} rejected · ${ghostedCount} ghosted (>14d)`,
      icon: AlertTriangle,
      iconClass: 'text-rose-600 bg-rose-50 border-rose-100',
      accentClass: 'text-slate-900',
      highlightGhost: ghostedCount > 0,
    },
  ];

  return (
    <section
      aria-label="Application Analytics Summary"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:border-slate-300/90"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {card.label}
                </p>
                <p
                  className={`mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums ${card.accentClass}`}
                >
                  {card.value}
                </p>
              </div>
              <div
                className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 ${card.iconClass}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2.5 text-xs text-slate-500 flex items-center gap-1.5">
              {card.highlightGhost && (
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
              )}
              <span>{card.subtext}</span>
            </p>
          </div>
        );
      })}
    </section>
  );
}
