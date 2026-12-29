// 정적 사이트 + 익명 통계 수집 엔드포인트(POST /api/e)
interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
}

const EVENTS = new Set(["view", "start", "answer", "finish", "share", "save", "again", "click"]);
// 통계를 받는 사이트. 다른 곳에서 보낸 건 버린다
const HOSTS = new Set(["oldkk.yogitok.com", "oldkk.hyeonwoop-dev.workers.dev", "gogoadl.github.io", "localhost", "127.0.0.1"]);

const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin ?? "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  Vary: "Origin",
});

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const origin = req.headers.get("Origin");
    // 끝까지 판독받은 사람 수. 한 번 방문해서 여러 번 풀어도 한 명으로 센다. 로컬 테스트는 뺀다
    if (url.pathname === "/api/count" && req.method === "GET") {
      const row = await env.DB.prepare("SELECT COUNT(DISTINCT sid) AS n FROM events WHERE event = 'finish' AND host NOT IN ('localhost', '127.0.0.1')").first<{ n: number }>();
      return Response.json({ tested: row?.n ?? 0 }, { headers: { ...cors(origin), "Cache-Control": "public, max-age=60" } });
    }
    if (url.pathname !== "/api/e") return env.ASSETS.fetch(req);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    if (req.method !== "POST") return new Response("POST only", { status: 405 });
    const host = origin ? new URL(origin).hostname : "";
    const body = await req.text();
    if (!HOSTS.has(host) || body.length > 2000) return new Response(null, { status: 204, headers: cors(origin) });
    try {
      const e = JSON.parse(body) as { sid?: unknown; event?: unknown; data?: unknown };
      if (typeof e.sid !== "string" || e.sid.length > 40 || typeof e.event !== "string" || !EVENTS.has(e.event)) throw 0;
      await env.DB.prepare("INSERT INTO events (ts, host, sid, event, data) VALUES (?, ?, ?, ?, ?)")
        .bind(Date.now(), host, e.sid, e.event, e.data === undefined ? null : JSON.stringify(e.data))
        .run();
    } catch {
      // 잘못된 요청은 조용히 버린다
    }
    return new Response(null, { status: 204, headers: cors(origin) });
  },
};
