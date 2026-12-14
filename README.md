# Playbox

An ad-free collection of classic browser games.

## Run locally

```sh
npm install
npm run build
npx wrangler pages dev dist
```

The site is plain HTML and JavaScript. Cloudflare Pages Functions provide the API.

## Structure

- `index.html`: home page and game view
- `js/`: browser game code and shared shell
- `js/account.js`: Google sign-in UI, personal score sync, and public leaderboard UI
- `functions/`: Cloudflare Pages Functions API
- `functions/_lib/auth.js`: Better Auth configuration; Google OAuth only, no custom password or session cryptography
- `migrations/0001_auth_and_scores.sql`: Better Auth and per-game score schema
- `scripts/build.js`: copies static site assets into `dist/`

## Cloudflare setup

Pages project: `playboxgames`
Production URL: https://playboxgames.pages.dev
D1 binding: `DB` → database `playbox`

Required production variables:

- `BETTER_AUTH_URL`: `https://playboxgames.pages.dev`
- `BETTER_AUTH_SECRET`: secret value stored in Cloudflare
- `GOOGLE_CLIENT_ID`: Google OAuth web client ID
- `GOOGLE_CLIENT_SECRET`: Google OAuth client secret stored as a Cloudflare secret

Google's authorized redirect URI:

`https://playboxgames.pages.dev/api/auth/callback/google`

Google scopes requested by the app are limited to `openid`, `email`, and `profile`. Do not put OAuth secrets in this repository.

## Scores and privacy

Signed-in users can sync their best scores for supported games. Public leaderboard responses contain only display name, game, score, and timestamp. Email addresses are not selected or returned by the public leaderboard endpoint.

The leaderboard is community-submitted: client-side game scores are bounded and validated, but the current games do not provide server-verifiable replay proofs. It should not be treated as a cheat-proof competitive ranking.
