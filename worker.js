/**
 * RONA Studio - secure Groq proxy for Cloudflare Workers
 * Required Worker secret: GROQ_API_KEY
 * Required Worker variable: ALLOWED_ORIGIN (exact origin of your hosted RONA page)
 * Example: https://username.github.io
 */
const GROQ_BASE = "https://api.groq.com/openai/v1";

function corsHeaders(origin, allowedOrigin) {
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Rona-Access",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function json(data, status, cors) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cors }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = (env.ALLOWED_ORIGIN || "").trim();
    if (!allowedOrigin) {
      return json({ error: "ALLOWED_ORIGIN belum diatur di Cloudflare Worker." }, 500, {});
    }
    if (origin !== allowedOrigin) {
      return json({ error: "Origin tidak diizinkan. Cocokkan ALLOWED_ORIGIN dengan domain aplikasi RONA." }, 403, {});
    }
    const cors = corsHeaders(origin, allowedOrigin);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    if (!env.GROQ_API_KEY) {
      return json({ error: "Secret GROQ_API_KEY belum dipasang di Worker." }, 500, cors);
    }
    // Optional shared passphrase. When configured, the client must send it in X-Rona-Access.
    if (env.RONA_ACCESS_CODE && request.headers.get("X-Rona-Access") !== env.RONA_ACCESS_CODE) {
      return json({ error: "Kode akses salah atau belum diisi." }, 401, cors);
    }
    const url = new URL(request.url);
    if (url.pathname === "/models" && request.method === "GET") {
      try {
        const upstream = await fetch(`${GROQ_BASE}/models`, {
          headers: { Authorization: `Bearer ${env.GROQ_API_KEY}` }
        });
        const body = await upstream.text();
        return new Response(body, {
          status: upstream.status,
          headers: { "Content-Type": "application/json; charset=utf-8", ...cors }
        });
      } catch (error) {
        return json({ error: `Tidak dapat menghubungi Groq: ${error.message}` }, 502, cors);
      }
    }
    if (url.pathname === "/chat/completions" && request.method === "POST") {
      const contentLength = Number(request.headers.get("Content-Length") || 0);
      if (contentLength > 100000) return json({ error: "Permintaan terlalu besar (maksimum 100 KB)." }, 413, cors);
      let payload;
      try { payload = await request.json(); }
      catch { return json({ error: "Body harus berupa JSON yang valid." }, 400, cors); }
      if (!payload || typeof payload.model !== "string" || !Array.isArray(payload.messages)) {
        return json({ error: "Body membutuhkan model dan messages." }, 400, cors);
      }
      try {
        const upstream = await fetch(`${GROQ_BASE}/chat/completions`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.GROQ_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });
        const body = await upstream.text();
        return new Response(body, {
          status: upstream.status,
          headers: { "Content-Type": "application/json; charset=utf-8", ...cors }
        });
      } catch (error) {
        return json({ error: `Tidak dapat menghubungi Groq: ${error.message}` }, 502, cors);
      }
    }
    return json({ error: "Rute tidak ditemukan. Gunakan GET /models atau POST /chat/completions." }, 404, cors);
  }
};
