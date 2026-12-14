import { createAuth } from "../../_lib/auth.js";

export async function onRequest({ request, env }) {
  if (!env.DB || !env.BETTER_AUTH_SECRET) {
    return Response.json({ error: "Authentication is not configured yet." }, { status: 503 });
  }
  return createAuth(env).handler(request);
}
