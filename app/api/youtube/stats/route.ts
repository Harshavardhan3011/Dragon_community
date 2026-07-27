import { NextResponse } from "next/server";
import { getChannelInfo } from "@/lib/youtube";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 300;

const DEFAULT_STATS = {
  subscribers: 10000,
  views: 1000000,
  videos: 500,
  community: 5000,
  lastSynced: new Date().toISOString(),
};

export async function GET() {
  try {
    // 1. Attempt live fetch from YouTube Data API v3 (uses process.env.YOUTUBE_API_KEY)
    const fresh = await getChannelInfo();

    if (fresh && fresh.subscribers !== undefined) {
      const payload = {
        subscribers: fresh.subscribers,
        views: fresh.views,
        videos: fresh.videosCount,
        community: DEFAULT_STATS.community,
        lastSynced: new Date().toISOString(),
      };

      // Safely persist to DB site settings if database is available
      try {
        await Promise.all([
          db.siteSetting.upsert({ where: { key: "site_subscribers_count" }, update: { value: String(fresh.subscribers) }, create: { key: "site_subscribers_count", value: String(fresh.subscribers) } }),
          db.siteSetting.upsert({ where: { key: "site_views_count" }, update: { value: String(fresh.views) }, create: { key: "site_views_count", value: String(fresh.views) } }),
          db.siteSetting.upsert({ where: { key: "site_videos_count" }, update: { value: String(fresh.videosCount) }, create: { key: "site_videos_count", value: String(fresh.videosCount) } }),
          db.siteSetting.upsert({ where: { key: "site_youtube_last_synced" }, update: { value: payload.lastSynced }, create: { key: "site_youtube_last_synced", value: payload.lastSynced } }),
        ]);
      } catch (e) {
        // Non-blocking if DB is not available in edge/read-only
      }

      return NextResponse.json({
        success: true,
        data: payload,
      });
    }
  } catch (apiErr) {
    console.warn("Live YouTube API fetch failed on /api/youtube/stats:", apiErr);
  }

  // 2. Fallback: Read stored stats from database site settings
  try {
    const settings = await db.siteSetting.findMany({
      where: {
        key: {
          in: [
            "site_subscribers_count",
            "site_views_count",
            "site_videos_count",
            "site_youtube_last_synced",
          ],
        },
      },
    });

    const getVal = (key: string): string | null => {
      const match = settings.find((s) => s.key === key);
      return match ? match.value : null;
    };

    const cachedSubscribers = getVal("site_subscribers_count");
    const cachedViews = getVal("site_views_count");
    const cachedVideos = getVal("site_videos_count");
    const cachedLastSynced = getVal("site_youtube_last_synced");

    if (cachedSubscribers && cachedViews && cachedVideos) {
      return NextResponse.json({
        success: true,
        data: {
          subscribers: parseInt(cachedSubscribers, 10),
          views: parseInt(cachedViews, 10),
          videos: parseInt(cachedVideos, 10),
          community: DEFAULT_STATS.community,
          lastSynced: cachedLastSynced || new Date().toISOString(),
        },
      });
    }
  } catch (dbErr) {
    console.warn("Database fallback read failed on /api/youtube/stats:", dbErr);
  }

  // 3. Ultimate Fallback
  return NextResponse.json({
    success: true,
    data: DEFAULT_STATS,
  });
}
