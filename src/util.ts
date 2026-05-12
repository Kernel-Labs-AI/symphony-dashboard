export function fmtNum(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return new Intl.NumberFormat("en-US").format(n);
}

export function fmtRelative(iso: string | null | undefined): string {
  if (!iso) return "—";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const diff = Date.now() - t;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return `${day}d ago`;
}

export function fmtDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) return "—";
  if (seconds < 1) return "<1s";
  const s = Math.floor(seconds);
  const days = Math.floor(s / 86400);
  const hr = Math.floor((s % 86400) / 3600);
  const min = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days}d`);
  if (hr) parts.push(`${hr}h`);
  if (min && !days) parts.push(`${min}m`);
  if (sec && !hr && !days) parts.push(`${sec}s`);
  return parts.join(" ") || "0s";
}

export function fmtTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("en-US", { hour12: false });
}

export const KIND_COLORS: Record<string, string> = {
  agent: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  reasoning: "bg-violet-500/10 text-violet-300 border-violet-500/20",
  command: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  output: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  file: "bg-pink-500/10 text-pink-300 border-pink-500/20",
  tokens: "bg-zinc-500/10 text-zinc-300 border-zinc-500/20",
  rate: "bg-orange-500/10 text-orange-300 border-orange-500/20",
  turn: "bg-blue-500/10 text-blue-300 border-blue-500/20",
  session: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
  item: "bg-teal-500/10 text-teal-300 border-teal-500/20",
  other: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
};
