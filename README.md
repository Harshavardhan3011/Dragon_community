# Dragon Up — platform migration preview

## Credential safety

- Keep privileged API keys, OAuth secrets, refresh tokens and database URLs in
  server-side environment variables only. The Firebase web configuration and
  VAPID public key are public identifiers required by their browser SDKs;
  restrict the Firebase key to authorized websites and required Firebase APIs.
- The public `/api/health` endpoint returns only overall availability.
  `/api/health?details=1` and `/api/health?deep=1` require an authorized
  administrator session or the existing cron bearer credential.
- Legacy Git commits contained a YouTube API key and development auth defaults.
  Revoke or rotate the exposed YouTube key in Google Cloud and replace it in the
  deployment environment. If a legacy auth default was actually used, replace
  it with a unique random secret and follow the session/token rotation procedure
  for that deployment. Do not change an active encryption key without a
  migration/reconnection plan. A source-code fix does not revoke old credentials
  or remove them from existing Git clones and commit history.

## Jade frontend integration

The Next.js public pages now use the jade design palette, a cinematic homepage,
the procedural dragon and a game catalogue adapted from the supplied static
frontend. The decorative WebGL scene is isolated in a sandboxed frame and does
not read credentials or application data. Reduced-motion users see the static
visual fallback. The navigation language selector translates the primary
navigation and selected hero controls; server content and forms remain in their
existing language.

The old HTML page URLs redirect to their corresponding Next.js routes. Login,
registration, guild applications, XP, rankings, YouTube data, admin routes and
database migrations continue to use the original server-side implementations.
The static prototype's localStorage identity, mock counts and service worker
are intentionally not installed.

Next.js application based on the `yt` platform, with Dragon Up identity, YouTube channel @dragonup, and original public assets. This is a migration branch, not a production-ready release.

## Setup (isolated staging database only)

1. Copy `.env.example` to `.env` and provide Dragon Up credentials only. Use an isolated staging database. Never reuse reference-site credentials.
2. Install dependencies with `npm ci` and run `npm run typecheck` and `npm run build`.
3. Run `npm run db:migrate` on staging only. New tables use `dragon_up` schema; original Prisma tables and migrations remain unchanged.
4. Bootstrap the authorized owner using `npm run db:owner -- --email YOUR_EMAIL --username owner --name "Owner"`; configure 2FA, Firebase, OAuth, storage, bot and social links independently.
5. Run `npm run dev` and validate all routes, authentication, roles, guild, content and integrations.

## Before production

- Export and back up the existing Dragon Up database. Map Admin, TeamMember, ContactEnquiry, SiteSetting, NewsletterSubscriber, NewsArticle and GuildMember records to the new schema. Verify counts, access and references. The migration has not imported those records yet; do not switch production until verified.
- Configure Instagram, Discord, site URL, guild ID and payment information with actual Dragon Up values only. No reference-site account grants or payment defaults are included.
- Keep bots and background jobs disabled until credentials and permissions are validated. Bot runtime is not included in the reference repository.
- Old code remains available in the parent commit. Original assets and Prisma schema/migrations are retained for the data conversion.
