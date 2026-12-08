# Dragon Up — platform migration preview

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
