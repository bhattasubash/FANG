import Dexie, { type Table } from 'dexie';
import type { ZineIssue } from '@/types/zine';

class FangDatabase extends Dexie {
  issues!: Table<ZineIssue, string>;

  constructor() {
    super('fang_zine_db_v1');
    this.version(1).stores({
      issues: 'id, issueNumber, createdAt',
    });
  }
}

let dbInstance: FangDatabase | null = null;

function getDb(): FangDatabase {
  if (!dbInstance) {
    dbInstance = new FangDatabase();
  }
  return dbInstance;
}

export async function listIssues(): Promise<ZineIssue[]> {
  if (typeof window === 'undefined') return [];
  try {
    return await getDb().issues.orderBy('createdAt').reverse().toArray();
  } catch {
    return [];
  }
}

export async function getNextIssueNumber(): Promise<number> {
  if (typeof window === 'undefined') return 1;
  try {
    const all = await getDb().issues.toArray();
    if (all.length === 0) return 1;
    const maxNum = all.reduce((acc, issue) => Math.max(acc, issue.issueNumber || 0), 0);
    return maxNum + 1;
  } catch {
    return 1;
  }
}

export async function saveIssue(issue: ZineIssue): Promise<void> {
  if (typeof window === 'undefined') return;
  await getDb().issues.put(issue);
}

export async function saveIssuesBulk(issues: ZineIssue[]): Promise<void> {
  if (typeof window === 'undefined' || issues.length === 0) return;
  await getDb().issues.bulkPut(issues);
}

export async function deleteIssue(id: string): Promise<void> {
  if (typeof window === 'undefined') return;
  await getDb().issues.delete(id);
}
