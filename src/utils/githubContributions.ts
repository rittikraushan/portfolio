import { CONTRIBUTIONS_API, normalizeContributions, parseContributionSnapshot } from "./contributionData.ts";
import type { ContributionEntry } from "./contributionData.ts";
export type { ContributionEntry } from "./contributionData.ts";

export interface CachedContributions {
  updatedAt: number;
  contributions: ContributionEntry[];
  source?: "snapshot";
}

const CACHE_KEY_PREFIX = "gh_contributions_v1_";
const CACHE_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;
const SNAPSHOT_TIMEOUT_MS = 3000;

export interface ContributionResult {
  updatedAt: number;
  contributions: ContributionEntry[];
  stale: boolean;
  source: "live" | "cache" | "snapshot";
}
const inflight = new Map<string, Promise<ContributionResult | null>>();

function readCache(username: string): CachedContributions | null {
  try {
    const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${username}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedContributions;
    if (!Number.isFinite(parsed?.updatedAt) || parsed.updatedAt <= 0) return null;
    const contributions = normalizeContributions(parsed.contributions);
    if (!contributions.length) return null;
    return { updatedAt: parsed.updatedAt, contributions, ...(parsed.source === "snapshot" ? { source: "snapshot" } : {}) };
  } catch {
    return null;
  }
}

function writeCache(username: string, payload: CachedContributions) {
  try {
    localStorage.setItem(`${CACHE_KEY_PREFIX}${username}`, JSON.stringify(payload));
  } catch {
    // Storage may be disabled or full; the response is still usable.
  }
}

async function fetchJson(url: string, timeout: number): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

/** Shared by both graphs. Fresh cache, then live API, then the newest verified fallback. */
export function fetchGitHubContributions(username: string): Promise<ContributionResult | null> {
  const cached = readCache(username);
  if (cached && cached.source !== "snapshot" && Date.now() - cached.updatedAt < CACHE_TTL_MS) {
    return Promise.resolve({ ...cached, source: "cache", stale: false });
  }

  const existing = inflight.get(username);
  if (existing) return existing;

  const request = async (): Promise<ContributionResult | null> => {
    try {
      const data = await fetchJson(`${CONTRIBUTIONS_API}${encodeURIComponent(username)}?y=last`, FETCH_TIMEOUT_MS) as { contributions?: unknown };
      const contributions = normalizeContributions(data?.contributions);
      if (!contributions.length) throw new Error("Invalid contributions payload");
      const payload = { updatedAt: Date.now(), contributions };
      writeCache(username, payload);
      return { ...payload, source: "live", stale: false };
    } catch {
      let snapshot = null;
      try {
        snapshot = parseContributionSnapshot(await fetchJson("/contributions.json", SNAPSHOT_TIMEOUT_MS), username);
      } catch {
        // The deployed snapshot may also be unavailable (for example when offline).
      }

      // Prefer the newer data, and keep its original timestamp, never the time of the failed request.
      if (snapshot && (!cached || snapshot.updatedAt > cached.updatedAt)) {
        const payload = { updatedAt: snapshot.updatedAt, contributions: snapshot.contributions, source: "snapshot" as const };
        writeCache(username, payload);
        return { ...payload, stale: true };
      }
      return cached ? { ...cached, source: cached.source ?? "cache", stale: true } : null;
    }
  };

  const req = request().finally(() => inflight.delete(username));
  inflight.set(username, req);
  return req;
}
