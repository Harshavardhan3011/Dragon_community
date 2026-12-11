import { SiteNav } from "@/components/site/nav";
import { SiteFooter } from "@/components/site/footer";
import { ScrollFX } from "@/components/site/scroll-fx";
import { getChannel, getLiveState } from "@/lib/youtube";
import { getSettings } from "@/lib/settings";
import { normalizeSocial, socialEntries } from "@/lib/social";
import { getSession, isStaff } from "@/lib/auth/session";
import { sql } from "@/lib/db";
import { kickJobs } from "@/lib/kick";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [ch, live, settings, session] = await Promise.all([
    getChannel().catch(() => null),
    getLiveState().catch(() => null),
    getSettings(["social", "features"]).catch(() => ({ social: {}, features: null }) as any),
    getSession().catch(() => null),
  ]);
  const unread = session
    ? await sql<{ n: number }[]>`select count(*)::int as n from notifications where user_id = ${session.user.id} and read_at is null`
        .then((r) => r[0]?.n ?? 0)
        .catch(() => 0)
    : 0;
  const social = normalizeSocial(settings.social);
  const socialLinks = socialEntries(social);
  kickJobs();

  if (settings.features?.maintenance && !isStaff(session?.user)) {
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <div className="eyebrow">Maintenance</div>
          <h1 className="h-display mt-3 text-5xl text-fire">Back soon</h1>
          <p className="mt-4 text-muted">The website is being upgraded. Catch the latest on YouTube meanwhile.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a className="btn btn-fire" href={social.youtube ?? "https://www.youtube.com/@dragonup"} target="_blank" rel="noopener noreferrer">Open YouTube</a>
            {session ? (
              <a className="btn btn-ghost" href="/dashboard">Dashboard</a>
            ) : (
              <a className="btn btn-ghost" href="/login">Staff sign in</a>
            )}
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      <ScrollFX />
      <SiteNav
        live={live?.status ?? "offline"}
        avatar={ch?.avatar ?? "/logos/DragonProfile.jpg"}
        user={session ? { name: session.user.display_name, avatar: session.user.avatar_url } : null}
        unread={unread}
        social={socialLinks}
      />
      <main id="main" className="jade-public">{children}</main>
      <div className="pb-[calc(3.5rem+env(safe-area-inset-bottom))] lg:pb-0"><SiteFooter social={socialLinks} channelTitle={ch?.title ?? "Dragon Up"} avatar={ch?.avatar ?? "/logos/DragonProfile.jpg"} /></div>
    </>
  );
}
