import { Link } from "react-router-dom";
import Layout from "./Layout";
import { fetchUsage } from "./api";
import type { UsageByIssue } from "./types";
import { fmtDuration, fmtNum, fmtRelative, fmtTime } from "./util";
import { usePolling } from "./usePolling";

type UsageEvent = {
  timestamp?: string;
  issue_identifier?: string;
  total_tokens?: number;
  input_tokens?: number;
  output_tokens?: number;
  seconds_running?: number;
  event?: string;
};

export default function Usage() {
  const { data, error, loading } = usePolling(fetchUsage, 10000, [], {
    ignoreFields: ["generated_at"],
  });
  const totals = data?.totals ?? {};
  const byIssue = (data?.by_issue ?? []) as UsageByIssue[];
  const events = (data?.recent_events ?? []) as UsageEvent[];

  return (
    <Layout generatedAt={data?.generated_at}>
      {loading && <Panel>Loading usage...</Panel>}
      {error && <Panel>Usage API error: {error.message}</Panel>}
      {data && (
        <div className="space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Metric label="Total tokens" value={fmtNum(totals.total_tokens ?? null)} />
            <Metric label="Input tokens" value={fmtNum(totals.input_tokens ?? null)} />
            <Metric label="Output tokens" value={fmtNum(totals.output_tokens ?? null)} />
            <Metric label="Tasks tracked" value={String(byIssue.length)} />
          </section>

          <section>
            <div className="flex items-end justify-between mb-3">
              <h1 className="text-xl font-semibold">Usage by task</h1>
              <span className="text-xs text-zinc-500">duration = first to last ledger event</span>
            </div>
            <div className="border border-zinc-800 bg-zinc-950 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-zinc-900 text-zinc-500">
                  <tr>
                    <Th>Issue</Th>
                    <Th align="right">Total tokens</Th>
                    <Th align="right">Input</Th>
                    <Th align="right">Output</Th>
                    <Th align="right">Duration</Th>
                    <Th align="right">Sessions</Th>
                    <Th align="right">Events</Th>
                    <Th align="right">Last activity</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {byIssue.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-3 py-6 text-center text-zinc-500">
                        No usage recorded yet.
                      </td>
                    </tr>
                  )}
                  {byIssue.map((task) => (
                    <tr key={task.issue_identifier} className="text-zinc-300 hover:bg-zinc-900/40">
                      <Td>
                        <Link
                          to={`/issue/${task.issue_identifier}`}
                          className="font-medium text-zinc-100 hover:text-white underline-offset-2 hover:underline"
                        >
                          {task.issue_identifier}
                        </Link>
                      </Td>
                      <Td align="right">{fmtNum(task.total_tokens)}</Td>
                      <Td align="right">{fmtNum(task.input_tokens)}</Td>
                      <Td align="right">{fmtNum(task.output_tokens)}</Td>
                      <Td align="right">{fmtDuration(task.duration_seconds)}</Td>
                      <Td align="right">{fmtNum(task.session_count)}</Td>
                      <Td align="right">{fmtNum(task.event_count)}</Td>
                      <Td align="right" className="text-zinc-500">{fmtRelative(task.last_activity_at)}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-zinc-800 bg-zinc-900/55 rounded-lg p-4">
            <div className="text-xs uppercase text-zinc-500">Ledger</div>
            <div className="mt-2 text-sm text-zinc-300 break-all">{data.ledger_path}</div>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-3">Recent ledger events</h2>
            <div className="border border-zinc-800 bg-zinc-950 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-zinc-900 text-zinc-500">
                  <tr>
                    <Th>Time</Th>
                    <Th>Issue</Th>
                    <Th>Event</Th>
                    <Th align="right">Total</Th>
                    <Th align="right">Input</Th>
                    <Th align="right">Output</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {events.slice().reverse().map((event, idx) => (
                    <tr key={`${event.timestamp}-${idx}`} className="text-zinc-300">
                      <Td>{fmtTime(event.timestamp)}</Td>
                      <Td>{event.issue_identifier ?? "—"}</Td>
                      <Td>{event.event ?? "—"}</Td>
                      <Td align="right">{fmtNum(event.total_tokens)}</Td>
                      <Td align="right">{fmtNum(event.input_tokens)}</Td>
                      <Td align="right">{fmtNum(event.output_tokens)}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </Layout>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-zinc-800 bg-zinc-900/55 rounded-lg p-4">
      <div className="text-xs uppercase text-zinc-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
    </div>
  );
}

function Th({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return <th className={`px-3 py-2 font-medium ${align === "right" ? "text-right" : "text-left"}`}>{children}</th>;
}

function Td({
  children,
  align = "left",
  className = "",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <td className={`px-3 py-2 ${align === "right" ? "text-right tabular-nums" : "text-left"} ${className}`}>
      {children}
    </td>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="border border-zinc-800 bg-zinc-900/50 rounded-lg p-6 text-zinc-400">{children}</div>;
}
