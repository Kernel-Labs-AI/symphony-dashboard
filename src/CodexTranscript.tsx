import { memo, useEffect, useLayoutEffect, useRef } from "react";
import type { RecentEvent } from "./types";
import { fmtTime } from "./util";

type StreamName = "assistant" | "system";

type TranscriptKind =
  | "assistant"
  | "reasoning"
  | "command"
  | "output"
  | "file"
  | "system";

type TranscriptBlock = {
  key: string;
  kind: TranscriptKind;
  at: string | null;
  text: string;
};

type SplitStreams = {
  assistant: TranscriptBlock[];
  system: TranscriptBlock[];
};

const ANSI_RE = /\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])/g;
const COALESCE_KINDS: TranscriptKind[] = ["assistant", "reasoning", "output"];

export function CodexTranscript({
  events,
  compact = false,
}: {
  events: RecentEvent[];
  compact?: boolean;
}) {
  const streams = buildSplitStreams(events, compact ? 18 : 200);
  const isEmpty = streams.assistant.length === 0 && streams.system.length === 0;

  if (isEmpty) {
    return (
      <div className={compact ? "mt-4 text-xs text-zinc-500" : "text-sm text-zinc-500"}>
        No Codex transcript yet.
      </div>
    );
  }

  return (
    <div
      className={
        compact
          ? "mt-4 grid grid-cols-1 md:grid-cols-2 gap-2"
          : "grid grid-cols-1 lg:grid-cols-2 gap-3"
      }
    >
      <StreamPane
        title="Assistant"
        blocks={streams.assistant}
        emptyHint="Waiting for assistant…"
        compact={compact}
      />
      <StreamPane
        title="System output"
        blocks={streams.system}
        emptyHint="$ # waiting for commands…"
        compact={compact}
      />
    </div>
  );
}

const StreamPane = memo(function StreamPane({
  title,
  blocks,
  emptyHint,
  compact,
}: {
  title: string;
  blocks: TranscriptBlock[];
  emptyHint: string;
  compact: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef(true);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const slack = 24;
    stickyRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < slack;
  };

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || !stickyRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [blocks]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, []);

  return (
    <section className="rounded-lg border border-zinc-800 bg-zinc-950/80 flex flex-col min-w-0">
      <header className="flex items-center justify-between px-3 py-1.5 border-b border-zinc-800 text-xs uppercase tracking-wide text-zinc-500">
        <span>{title}</span>
        <span className="font-mono text-zinc-600">{blocks.length}</span>
      </header>
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className={
          compact
            ? "px-3 py-2 overflow-y-auto max-h-48 font-mono text-[11px] leading-relaxed space-y-1"
            : "px-3 py-3 overflow-y-auto max-h-[26rem] font-mono text-xs leading-relaxed space-y-1.5"
        }
      >
        {blocks.length === 0 ? (
          <div className="text-zinc-600">{emptyHint}</div>
        ) : (
          blocks.map((block) => <TranscriptRow key={block.key} block={block} compact={compact} />)
        )}
      </div>
    </section>
  );
});

const TranscriptRow = memo(function TranscriptRow({
  block,
  compact,
}: {
  block: TranscriptBlock;
  compact: boolean;
}) {
  const color =
    block.kind === "command"
      ? "text-amber-300"
      : block.kind === "assistant"
        ? "text-emerald-300"
        : block.kind === "reasoning"
          ? "text-zinc-500"
          : block.kind === "file"
            ? "text-pink-300"
            : block.kind === "system"
              ? "text-zinc-500"
              : "text-zinc-300";

  return (
    <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3">
      <div className="select-none text-right text-zinc-600">
        {compact ? labelFor(block.kind) : block.at ? fmtTime(block.at) : labelFor(block.kind)}
      </div>
      <pre className={`min-w-0 whitespace-pre-wrap break-words ${color}`}>
        {block.kind === "command" ? `$ ${block.text}` : block.text}
      </pre>
    </div>
  );
});

function labelFor(kind: TranscriptKind): string {
  switch (kind) {
    case "command":
      return "$";
    case "assistant":
      return "codex";
    case "reasoning":
      return "think";
    case "file":
      return "file";
    case "system":
      return "sys";
    case "output":
    default:
      return "out";
  }
}

function buildSplitStreams(events: RecentEvent[], maxBlocks: number): SplitStreams {
  const chronological = orderChronologically(events);

  const streams: SplitStreams = { assistant: [], system: [] };

  for (const event of chronological) {
    const kind = transcriptKind(event);
    if (!kind) continue;

    const text = eventText(event);
    if (!text) continue;

    const stream: StreamName = streamFor(kind);
    appendBlock(streams[stream], { kind, at: event.at, text }, kind);
  }

  return {
    assistant: streams.assistant.slice(-maxBlocks),
    system: streams.system.slice(-maxBlocks),
  };
}

function appendBlock(
  list: TranscriptBlock[],
  next: { kind: TranscriptKind; at: string | null; text: string },
  kind: TranscriptKind,
) {
  const last = list[list.length - 1];
  if (last && last.kind === kind && COALESCE_KINDS.includes(kind)) {
    last.text = mergeText(last.text, next.text);
    last.key = stableKey(last);
    return;
  }
  const block: TranscriptBlock = {
    key: "",
    kind: next.kind,
    at: next.at,
    text: next.text,
  };
  block.key = stableKey(block);
  list.push(block);
}

function stableKey(block: TranscriptBlock): string {
  // Content-derived key so React doesn't remount rows when new events stream in.
  const head = block.text.slice(0, 24);
  return `${block.at ?? "0"}|${block.kind}|${head.length}|${head}`;
}

function mergeText(existing: string, next: string): string {
  if (!existing) return next;
  if (!next) return existing;
  if (existing.endsWith("\n")) return existing + next;
  if (/^[\n\s.,;:)\]]/.test(next)) return existing + next;
  return existing + " " + next;
}

function orderChronologically(events: RecentEvent[]): RecentEvent[] {
  if (events.length < 2) return events.slice();
  const first = Date.parse(events[0]?.at ?? "");
  const last = Date.parse(events[events.length - 1]?.at ?? "");
  if (!Number.isNaN(first) && !Number.isNaN(last) && first > last) {
    return events.slice().reverse();
  }
  return events.slice();
}

function streamFor(kind: TranscriptKind): StreamName {
  if (kind === "assistant" || kind === "reasoning") return "assistant";
  return "system";
}

function transcriptKind(event: RecentEvent): TranscriptKind | null {
  const method = event.codex_method ?? "";

  if (event.kind === "agent") return "assistant";
  if (event.kind === "reasoning") return "reasoning";
  if (event.kind === "command" || method.includes("exec_command_begin")) return "command";
  if (event.kind === "output" || method.includes("exec_command_output_delta")) return "output";
  if (event.kind === "file") return "file";
  if (event.kind === "turn" && method.includes("completed")) return "system";
  if (event.kind === "other" && method.includes("mcp_tool_call")) return "system";

  return null;
}

function eventText(event: RecentEvent): string | null {
  const raw = event.detail ?? event.message ?? "";
  const cleaned = stripProtocolLabel(stripAnsi(raw)).trim();

  if (!cleaned || cleaned === "command output streaming") return null;
  if (cleaned === "reasoning section break") return null;

  return cleaned;
}

function stripProtocolLabel(value: string): string {
  return value
    .replace(/^agent message(?: content)? streaming:\s*/i, "")
    .replace(/^reasoning(?: content| summary)?(?: text)? streaming:\s*/i, "")
    .replace(/^command output streaming:\s*/i, "")
    .replace(/^file change output streaming:\s*/i, "")
    .replace(/^command approval requested\s*/i, "")
    .replace(/^item (?:started|completed):\s*/i, "");
}

function stripAnsi(value: string): string {
  return value.replace(ANSI_RE, "");
}
