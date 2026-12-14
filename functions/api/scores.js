import { createAuth } from "../_lib/auth.js";

const MAX_SCORE = {
  chess: 30, checkers: 3, connect4: 10000, ttt: 10000, solitaire: 10000,
  battleship: 101, word: 10000, sudoku: 10000, memory: 10000,
  wordsearch: 10000, crossword: 10000,
};
const json = (body, status = 200) => Response.json(body, {
  status,
  headers: { "Cache-Control": "no-store" },
});

async function currentUser(request, env) {
  const auth = createAuth(env);
  const result = await auth.api.getSession({ headers: request.headers });
  return result?.user ? { auth, user: result.user } : null;
}

export async function onRequest({ request, env }) {
  if (!env.DB || !env.BETTER_AUTH_SECRET) return json({ error: "Server not configured." }, 503);
  const current = await currentUser(request, env);
  if (!current) return json({ error: "Sign in required." }, 401);

  if (request.method === "GET") {
    const result = await env.DB.prepare(
      "SELECT game_id, score, updated_at FROM game_scores WHERE user_id = ?"
    ).bind(current.user.id).all();
    return json({ scores: result.results || [] });
  }

  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, POST" } });
  }

  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
  const game = typeof body?.game === "string" ? body.game : "";
  const score = body?.score;
  if (!Object.hasOwn(MAX_SCORE, game) || !Number.isSafeInteger(score) || score < 0 || score > MAX_SCORE[game]) {
    return json({ error: "Invalid game or score." }, 400);
  }

  const now = Date.now();
  await env.DB.prepare(
    `INSERT INTO game_scores (user_id, game_id, score, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, game_id) DO UPDATE SET
       score = MAX(game_scores.score, excluded.score),
       updated_at = CASE WHEN excluded.score > game_scores.score THEN excluded.updated_at ELSE game_scores.updated_at END`
  ).bind(current.user.id, game, score, now).run();

  const best = await env.DB.prepare(
    "SELECT game_id, score, updated_at FROM game_scores WHERE user_id = ? AND game_id = ?"
  ).bind(current.user.id, game).first();
  return json({ score: best.score, game: best.game_id, updatedAt: best.updated_at });
}
