import { memo } from "react";
import { Link, useParams } from "react-router-dom";
import { CodexTranscript } from "./CodexTranscript";
import Layout from "./Layout";
import { fetchIssue } from "./api";
import type { IssuePayload, RecentEvent } from "./types";
import { fmtNum, fmtRelative } from "./util";
import { usePolling } from "./usePolling";

export default function IssueDetail() {
  const { identifier = "" } = useParams();
  const { data, error, loading } = usePolling(
    () => fetchIssue(identifier),
    2500,
    [identifier],
  );

  return (
    <Layout>
      <div className="mb-4">
        <Link to="/" className="text-sm text-zinc-400 hover:text-zinc-100">← Live dashboard</Link>
      </div>
      {loading && !data && <Panel>Loading issue...</Panel>}
      {error && <Panel>Issue API error: {error.message}</Panel>}
      {data && (
        <div className="space-y-5">
          <IssueHeader data={data} />
          <TraceSection events={data.recent_events} />
        </div>
      )}
    </Layout>
  );
}

const IssueHeader = memo(function IssueHeader({ data }: { data: IssuePayload }) {
  return (
    <section className="border border-zinc-800 bg-zinc-900/55 rounded-lg p-5">
      <div className="flex items-start gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{data.issue_identifier}</h1>
          <div className="mt-1 text-sm text-zinc-500">{data.status}</div>
        </div>
        <div className="ml-auto text-right text-sm text-zinc-500">
          <div>restarts {data.attempts.restart_count}</div>
          <div>retry {data.attempts.current_retry_attempt}</div>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
        <Fact label="Workspace" value={data.workspace.path ?? "—"} />
        <Fact label="Session" value={data.running?.session_id ?? "—"} />
        <Fact label="Last event" value={fmtRelative(data.running?.last_event_at)} />
      </div>
      {data.running && (
        <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
          <Metric label="Turn" value={`${data.running.turn_count}/${data.running.max_turns}`} />
          <Metric label="Tokens" value={fmtNum(data.running.tokens.total_tokens)} />
          <Metric label="Input" value={fmtNum(data.running.tokens.input_tokens)} />
          <Metric label="Output" value={fmtNum(data.running.tokens.output_tokens)} />
        </div>
      )}
    </section>
  );
});

const TraceSection = memo(function TraceSection({ events }: { events: RecentEvent[] }) {
  return (
    <section>
      <h2 className="text-lg font-semibold mb-3">Trace</h2>
      <CodexTranscript events={events} />
    </section>
  );
});

const Fact = memo(function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded bg-zinc-950/70 border border-zinc-800 px-3 py-2">
      <div className="text-xs text-zinc-500">{label}</div>
      <div className="mt-1 text-sm text-zinc-200 truncate" title={value}>{value}</div>
    </div>
  );
});

const Metric = memo(function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded bg-zinc-950/70 border border-zinc-800 px-3 py-2">
      <div className="text-xs text-zinc-500">{label}</div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  );
});

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="border border-zinc-800 bg-zinc-900/50 rounded-lg p-6 text-zinc-400">{children}</div>;
}
