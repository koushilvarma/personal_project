import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckSquare,
  Code2,
  ExternalLink,
  FileText,
  Link2,
  PhoneCall,
  Plus,
  Save,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_CHECKLIST,
  PIPELINE_STAGES,
  PORTAL_PRESETS,
  WORK_MODES,
  isHttpUrl,
} from '../constants/pipeline';
import CompanyAvatar from './CompanyAvatar';

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildInitialForm(application) {
  if (application) {
    return {
      companyName: application.companyName || '',
      roleTitle: application.roleTitle || '',
      status: application.status || 'Applied',
      dateApplied: application.dateApplied || '',
      nextFollowUpDate: application.nextFollowUpDate || '',
      workMode: application.workMode || 'Remote',
      location: application.location || '',
      stipend: application.stipend || '',
      applicationLink: application.applicationLink || '',
      portal: application.portal || '',
      jobDescription: application.jobDescription || '',
      hrNotes: application.hrNotes || '',
      technicalNotes: application.technicalNotes || '',
      generalNotes: application.generalNotes || '',
      checklist:
        Array.isArray(application.checklist) && application.checklist.length > 0
          ? application.checklist.map((item) => ({ ...item }))
          : DEFAULT_CHECKLIST.map((item) => ({ ...item })),
    };
  }
  return {
    companyName: '',
    roleTitle: '',
    status: 'Applied',
    dateApplied: getTodayDateString(),
    nextFollowUpDate: '',
    workMode: 'Remote',
    location: '',
    stipend: '',
    applicationLink: '',
    portal: '',
    jobDescription: '',
    hrNotes: '',
    technicalNotes: '',
    generalNotes: '',
    checklist: DEFAULT_CHECKLIST.map((item) => ({ ...item })),
  };
}

const TABS = [
  { id: 'details', label: 'Details & JD', icon: FileText },
  { id: 'logs', label: 'Interview Prep & Logs', icon: Code2 },
  { id: 'checklist', label: 'Quick Checklist', icon: CheckSquare },
];

const inputClass =
  'w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/20 transition';

export default function ApplicationDrawer({
  isOpen,
  application,
  onClose,
  onSave,
  onDelete,
  onTriggerConfetti,
}) {
  const [form, setForm] = useState(() => buildInitialForm(application));
  const [activeTab, setActiveTab] = useState('details');
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    setForm(buildInitialForm(application));
    setActiveTab('details');
    setNewTaskLabel('');
    setConfirmDelete(false);
    setValidationError('');
  }, [application, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const isEditing = Boolean(application);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (validationError) setValidationError('');
  };

  const handleStageStepClick = (stageId) => {
    const prevStatus = form.status;
    updateField('status', stageId);
    if (stageId === 'Accepted' && prevStatus !== 'Accepted') {
      onTriggerConfetti?.();
    }
  };

  const toggleChecklistItem = (itemId) => {
    setForm((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === itemId ? { ...item, done: !item.done } : item
      ),
    }));
  };

  const addChecklistItem = () => {
    const label = newTaskLabel.trim();
    if (!label) return;
    setForm((prev) => ({
      ...prev,
      checklist: [
        ...prev.checklist,
        { id: `task-${Date.now()}`, label, done: false },
      ],
    }));
    setNewTaskLabel('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.companyName.trim() || !form.roleTitle.trim()) {
      setValidationError('Company Name and Role Title are required.');
      setActiveTab('details');
      return;
    }
    onSave(
      {
        ...form,
        companyName: form.companyName.trim(),
        roleTitle: form.roleTitle.trim(),
      },
      application?.id
    );
  };

  const doneCount = form.checklist.filter((c) => c.done).length;
  const checklistPct =
    form.checklist.length > 0
      ? Math.round((doneCount / form.checklist.length) * 100)
      : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Slide-over Glassmorphic Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="relative z-10 w-full max-w-2xl bg-[#0B0B0F]/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl flex flex-col h-full"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <CompanyAvatar
                  name={form.companyName || 'New'}
                  size="lg"
                />
                <div className="min-w-0">
                  <h2
                    id="drawer-title"
                    className="text-base sm:text-lg font-semibold text-white truncate"
                  >
                    {isEditing
                      ? form.companyName || 'Edit Application'
                      : 'New Application'}
                  </h2>
                  <p className="text-xs text-zinc-400 truncate">
                    {form.roleTitle || 'Configure role, stage & interview prep'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Interactive Visual Stage Stepper */}
            <div className="px-5 sm:px-6 py-3 border-b border-white/10 bg-white/[0.02] shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {PIPELINE_STAGES.map((stage) => {
                  const active = form.status === stage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => handleStageStepClick(stage.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer shrink-0 ${
                        active
                          ? `${stage.badgeClass} ring-1 ring-white/20`
                          : 'border-white/10 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:border-white/20'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${stage.dotClass}`}
                      />
                      <span>{stage.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 Animated Tabs */}
            <div className="px-5 sm:px-6 pt-3 border-b border-white/10 flex items-center gap-2 shrink-0">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative pb-2.5 px-2 text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                    {tab.id === 'checklist' && (
                      <span className="rounded-full bg-white/10 px-1.5 py-0.2 text-[10px] tabular-nums text-zinc-300">
                        {doneCount}/{form.checklist.length}
                      </span>
                    )}
                    {active && (
                      <motion.div
                        layoutId="drawer-tab-indicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Form Body */}
            <form
              id="application-drawer-form"
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto px-5 sm:px-6 py-5"
            >
              {validationError && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
                >
                  {validationError}
                </div>
              )}

              {activeTab === 'details' && (
                <motion.div
                  key="tab-details"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Company Name <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.companyName}
                        onChange={(e) =>
                          updateField('companyName', e.target.value)
                        }
                        placeholder="e.g., Vercel, Stripe, Atlassian"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Role Title <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.roleTitle}
                        onChange={(e) =>
                          updateField('roleTitle', e.target.value)
                        }
                        placeholder="e.g., Software Engineering Intern"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Work Mode
                      </label>
                      <select
                        value={form.workMode}
                        onChange={(e) =>
                          updateField('workMode', e.target.value)
                        }
                        className={`${inputClass} cursor-pointer`}
                      >
                        {WORK_MODES.map((mode) => (
                          <option key={mode} value={mode} className="bg-zinc-900">
                            {mode}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Location
                      </label>
                      <input
                        type="text"
                        value={form.location}
                        onChange={(e) =>
                          updateField('location', e.target.value)
                        }
                        placeholder="e.g., Bengaluru / Remote"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Stipend / Compensation
                      </label>
                      <input
                        type="text"
                        value={form.stipend}
                        onChange={(e) => updateField('stipend', e.target.value)}
                        placeholder="e.g., ₹50,000/mo"
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Date Applied
                      </label>
                      <input
                        type="date"
                        value={form.dateApplied}
                        onChange={(e) =>
                          updateField('dateApplied', e.target.value)
                        }
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Next Follow-up Date
                      </label>
                      <input
                        type="date"
                        value={form.nextFollowUpDate}
                        onChange={(e) =>
                          updateField('nextFollowUpDate', e.target.value)
                        }
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-zinc-300">
                      <span className="inline-flex items-center gap-1">
                        <Link2 className="h-3 w-3 text-zinc-400" />
                        Application Link / Portal
                      </span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={form.applicationLink}
                        onChange={(e) =>
                          updateField('applicationLink', e.target.value)
                        }
                        placeholder="Paste URL or portal name"
                        className={inputClass}
                      />
                      {isHttpUrl(form.applicationLink) && (
                        <a
                          href={form.applicationLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-2 text-xs font-medium text-indigo-300 transition shrink-0"
                        >
                          <span>Open Link</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {PORTAL_PRESETS.map((preset) => {
                        const active = form.portal === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() =>
                              updateField('portal', active ? '' : preset)
                            }
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                              active
                                ? 'border-indigo-400/50 bg-indigo-500/15 text-indigo-300'
                                : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="jd-textarea"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Job Description (JD)
                    </label>
                    <textarea
                      id="jd-textarea"
                      rows={9}
                      value={form.jobDescription}
                      onChange={(e) =>
                        updateField('jobDescription', e.target.value)
                      }
                      placeholder="Paste the full job description for interview prep..."
                      className={`${inputClass} leading-relaxed resize-y`}
                    />
                  </div>
                </motion.div>
              )}

              {activeTab === 'logs' && (
                <motion.div
                  key="tab-logs"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <div className="rounded-xl border border-white/10 bg-zinc-900/50 p-4 space-y-2">
                    <label
                      htmlFor="hr-notes"
                      className="flex items-center gap-1.5 text-xs font-semibold text-purple-300"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>HR Call Notes</span>
                    </label>
                    <textarea
                      id="hr-notes"
                      rows={4}
                      value={form.hrNotes}
                      onChange={(e) => updateField('hrNotes', e.target.value)}
                      placeholder="Expectations, stipend discussion, availability, PPO conversion..."
                      className={inputClass}
                    />
                  </div>

                  <div className="rounded-xl border border-white/10 bg-zinc-900/50 p-4 space-y-2">
                    <label
                      htmlFor="tech-notes"
                      className="flex items-center gap-1.5 text-xs font-semibold text-amber-300"
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      <span>Technical Round Notes</span>
                    </label>
                    <textarea
                      id="tech-notes"
                      rows={5}
                      value={form.technicalNotes}
                      onChange={(e) =>
                        updateField('technicalNotes', e.target.value)
                      }
                      placeholder="Questions asked, DSA/DevOps topics, coding problems, feedback..."
                      className={inputClass}
                    />
                  </div>

                  <div className="rounded-xl border border-white/10 bg-zinc-900/50 p-4 space-y-2">
                    <label
                      htmlFor="general-notes"
                      className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200"
                    >
                      <StickyNote className="h-3.5 w-3.5 text-zinc-400" />
                      <span>Recruiter Contact Info &amp; General Notes</span>
                    </label>
                    <textarea
                      id="general-notes"
                      rows={3}
                      value={form.generalNotes}
                      onChange={(e) =>
                        updateField('generalNotes', e.target.value)
                      }
                      placeholder="Recruiter email, phone, LinkedIn, referral contact..."
                      className={inputClass}
                    />
                  </div>
                </motion.div>
              )}

              {activeTab === 'checklist' && (
                <motion.div
                  key="tab-checklist"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <div className="rounded-xl border border-white/10 bg-zinc-900/50 p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-300">
                        Application Readiness
                      </span>
                      <span className="font-semibold text-indigo-300 tabular-nums">
                        {checklistPct}% ({doneCount}/{form.checklist.length})
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${checklistPct}%` }}
                        transition={{ duration: 0.35 }}
                        className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    {form.checklist.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleChecklistItem(item.id)}
                        className={`w-full flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition cursor-pointer ${
                          item.done
                            ? 'border-emerald-500/25 bg-emerald-500/10 text-zinc-200'
                            : 'border-white/10 bg-zinc-900/50 text-zinc-300 hover:border-white/20'
                        }`}
                      >
                        <span
                          className={`h-4 w-4 rounded flex items-center justify-center border shrink-0 transition ${
                            item.done
                              ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                              : 'border-white/25 bg-zinc-950'
                          }`}
                        >
                          {item.done && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span
                          className={
                            item.done ? 'line-through text-zinc-400' : ''
                          }
                        >
                          {item.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={newTaskLabel}
                      onChange={(e) => setNewTaskLabel(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addChecklistItem();
                        }
                      }}
                      placeholder="Add custom checklist item..."
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={addChecklistItem}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-2 text-xs font-medium text-zinc-200 transition cursor-pointer shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </form>

            {/* Footer */}
            <div className="px-5 sm:px-6 py-3.5 border-t border-white/10 bg-zinc-900/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
              {isEditing ? (
                confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onDelete(application.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 px-3 py-1.5 text-xs font-medium text-white transition cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/5 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-300 transition cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                )
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-medium text-zinc-300 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="application-drawer-form"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/25 px-4 py-2 text-xs font-medium text-white shadow-lg shadow-indigo-950/50 transition cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{isEditing ? 'Save Changes' : 'Create Application'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
