export interface ContributionEntry {
  date: string;
  count: number;
  level?: number;
}

export interface ContributionSnapshot {
  username: string;
  updatedAt: number;
  contributions: ContributionEntry[];
}

export const SNAPSHOT_DAYS = 365;
export const CONTRIBUTIONS_API = "https://github-contributions-api.jogruber.de/v4/";

export function normalizeContributions(input: unknown): ContributionEntry[] {
  if (!Array.isArray(input)) return [];
  const days = new Map<string, ContributionEntry>();
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const { date, count, level } = item;
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const timestamp = Date.parse(`${date}T00:00:00Z`);
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) continue;
    if (!Number.isSafeInteger(count) || count < 0) continue;
    days.set(date, { date, count, ...(Number.isInteger(level) && level >= 0 && level <= 4 ? { level } : {}) });
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}

// A published snapshot must contain an actual, uninterrupted year of daily records.
export function completeYear(days: ContributionEntry[]): boolean {
  return days.length === SNAPSHOT_DAYS && days.every((day, i) => i === 0 ||
    Date.parse(`${day.date}T00:00:00Z`) - Date.parse(`${days[i - 1].date}T00:00:00Z`) === 86400000);
}

export function parseContributionSnapshot(input: unknown, username: string): ContributionSnapshot | null {
  if (!input || typeof input !== "object") return null;
  const { username: owner, updatedAt, contributions } = input as Partial<ContributionSnapshot>;
  if (typeof owner !== "string" || owner.toLowerCase() !== username.toLowerCase() ||
      typeof updatedAt !== "number" || !Number.isFinite(updatedAt) || updatedAt <= 0 ||
      !Array.isArray(contributions) || contributions.length !== SNAPSHOT_DAYS) return null;
  const days = normalizeContributions(contributions);
  if (!completeYear(days)) return null;
  return { username: owner, updatedAt, contributions: days };
}
