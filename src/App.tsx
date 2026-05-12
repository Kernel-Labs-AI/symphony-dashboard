import { Link } from "react-router-dom";
import { CodexTranscript } from "./CodexTranscript";
import Layout from "./Layout";
import { fetchState, postRefresh } from "./api";
import type { RetryEntry, RunningEntry } from "./types";
import { fmtNum, fmtRelative, fmtTime } from "./util";
import { usePolling } from "./usePolling";
import { useState } from "react";

export default function App() {
  const { data, error, loading } = usePolling(fetchState, 3500, [], {
    ignoreFields: ["generated_at"],
  });
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    setRefreshing(true);
    try {
      await postRefresh();
      await fetchState();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <Layout generatedAt={data?.generated_at} onRefresh={refresh} refreshing={refreshing}>
      {loading && <Empty label="Loading Symphony state..." />}
      {error && <Empty label={`State API error: ${error.message}`} />}
      {data && (
        <div className="space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Metric label="Running" value={data.counts.running} />
            <Metric label="Retrying" value={data.counts.retrying} />
            <Metric label="Max turns" value={data.agent.max_turns} />
            <Metric label="Ledger" value={data.usage_ledger.path ? "enabled" : "missing"} />
          </section>

          <section>
            <div className="flex items-end justify-between mb-3">
              <h1 className="text-xl font-semibold">Active issues</h1>
              <span className="text-xs text-zinc-500">polling every 3.5s</span>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {data.running.map((entry) => <IssueCard key={entry.issue_identifier} entry={entry} />)}
              {data.running.length === 0 && <Empty label="No running agents." />}
            </div>
          </section>

          {data.retrying.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Retry queue</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {data.retrying.map((entry) => <RetryCard key={entry.issue_identifier} entry={entry} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </Layout>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="border border-zinc-800 bg-zinc-900/55 rounded-lg p-4">
      <div className="text-xs uppercase text-zinc-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold">{typeof value === "number" ? fmtNum(value) : value}</div>
    </div>
  );
}

function IssueCard({ entry }: { entry: RunningEntry }) {
  return (
    <Link to={`/issue/${entry.issue_identifier}`} className="block border border-zinc-800 bg-zinc-900/55 rounded-lg p-4 hover:border-zinc-600 transition">
      <div className="flex items-start gap-3">
        <div>
          <div className="text-lg font-semibold">{entry.issue_identifier}</div>
          <div className="text-sm text-zinc-500">{entry.state}</div>
        </div>
        <div className="ml-auto text-right text-xs text-zinc-500">
          <div>{entry.turn_count}/{entry.max_turns} turns</div>
          <div>{fmtRelative(entry.last_event_at)}</div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
        <MiniStat label="Tokens" value={fmtNum(entry.tokens.total_tokens)} />
        <MiniStat label="Input" value={fmtNum(entry.tokens.input_tokens)} />
        <MiniStat label="Output" value={fmtNum(entry.tokens.output_tokens)} />
      </div>
      {entry.last_message && <p className="mt-4 text-sm text-zinc-300 line-clamp-2">{entry.last_message}</p>}
      <CodexTranscript events={entry.recent_events} compact />
    </Link>
  );
}

function RetryCard({ entry }: { entry: RetryEntry }) {
  return (
    <div className="border border-amber-500/20 bg-amber-950/20 rounded-lg p-4">
      <div className="font-semibold">{entry.issue_identifier}</div>
      <div className="text-sm text-zinc-400">Attempt {entry.attempt} due {fmtTime(entry.due_at)}</div>
      <pre className="mt-3 text-xs whitespace-pre-wrap text-amber-100/80">{JSON.stringify(entry.error, null, 2)}</pre>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded bg-zinc-950/70 border border-zinc-800 px-3 py-2">
      <div className="text-zinc-500 text-xs">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return <div className="border border-zinc-800 bg-zinc-900/50 rounded-lg p-6 text-zinc-400">{label}</div>;
}
