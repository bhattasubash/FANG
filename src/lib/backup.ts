import type { ZineIssue } from '../types/zine.ts';

export const BACKUP_FORMAT = 'fang-zine-backup';
export const BACKUP_VERSION = 1;
const MAX_IMPORT_ISSUES = 100;

export interface FangBackupFile {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  issues: ZineIssue[];
}

function isSafeImageSrc(src: unknown): src is string {
  if (typeof src !== 'string' || src.length === 0) return false;
  return src.startsWith('data:image/') || src.startsWith('/');
}

function isValidIssue(raw: unknown): raw is ZineIssue {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || obj.id.trim().length === 0) return false;
  if (typeof obj.issueNumber !== 'number' || !Number.isFinite(obj.issueNumber) || obj.issueNumber < 1) {
    return false;
  }
  if (typeof obj.title !== 'string') return false;
  if (typeof obj.dateLabel !== 'string') return false;
  if (!Array.isArray(obj.drops) || obj.drops.length === 0) return false;

  for (const drop of obj.drops) {
    if (!drop || typeof drop !== 'object') return false;
    const d = drop as Record<string, unknown>;
    if (typeof d.id !== 'string' || d.id.trim().length === 0) return false;
    if (!isSafeImageSrc(d.imageData)) return false;
  }

  return true;
}

export function serializeBackup(issues: ZineIssue[]): string {
  const payload: FangBackupFile = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    issues,
  };
  return JSON.stringify(payload);
}

export function parseAndValidateBackup(
  rawText: string
): { ok: true; issues: ZineIssue[] } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'That file is not a valid .fang backup.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Backup file is empty or unreadable.' };
  }

  const obj = parsed as Record<string, unknown>;
  let candidates: unknown[];

  if (obj.format === BACKUP_FORMAT && Array.isArray(obj.issues)) {
    candidates = obj.issues;
  } else if (isValidIssue(obj)) {
    candidates = [obj];
  } else {
    return { ok: false, error: 'Unrecognized backup format. Pick a .fang.json file exported by FANG XP.' };
  }

  if (candidates.length > MAX_IMPORT_ISSUES) {
    return { ok: false, error: `Backup has too many issues (max ${MAX_IMPORT_ISSUES}).` };
  }

  const valid = candidates.filter(isValidIssue);
  if (valid.length === 0) {
    return { ok: false, error: 'No valid zine issues found inside that backup file.' };
  }

  // Normalize missing optional fields safely
  const normalized: ZineIssue[] = valid.map((issue) => ({
    ...issue,
    preset: issue.preset || 'paper_archive',
    texture: issue.texture || 'matte',
    chaos: issue.chaos || 'scattered',
    layoutSeed: Number.isFinite(issue.layoutSeed) ? issue.layoutSeed : 1,
    createdAt: Number.isFinite(issue.createdAt) ? issue.createdAt : Date.now(),
  }));

  return { ok: true, issues: normalized };
}

export function downloadBackupFile(issues: ZineIssue[], filename?: string): void {
  const json = serializeBackup(issues);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = filename ?? `fang-shelf-backup-${stamp}.fang.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
