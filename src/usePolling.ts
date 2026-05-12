import { useEffect, useRef, useState } from "react";

type Options = {
  // Top-level keys that always change between polls (e.g. `generated_at`) and
  // should be ignored when deciding whether the payload is meaningfully different.
  ignoreFields?: string[];
};

export function usePolling<T>(
  fn: () => Promise<T>,
  intervalMs: number,
  deps: unknown[] = [],
  options: Options = {},
) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const lastSerializedRef = useRef<string | null>(null);
  const ignore = options.ignoreFields;

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    lastSerializedRef.current = null;

    const tick = async () => {
      try {
        const result = await fnRef.current();
        if (cancelled) return;

        const serialized = serializeForCompare(result, ignore);
        if (serialized !== lastSerializedRef.current) {
          lastSerializedRef.current = serialized;
          setData(result);
        }
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e : new Error(String(e)));
      } finally {
        if (!cancelled) {
          setLoading(false);
          timer = setTimeout(tick, intervalMs);
        }
      }
    };

    tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, error, loading };
}

function serializeForCompare<T>(value: T, ignoreFields?: string[]): string {
  if (!ignoreFields || ignoreFields.length === 0) {
    return JSON.stringify(value);
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    const filtered: Record<string, unknown> = {};
    for (const key of Object.keys(obj)) {
      if (!ignoreFields.includes(key)) filtered[key] = obj[key];
    }
    return JSON.stringify(filtered);
  }
  return JSON.stringify(value);
}
