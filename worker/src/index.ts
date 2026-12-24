export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
}

type PackageStatus = "draft" | "approved" | "archived";

interface PackageRow {
  id: string;
  title: string;
  topic: string;
  status: PackageStatus;
  payload_json: string;
  revision: number;
  approved_at: string | null;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

const now = () => new Date().toISOString();
const makeId = () => crypto.randomUUID();

async function recordAudit(
  db: D1Database,
  packageId: string,
  eventType: string,
  actor: string,
  details: Record<string, unknown> = {},
) {
  await db.prepare(
    "INSERT INTO audit_events (id, package_id, event_type, actor, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?)",
  ).bind(makeId(), packageId, eventType, actor, JSON.stringify(details), now()).run();
}

async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  if (request.method === "GET" && path === "/api/health") {
    return json({ ok: true, service: "protech-automation-api", version: "0.1.0" });
  }

  if (request.method === "GET" && path === "/api/packages") {
    const result = await env.DB.prepare(
      "SELECT id, title, topic, status, revision, approved_at, approved_by, created_at, updated_at FROM content_packages ORDER BY updated_at DESC LIMIT 50",
    ).all();
    return json({ packages: result.results ?? [] });
  }

  if (request.method === "POST" && path === "/api/packages") {
    let body: { title?: unknown; topic?: unknown; payload?: unknown };
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400);
    }

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    if (!title || !topic || title.length > 180 || topic.length > 500) {
      return json({ error: "A title (max 180 chars) and topic (max 500 chars) are required." }, 400);
    }

    const id = makeId();
    const timestamp = now();
    const payload = body.payload && typeof body.payload === "object" ? body.payload : {};
    await env.DB.prepare(
      "INSERT INTO content_packages (id, title, topic, status, payload_json, revision, created_at, updated_at) VALUES (?, ?, ?, 'draft', ?, 1, ?, ?)",
    ).bind(id, title, topic, JSON.stringify(payload), timestamp, timestamp).run();
    await recordAudit(env.DB, id, "package.created", "dashboard", { revision: 1 });
    return json({ id, title, topic, status: "draft", revision: 1 }, 201);
  }

  const approveMatch = path.match(/^\/api\/packages\/([0-9a-f-]+)\/approve$/i);
  if (request.method === "POST" && approveMatch) {
    const id = approveMatch[1];
    const row = await env.DB.prepare(
      "SELECT id, status, revision FROM content_packages WHERE id = ?",
    ).bind(id).first<{ id: string; status: PackageStatus; revision: number }>();

    if (!row) return json({ error: "Content package not found." }, 404);
    if (row.status !== "draft") {
      return json({ error: "Only draft packages can be approved." }, 409);
    }

    const timestamp = now();
    await env.DB.prepare(
      "UPDATE content_packages SET status = 'approved', approved_at = ?, approved_by = 'owner', updated_at = ? WHERE id = ? AND status = 'draft'",
    ).bind(timestamp, timestamp, id).run();
    await recordAudit(env.DB, id, "package.approved", "owner", { revision: row.revision });
    return json({ id, status: "approved", approvedAt: timestamp });
  }

  return json({ error: "API route not found." }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await handleApi(request, env);
      } catch (error) {
        console.error("API request failed", error);
        return json({ error: "Internal server error." }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
