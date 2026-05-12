import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import { join } from "node:path";

const app = new Hono();
const upstream = process.env.SYMPHONY_API_URL ?? "http://127.0.0.1:3046";
const dist = join(import.meta.dir, "dist");

const projectName = process.env.SYMPHONY_PROJECT_NAME ?? "symphony";
const linearUrl = process.env.SYMPHONY_LINEAR_URL ?? null;

app.get("/config.json", (c) =>
  c.json({
    project_name: projectName,
    linear_url: linearUrl,
    upstream,
  }),
);

app.all("/api/v1/*", async (c) => {
  const url = new URL(c.req.url);
  const target = new URL(`${url.pathname}${url.search}`, upstream);
  const headers = new Headers(c.req.raw.headers);
  headers.set("accept", c.req.header("accept") ?? "application/json");
  headers.set("accept-encoding", "identity");
  headers.delete("host");

  const response = await fetch(target, {
    method: c.req.method,
    headers,
    body: ["GET", "HEAD"].includes(c.req.method) ? undefined : await c.req.arrayBuffer(),
  });

  const responseHeaders = new Headers(response.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");

  return new Response(response.body, {
    status: response.status,
    headers: responseHeaders,
  });
});

app.use("/assets/*", serveStatic({ root: dist }));
app.get("*", async (c) => {
  const index = Bun.file(join(dist, "index.html"));
  if (!(await index.exists())) return c.text("Dashboard build not found", 500);
  return c.html(await index.text());
});

Bun.serve({
  port: Number(process.env.PORT ?? 3047),
  hostname: "0.0.0.0",
  fetch: app.fetch,
});
