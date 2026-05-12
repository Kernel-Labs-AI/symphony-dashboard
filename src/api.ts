import type { IssuePayload, StatePayload, UsagePayload } from "./types";

const headers = { Accept: "application/json" };

export async function fetchState(): Promise<StatePayload> {
  const r = await fetch("/api/v1/state", { headers });
  if (!r.ok) throw new Error(`state ${r.status}`);
  return r.json();
}

export async function fetchIssue(identifier: string): Promise<IssuePayload> {
  const r = await fetch(`/api/v1/${encodeURIComponent(identifier)}`, { headers });
  if (!r.ok) throw new Error(`issue ${r.status}`);
  return r.json();
}

export async function fetchUsage(): Promise<UsagePayload> {
  const r = await fetch("/api/v1/usage", { headers });
  if (!r.ok) throw new Error(`usage ${r.status}`);
  return r.json();
}

export async function postRefresh(): Promise<unknown> {
  const r = await fetch("/api/v1/refresh", { method: "POST", headers });
  if (!r.ok) throw new Error(`refresh ${r.status}`);
  return r.json();
}

export function usePoll<T>(fn: () => Promise<T>, intervalMs: number) {
  // Lightweight pattern, not a real hook abstraction; see usePolling
  return { fn, intervalMs };
}
