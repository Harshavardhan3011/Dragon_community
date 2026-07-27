/**
 * prisma/seed.ts
 *
 * Prisma 7 + Supabase PostgreSQL seed file.
 * Uses @prisma/adapter-pg with DIRECT_URL (Session Pooler, port 5432)
 * for a reliable direct connection during seeding — pgbouncer transaction
 * mode cannot be used here because seeding involves multiple sequential
 * statements that require session-level state.
 */

import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

// Use DIRECT_URL for seeding (session pooler, no pgbouncer restrictions)
const pool = new Pool({
  connectionString: process.env.DIRECT_URL,
  ssl: true,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
  log: ["error", "warn"],
});

async function main() {
  console.log("🐉 Seeding Dragon Up database (Supabase PostgreSQL)...");

  // ─── Admin User ──────────────────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL || "admin@dragonup.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "DragonUp@2025!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: {
      email: adminEmail,
      passwordHash,
    },
  });
  console.log(`✅ Admin user upserted: ${adminEmail}`);

  // ─── Team Members ────────────────────────────────────────────────────────
  const teamMembers = [
    {
      name: "Dragon Up Creator",
      role: "Founder & Creator",
      bio: "The visionary behind Dragon Up. Passionate about Free Fire, PC gaming, and building a community where every gamer feels at home.",
      favoriteGame: "Free Fire",
      skills: "Content Creation, Community Building, Gaming Strategy",
      displayOrder: 1,
    },
    {
      name: "Content Manager",
      role: "Content Manager",
      bio: "Responsible for planning, scheduling, and ensuring every video and post meets the Dragon Up quality standard.",
      favoriteGame: "Valorant",
      skills: "Content Strategy, Social Media, Analytics",
      displayOrder: 2,
    },
    {
      name: "Video Editor",
      role: "Video Editor",
      bio: "The creative force behind Dragon Up's cinematic gaming edits, highlights, and montages.",
      favoriteGame: "GTA V",
      skills: "Video Editing, Motion Graphics, Color Grading",
      displayOrder: 3,
    },
    {
      name: "Community Manager",
      role: "Community Manager",
      bio: "The bridge between Dragon Up and the community. Manages events and keeps the energy high.",
      favoriteGame: "Fortnite",
      skills: "Community Engagement, Event Management, Moderation",
      displayOrder: 4,
    },
    {
      name: "Stream Moderator",
      role: "Stream Moderator",
      bio: "Keeps Dragon Up livestreams engaging and safe for all viewers.",
      favoriteGame: "Minecraft",
      skills: "Live Moderation, Viewer Engagement, Stream Management",
      displayOrder: 5,
    },
    {
      name: "Tournament Manager",
      role: "Tournament Manager",
      bio: "Planning and coordinating future competitive events for the Dragon Up community.",
      favoriteGame: "Free Fire",
      skills: "Tournament Organization, Competitive Gaming, Bracket Management",
      displayOrder: 6,
    },
  ];

  for (const member of teamMembers) {
    await prisma.teamMember.upsert({
      where: { id: `seed-tm-${member.displayOrder}` },
      update: member,
      create: {
        id: `seed-tm-${member.displayOrder}`,
        ...member,
        isActive: true,
      },
    });
  }
  console.log(`✅ ${teamMembers.length} team members upserted`);

  // ─── Site Settings ───────────────────────────────────────────────────────
  const settings = [
    { key: "site_status", value: "online" },
    { key: "maintenance_message", value: "Dragon Up is currently undergoing maintenance." },
    { key: "last_updated", value: new Date().toISOString() },
  ];

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }
  console.log(`✅ ${settings.length} site settings upserted`);

  // ─── News Articles ───────────────────────────────────────────────────────
  const articles = [
    {
      slug: "awakening-the-dragon-free-fire-guide",
      title: "Awakening the Dragon: Free Fire Guide",
      excerpt: "Learn the latest tips and tricks to dominate the battleground in Free Fire.",
      content:
        "This guide covers the top rank push strategies, character skill combinations (like Alok + Kelly), and HUD sensitivities for perfect headshots.",
      category: "Guides",
      authorName: "Dragon Up Creator",
      status: "PUBLISHED",
      isFeatured: true,
      publishedAt: new Date(),
    },
    {
      slug: "pc-gaming-vs-mobile-gaming",
      title: "PC Gaming vs Mobile Gaming",
      excerpt: "An in-depth analysis of hardware capabilities and performance thresholds.",
      content:
        "We compare processing core layouts, GPU cooling requirements, and screen refresh rates to understand where the ultimate competitive advantage lies.",
      category: "Opinion",
      authorName: "Content Manager",
      status: "DRAFT",
      isFeatured: false,
    },
    {
      slug: "dragon-up-esports-tournament-announcement",
      title: "Dragon Up Esports Tournament Announcement",
      excerpt: "Get ready for the first community custom room clash squad championship.",
      content:
        "Registration details, bracket layouts, and prize pools will be announced soon. Form your teams and start practicing now!",
      category: "News",
      authorName: "Tournament Manager",
      status: "DRAFT",
      isFeatured: false,
    },
  ];

  for (let i = 0; i < articles.length; i++) {
    const article = articles[i];
    await prisma.newsArticle.upsert({
      where: { slug: article.slug },
      update: article,
      create: {
        id: `seed-article-${i + 1}`,
        ...article,
      },
    });
  }
  console.log(`✅ ${articles.length} news articles upserted`);

  console.log("ℹ️ Guild members are managed dynamically via Admin Guild Management and Supabase database.");

  console.log("🐉 Database seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
