import {
  Code2,
  ExternalLink,
  FileText,
  Pencil,
  PhoneCall,
  Trash2,
} from 'lucide-react';
import {
  PIPELINE_STAGES,
  STAGE_MAP,
  daysSince,
  formatShortDate,
  isHttpUrl,
  needsFollowUp,
} from '../constants/pipeline';
import CompanyAvatar from './CompanyAvatar';

export default function ApplicationsTable({
  applications,
  onSelectApp,
  onStatusChange,
  onDeleteApp,
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 backdrop-blur-xl overflow-hidden">
      {applications.length === 0 ? (
        <div className="py-16 px-4 text-center">
          <p className="text-sm font-medium text-zinc-300">
            No matching applications found
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Try adjusting your search query or status filter.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[860px]">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <th className="py-3.5 px-4">Company &amp; Role</th>
                <th className="py-3.5 px-4">Stage</th>
                <th className="py-3.5 px-4">Mode &amp; Location</th>
                <th className="py-3.5 px-4">Stipend</th>
                <th className="py-3.5 px-4">Applied</th>
                <th className="py-3.5 px-4">Notes</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {applications.map((app) => {
                const stage = STAGE_MAP[app.status] || STAGE_MAP.Applied;
                const followUpDue = needsFollowUp(app);
                const elapsed = daysSince(app.dateApplied);

                return (
                  <tr
                    key={app.id}
                    onClick={() => onSelectApp(app)}
                    className="hover:bg-white/[0.04] transition cursor-pointer"
                  >
                    <td className="py-3.5 px-4 max-w-[280px]">
                      <div className="flex items-center gap-3">
                        <CompanyAvatar name={app.companyName} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-white truncate">
                              {app.companyName}
                            </span>
                            {followUpDue && (
                              <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300 tabular-nums">
                                {elapsed}d no revert
                              </span>
                            )}
                          </div>
                          <p className="text-zinc-400 mt-0.5 truncate">
                            {app.roleTitle}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td
                      className="py-3.5 px-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={app.status}
                        onChange={(e) => onStatusChange(app.id, e.target.value)}
                        aria-label={`Status for ${app.companyName}`}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium bg-zinc-950 focus:outline-none cursor-pointer ${stage.badgeClass}`}
                      >
                        {PIPELINE_STAGES.map((s) => (
                          <option
                            key={s.id}
                            value={s.id}
                            className="bg-zinc-900 text-zinc-100"
                          >
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                        {app.workMode}
                      </span>
                      {app.location && (
                        <p className="text-zinc-500 mt-1 truncate max-w-[160px]">
                          {app.location}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-zinc-200 font-medium tabular-nums">
                      {app.stipend || <span className="text-zinc-600">—</span>}
                    </td>

                    <td className="py-3.5 px-4 tabular-nums">
                      <div className="text-zinc-200">
                        {formatShortDate(app.dateApplied)}
                      </div>
                      {app.nextFollowUpDate && (
                        <div className="text-[11px] text-indigo-300 mt-0.5">
                          Next: {formatShortDate(app.nextFollowUpDate)}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <FileText
                          className={`h-3.5 w-3.5 ${
                            app.jobDescription?.trim()
                              ? 'text-cyan-400'
                              : 'text-zinc-700'
                          }`}
                        />
                        <PhoneCall
                          className={`h-3.5 w-3.5 ${
                            app.hrNotes?.trim()
                              ? 'text-purple-400'
                              : 'text-zinc-700'
                          }`}
                        />
                        <Code2
                          className={`h-3.5 w-3.5 ${
                            app.technicalNotes?.trim()
                              ? 'text-amber-400'
                              : 'text-zinc-700'
                          }`}
                        />
                      </div>
                    </td>

                    <td
                      className="py-3.5 px-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        {isHttpUrl(app.applicationLink) && (
                          <a
                            href={app.applicationLink}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-300 hover:bg-white/5 transition"
                            title="Open link"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectApp(app)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition cursor-pointer"
                          title="Edit details"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteApp(app.id)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                          title="Delete application"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
