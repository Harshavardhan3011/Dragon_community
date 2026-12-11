import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["postgres", "web-push", "bcryptjs"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "yt3.ggpht.com" },
      { protocol: "https", hostname: "yt3.googleusercontent.com" },
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "cdn.discordapp.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: "12mb" },
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: false },
      { source: "/live.html", destination: "/live", permanent: false },
      { source: "/media.html", destination: "/videos", permanent: false },
      { source: "/games.html", destination: "/games", permanent: false },
      { source: "/guilds.html", destination: "/guild", permanent: false },
      { source: "/apply.html", destination: "/guild/apply", permanent: false },
      { source: "/members.html", destination: "/dashboard/guild", permanent: false },
      { source: "/community.html", destination: "/community", permanent: false },
      { source: "/rankings.html", destination: "/leaderboard", permanent: false },
      { source: "/drops.html", destination: "/giveaways", permanent: false },
      { source: "/login.html", destination: "/login", permanent: false },
      { source: "/hub.html", destination: "/dashboard", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }, { key: "Service-Worker-Allowed", value: "/" }] },
    ];
  },
};

export default nextConfig;
