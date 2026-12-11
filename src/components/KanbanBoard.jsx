import { useState } from 'react';
import {
  Code2,
  ExternalLink,
  FileText,
  PhoneCall,
} from 'lucide-react';
import {
  PIPELINE_STAGES,
  daysSince,
  isHttpUrl,
  needsFollowUp,
} from '../constants/pipeline';
import CompanyAvatar from './CompanyAvatar';

export default function KanbanBoard({
  applications,
  onSelectApp,
  onStatusChange,
}) {
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  const handleDragStart = (e, appId) => {
    setDraggedId(appId);
    e.dataTransfer.setData('text/plain', appId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, stageId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stageId) {
      setDragOverStage(stageId);
    }
  };

  const handleDragLeave = (stageId) => {
    if (dragOverStage === stageId) {
      setDragOverStage(null);
    }
  };

  const handleDrop = (e, stageId) => {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData('text/plain') || draggedId;
    if (droppedId) {
      onStatusChange(droppedId, stageId);
    }
    setDraggedId(null);
    setDragOverStage(null);
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x">
      {PIPELINE_STAGES.map((stage) => {
        const stageApps = applications.filter((app) => app.status === stage.id);
        const isDropTarget = dragOverStage === stage.id;

        return (
          <div
            key={stage.id}
            onDragOver={(e) => handleDragOver(e, stage.id)}
            onDragLeave={() => handleDragLeave(stage.id)}
            onDrop={(e) => handleDrop(e, stage.id)}
            className={`w-[300px] sm:w-[315px] shrink-0 snap-start rounded-2xl border border-t-2 bg-zinc-900/50 backdrop-blur-xl flex flex-col max-h-[calc(100vh-340px)] min-h-[380px] transition-all duration-200 ${
              stage.columnHeaderClass
            } ${
              isDropTarget
                ? 'border-indigo-400/60 bg-indigo-500/10 ring-2 ring-indigo-500/20'
                : 'border-white/10'
            }`}
          >
            {/* Column Header */}
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${stage.dotClass} ${stage.glowClass}`}
                />
                <h3 className="text-xs font-semibold tracking-wide text-zinc-200 truncate">
                  {stage.label}
                </h3>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums ${stage.countClass}`}
              >
                {stageApps.length}
              </span>
            </div>

            {/* Cards List */}
            <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
              {stageApps.length === 0 ? (
                <div className="h-28 rounded-xl border border-dashed border-white/10 bg-white/[0.02] flex items-center justify-center px-4 text-center">
                  <p className="text-xs text-zinc-500">
                    Drop cards into {stage.label}
                  </p>
                </div>
              ) : (
                stageApps.map((app) => {
                  const elapsedDays = daysSince(app.dateApplied);
                  const followUpDue = needsFollowUp(app);
                  const hasJd = Boolean(app.jobDescription?.trim());
                  const hasHr = Boolean(app.hrNotes?.trim());
                  const hasTech = Boolean(app.technicalNotes?.trim());
                  const isDragging = draggedId === app.id;

                  return (
                    <article
                      key={app.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, app.id)}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverStage(null);
                      }}
                      onClick={() => onSelectApp(app)}
                      className={`group rounded-xl border border-white/10 bg-zinc-900/80 hover:border-white/25 hover:bg-zinc-900 p-3.5 transition-all duration-200 cursor-grab active:cursor-grabbing ${
                        isDragging
                          ? 'rotate-2 scale-105 shadow-2xl shadow-black/80 border-indigo-400/50 opacity-90'
                          : 'shadow-sm shadow-black/40'
                      }`}
                    >
                      {/* Top row: Monogram + Company + Role */}
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <CompanyAvatar name={app.companyName} size="md" />
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-white group-hover:text-indigo-300 transition truncate">
                              {app.companyName}
                            </h4>
                            <p className="text-xs text-zinc-400 mt-0.5 line-clamp-2">
                              {app.roleTitle}
                            </p>
                          </div>
                        </div>

                        {isHttpUrl(app.applicationLink) && (
                          <a
                            href={app.applicationLink}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-indigo-300 hover:bg-white/5 transition shrink-0"
                            title="Open application link"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>

                      {/* Pills: Work Mode + Stipend */}
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                          {app.workMode}
                        </span>
                        {app.stipend && (
                          <span className="inline-flex items-center rounded-md border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 tabular-nums">
                            {app.stipend}
                          </span>
                        )}
                        {followUpDue && (
                          <span className="inline-flex items-center rounded-md border border-amber-400/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                            Follow-up due
                          </span>
                        )}
                      </div>

                      {/* Subtle Bottom Footer: Applied X days ago + Notes indicators */}
                      <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                        <span className="tabular-nums">
                          {app.dateApplied
                            ? elapsedDays === 0
                              ? 'Applied today'
                              : `Applied ${elapsedDays}d ago`
                            : 'No date'}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <span
                            title={hasJd ? 'JD added' : 'No JD yet'}
                            className={`p-1 rounded ${
                              hasJd
                                ? 'text-cyan-400 bg-cyan-500/10'
                                : 'text-zinc-700'
                            }`}
                          >
                            <FileText className="h-3 w-3" />
                          </span>
                          <span
                            title={hasHr ? 'HR Notes added' : 'No HR Notes'}
                            className={`p-1 rounded ${
                              hasHr
                                ? 'text-purple-400 bg-purple-500/10'
                                : 'text-zinc-700'
                            }`}
                          >
                            <PhoneCall className="h-3 w-3" />
                          </span>
                          <span
                            title={hasTech ? 'Tech Notes added' : 'No Tech Notes'}
                            className={`p-1 rounded ${
                              hasTech
                                ? 'text-amber-400 bg-amber-500/10'
                                : 'text-zinc-700'
                            }`}
                          >
                            <Code2 className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
