export type RecentEvent = {
  at: string;
  event: string | null;
  codex_method: string | null;
  kind: string;
  message: string | null;
  detail: string | null;
};

export type Tokens = {
  input_tokens: number | null;
  output_tokens: number | null;
  total_tokens: number | null;
};

export type RunningEntry = {
  issue_id: string;
  issue_identifier: string;
  state: string;
  worker_host: string | null;
  workspace_path: string | null;
  session_id: string | null;
  turn_count: number;
  max_turns: number;
  last_event: string | null;
  last_message: string | null;
  started_at: string | null;
  last_event_at: string | null;
  recent_events: RecentEvent[];
  tokens: Tokens;
};

export type RetryEntry = {
  issue_id: string;
  issue_identifier: string;
  attempt: number;
  due_at: string | null;
  error: unknown;
  worker_host: string | null;
  workspace_path: string | null;
};

export type StatePayload = {
  generated_at: string;
  counts: { running: number; retrying: number };
  running: RunningEntry[];
  retrying: RetryEntry[];
  agent: { max_turns: number };
  codex_totals: Record<string, unknown>;
  usage_ledger: { path: string };
  error?: { code: string; message: string };
};

export type IssuePayload = {
  issue_identifier: string;
  issue_id: string | null;
  status: "running" | "retrying" | string;
  workspace: { path: string | null; host: string | null };
  attempts: { restart_count: number; current_retry_attempt: number };
  running: RunningEntry | null;
  retry: RetryEntry | null;
  recent_events: RecentEvent[];
  last_error: unknown;
};

export type UsageTotals = {
  input_tokens?: number;
  output_tokens?: number;
  total_tokens?: number;
  seconds_running?: number;
};

export type UsageByIssue = {
  issue_identifier: string;
  issue_id: string | null;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  seconds_running: number;
  duration_seconds: number;
  event_count: number;
  session_count: number;
  started_at: string | null;
  last_activity_at: string | null;
};

export type UsagePayload = {
  generated_at: string;
  ledger_path: string;
  totals: UsageTotals;
  by_issue: UsageByIssue[];
  recent_events: unknown[];
};
