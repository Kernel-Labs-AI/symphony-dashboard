import { useEffect, useState } from "react";

export type DashboardConfig = {
  project_name: string;
  linear_url: string | null;
  upstream: string;
};

const DEFAULT: DashboardConfig = {
  project_name: "symphony",
  linear_url: null,
  upstream: "",
};

let cached: DashboardConfig | null = null;
let inflight: Promise<DashboardConfig> | null = null;

async function load(): Promise<DashboardConfig> {
  if (cached) return cached;
  if (!inflight) {
    inflight = fetch("/config.json", { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : DEFAULT))
      .then((c) => {
        cached = { ...DEFAULT, ...c };
        return cached;
      })
      .catch(() => DEFAULT);
  }
  return inflight;
}

export function useConfig(): DashboardConfig {
  const [config, setConfig] = useState<DashboardConfig>(cached ?? DEFAULT);
  useEffect(() => {
    let alive = true;
    load().then((c) => {
      if (alive) setConfig(c);
    });
    return () => {
      alive = false;
    };
  }, []);
  return config;
}
