// BoosterChart — public Worker (booster-pack-value-rankings).
// Serves the rankings page and a computed /api/packs.json payload.
// Data comes from Michael's Pokémon price tracker API (TCGplayer market
// prices via tcgcsv). A cron refresh rebuilds the payload in chunks into
// KV whenever the tracker finalizes a new price date, staying well inside
// free-tier subrequest/CPU limits. Visitors always get the last complete
// payload while a rebuild is in flight.
import { PAGE } from "./page.js";
import { BANNER_B64 } from "./banner.js";
import { packsForSet, SUBSETS, METHODOLOGY } from "./logic.js";

const TRACKER = "https://pokemon-price-tracker.puzzled-diver.workers.dev";
const UA = "booster-pack-value-rankings (personal site, daily refresh)";
const CHUNK = 16; // set blobs per refresh tick

// A Worker cannot fetch another same-account Worker over workers.dev
// (Cloudflare error 1042), so tracker calls go through a service binding
// when present and fall back to plain fetch elsewhere (local tests).
async function trackerJson(env, path) {
  const url = TRACKER + path;
  const res = env.TRACKER
    ? await env.TRACKER.fetch(url, { headers: { "user-agent": UA } })
    : await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`tracker ${path} -> ${res.status}`);
  return res.json();
}

// One refresh step. Safe to call from cron and from a visitor warm-up:
// a lock in KV keeps concurrent steps from double-processing chunks.
export async function refreshStep(env) {
  try {
    return await refreshStepInner(env);
  } catch (e) {
    await env.CACHE.put(
      "lasterror",
      JSON.stringify({ at: new Date().toISOString(), message: String((e && e.message) || e) })
    ).catch(() => {});
    throw e;
  }
}

async function refreshStepInner(env) {
  const status = await trackerJson(env, "/api/status");
  const target = status.finalized;
  if (!target) return { skipped: "no finalized date" };

  const [payloadRaw, stateRaw] = await Promise.all([
    env.CACHE.get("payload"),
    env.CACHE.get("state"),
  ]);
  const payload = payloadRaw ? JSON.parse(payloadRaw) : null;
  let state = stateRaw ? JSON.parse(stateRaw) : null;

  if (payload && payload.priceDate >= target && !state) {
    return { skipped: "up to date", priceDate: payload.priceDate };
  }
  const now = Date.now();
  if (state && state.lockUntil && state.lockUntil > now) {
    return { skipped: "locked" };
  }
  if (!state || state.target !== target) {
    const sets = await trackerJson(env, "/api/sets");
    // Only sets with sealed products can contain a booster pack.
    const queue = sets.filter((s) => s.ns >= 1).map((s) => s.id);
    state = { target, queue, packs: [], startedAt: new Date().toISOString() };
  }
  state.lockUntil = now + 90_000;
  await env.CACHE.put("state", JSON.stringify(state));

  const chunk = state.queue.slice(0, CHUNK);
  const rest = state.queue.slice(CHUNK);
  const failed = [];
  const results = await Promise.all(
    chunk.map(async (setId) => {
      try {
        const blob = await trackerJson(env, `/api/set/${setId}`);
        const subs = await Promise.all(
          (SUBSETS[setId] || []).map(async (s) => ({
            tier: s.tier,
            blob: await trackerJson(env, `/api/set/${s.id}`),
          }))
        );
        return packsForSet(blob, subs);
      } catch (e) {
        failed.push(setId);
        return [];
      }
    })
  );
  state.packs.push(...results.flat());
  state.queue = [...failed, ...rest];
  state.lockUntil = 0;

  if (state.queue.length === 0) {
    if (state.packs.length < 50) {
      // Something is badly wrong upstream; keep serving the old payload.
      await env.CACHE.delete("state");
      return { error: "too few packs", packs: state.packs.length };
    }
    state.packs.sort((a, b) => (b.roi ?? -1) - (a.roi ?? -1));
    const next = {
      priceDate: target,
      generatedAt: new Date().toISOString(),
      packs: state.packs,
      methodology: METHODOLOGY,
    };
    await env.CACHE.put("payload", JSON.stringify(next));
    await env.CACHE.delete("state");
    return { done: true, priceDate: target, packs: next.packs.length };
  }
  await env.CACHE.put("state", JSON.stringify(state));
  return { building: true, remaining: state.queue.length, packs: state.packs.length };
}

const json = (obj, status = 200, cache = "public, max-age=300, stale-while-revalidate=3600") =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache },
  });

// Banner image, decoded once per isolate from the embedded base64.
let bannerBytes = null;
function banner() {
  if (!bannerBytes) {
    const bin = atob(BANNER_B64);
    bannerBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bannerBytes[i] = bin.charCodeAt(i);
  }
  return bannerBytes;
}
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(PAGE, {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=300, stale-while-revalidate=3600",
        },
      });
    }
    if (url.pathname === "/assets/boosterchart-banner-v1.webp") {
      return new Response(banner(), {
        headers: {
          "content-type": "image/webp",
          "cache-control": "public, max-age=31536000, immutable",
        },
      });
    }
    if (url.pathname === "/api/packs.json") {
      const raw = await env.CACHE.get("payload");
      if (!raw) {
        // First run: warm the cache in the background, tell the page to retry.
        ctx.waitUntil(refreshStep(env).catch(() => {}));
        return json({ error: "warming up" }, 503, "no-store");
      }
      return new Response(raw, {
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "public, max-age=300, stale-while-revalidate=3600",
        },
      });
    }
    if (url.pathname === "/api/status") {
      const [raw, stateRaw, errRaw] = await Promise.all([
        env.CACHE.get("payload"),
        env.CACHE.get("state"),
        env.CACHE.get("lasterror"),
      ]);
      const payload = raw ? JSON.parse(raw) : null;
      const state = stateRaw ? JSON.parse(stateRaw) : null;
      if (!payload) ctx.waitUntil(refreshStep(env).catch(() => {}));
      return json(
        {
          priceDate: payload?.priceDate ?? null,
          packs: payload?.packs?.length ?? 0,
          generatedAt: payload?.generatedAt ?? null,
          building: state
            ? { target: state.target, remainingSets: state.queue.length, packsSoFar: state.packs.length }
            : null,
          lastError: errRaw ? JSON.parse(errRaw) : null,
        },
        200,
        "no-store"
      );
    }
    return new Response("Not found", { status: 404 });
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(refreshStep(env).catch((e) => console.error("refresh failed", e)));
  },
};
