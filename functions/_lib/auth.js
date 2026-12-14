import { betterAuth } from "better-auth";

const SITE_URL = "https://playboxgames.pages.dev";

export function createAuth(env) {
  const googleReady = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  return betterAuth({
    database: env.DB,
    baseURL: env.BETTER_AUTH_URL || SITE_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [SITE_URL],
    emailAndPassword: { enabled: false },
    socialProviders: googleReady
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
            scope: ["openid", "email", "profile"],
          },
        }
      : {},
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    advanced: {
      useSecureCookies: true,
      defaultCookieAttributes: {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
      },
    },
  });
}
