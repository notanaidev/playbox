const GAMES = new Set([
  "chess", "checkers", "connect4", "ttt", "solitaire", "battleship",
  "word", "sudoku", "memory", "wordsearch", "crossword"
]);

export async function onRequest({ request, env }) {
  if (request.method !== "GET") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "GET" } });
  }
  const game = new URL(request.url).searchParams.get("game") || "chess";
  if (!GAMES.has(game)) return Response.json({ error: "Unknown game." }, { status: 400 });

  const result = await env.DB.prepare(
    `SELECT u.name AS display_name, s.game_id, s.score, s.updated_at
       FROM game_scores s
       JOIN user u ON u.id = s.user_id
      WHERE s.game_id = ?
      ORDER BY s.score DESC, s.updated_at ASC
      LIMIT 50`
  ).bind(game).all();

  // Deliberately whitelist public fields: never serialize user/account/session records or emails.
  const entries = (result.results || []).map((row) => {
    const candidate = String(row.display_name || "Player").slice(0, 32);
    // Never publish an email-like string as a display name.
    const displayName = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(candidate) ? "Player" : candidate;
    return { displayName, game: row.game_id, score: row.score, updatedAt: row.updated_at };
  });
  return Response.json({ game, entries }, {
    headers: { "Cache-Control": "public, max-age=30, s-maxage=30" },
  });
}
