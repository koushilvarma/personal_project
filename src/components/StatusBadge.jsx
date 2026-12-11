import { STAGE_MAP } from '../constants/pipeline';

export default function StatusBadge({ status, size = 'sm' }) {
  const stage = STAGE_MAP[status] || STAGE_MAP.Applied;
  const sizeClasses =
    size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${stage.badgeClass} ${sizeClasses}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${stage.dotClass}`} />
      {stage.label}
    </span>
  );
}
