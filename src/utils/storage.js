import { DEFAULT_CHECKLIST, STAGE_MAP } from '../constants/pipeline';

const AUTH_STORAGE_KEY = 'orbittrack_auth_session_v1';
const APPS_STORAGE_KEY = 'orbittrack_applications_v1';

const envUsername = import.meta.env.VITE_APP_USERNAME?.trim();
const envPassword = import.meta.env.VITE_APP_PASSWORD?.trim();

export const isUsingDefaultCredentials = !envUsername || !envPassword;
export const EXPECTED_USERNAME = envUsername || 'admin';
export const EXPECTED_PASSWORD = envPassword || 'admin123';

export function validateCredentials(username, password) {
  return username.trim() === EXPECTED_USERNAME && password === EXPECTED_PASSWORD;
}

export function loadAuthSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.authenticated === true && parsed.username) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAuthSession(username) {
  const session = {
    authenticated: true,
    username,
    loggedInAt: new Date().toISOString(),
  };
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  return session;
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function loadApplications() {
  try {
    const raw = localStorage.getItem(APPS_STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.map(normalizeApplication);
  } catch {
    return [];
  }
}

export function saveApplications(applications) {
  localStorage.setItem(APPS_STORAGE_KEY, JSON.stringify(applications));
}

export function normalizeApplication(item) {
  const nowIso = new Date().toISOString();
  const status = STAGE_MAP[item?.status] ? item.status : 'Applied';
  const checklist =
    Array.isArray(item?.checklist) && item.checklist.length > 0
      ? item.checklist.map((c, idx) => ({
          id: String(c?.id || `item-${idx}`),
          label: String(c?.label || 'Task'),
          done: Boolean(c?.done),
        }))
      : DEFAULT_CHECKLIST.map((c) => ({ ...c }));

  return {
    id: item?.id || generateId(),
    companyName: String(item?.companyName || '').trim(),
    roleTitle: String(item?.roleTitle || '').trim(),
    status,
    dateApplied: item?.dateApplied || '',
    nextFollowUpDate: item?.nextFollowUpDate || '',
    workMode: ['Remote', 'Hybrid', 'On-site'].includes(item?.workMode)
      ? item.workMode
      : 'Remote',
    location: String(item?.location || ''),
    stipend: String(item?.stipend || ''),
    applicationLink: String(item?.applicationLink || ''),
    portal: String(item?.portal || ''),
    jobDescription: String(item?.jobDescription || ''),
    hrNotes: String(item?.hrNotes || ''),
    technicalNotes: String(item?.technicalNotes || ''),
    generalNotes: String(item?.generalNotes || ''),
    checklist,
    createdAt: item?.createdAt || nowIso,
    updatedAt: item?.updatedAt || nowIso,
  };
}

export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `app-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function exportApplicationsToJson(applications) {
  const payload = {
    app: 'OrbitTrack',
    version: 1,
    exportedAt: new Date().toISOString(),
    count: applications.length,
    applications,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const dateStr = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `job-tracker-backup-${dateStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedApplicationsJson(rawText) {
  const parsed = JSON.parse(rawText);
  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.applications)
      ? parsed.applications
      : null;

  if (!list) {
    throw new Error(
      'Invalid backup format. Expected a JSON array or an object with an "applications" array.'
    );
  }

  const valid = list
    .map(normalizeApplication)
    .filter((app) => app.companyName && app.roleTitle);

  if (list.length > 0 && valid.length === 0) {
    throw new Error(
      'No valid applications found. Each entry must include companyName and roleTitle.'
    );
  }

  return valid;
}
