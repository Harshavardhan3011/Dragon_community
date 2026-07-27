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

  // ─── Guild Members ───────────────────────────────────────────────────────
  // Only fields that exist in the GuildMember schema model are included.
  // Removed: achievements, matchesPlayed, wins, mvpCount, facebook
  // (those fields are not defined in prisma/schema.prisma)
  const guildMembers = [
    // ── Guild Leader ────────────────────────────────────────────────────────
    {
      name: "Harsha Vardhan",
      nickname: "DRAGON_BOSS",
      avatar: "/images/team/founder.png",
      uid: "UID-88390210",
      role: "GUILD_LEADER",
      status: "ACTIVE",
      joinedAt: new Date("2023-01-15"),
      favoriteGame: "Free Fire",
      displayOrder: 1,
      isActive: true,
      country: "India",
      about: "The ultimate commander and strategical mastermind of the Dragon Up Guild. Leading with honor, power, and fire.",
      rank: "Grandmaster",
      level: 78,
      favoriteWeapon: "M1887",
      favoriteCharacter: "Alok",
      favoritePet: "Falco",
      guildStanding: "Active Roster",
      device: "ROG Phone 8 Pro",
      youtube: "https://youtube.com/dragonup",
      instagram: "https://instagram.com/dragonup",
      discord: "https://discord.gg/dragonup",
    },
    // ── Acting Guild Leader ─────────────────────────────────────────────────
    {
      name: "Anish Roy",
      nickname: "DRACO_COMMANDER",
      avatar: "/images/team/founder.png",
      uid: "UID-99201928",
      role: "ACTING_GUILD_LEADER",
      status: "ACTIVE",
      joinedAt: new Date("2023-03-22"),
      favoriteGame: "Free Fire",
      displayOrder: 2,
      isActive: true,
      country: "India",
      about: "Second in command, responsible for tactical execution and field management. A master of squad combat.",
      rank: "Heroic",
      level: 72,
      favoriteWeapon: "MP40",
      favoriteCharacter: "Chrono",
      favoritePet: "Zasil",
      guildStanding: "Active Roster",
      device: "iPhone 15 Pro Max",
      youtube: "https://youtube.com/anish",
      instagram: "https://instagram.com/anish",
      discord: "https://discord.gg/dragonup",
    },
    // ── Officers ────────────────────────────────────────────────────────────
    {
      name: "Priya Sharma",
      nickname: "SQUAD_QUEEN",
      avatar: "/images/team/founder.png",
      uid: "UID-11223344",
      role: "OFFICER",
      status: "ACTIVE",
      joinedAt: new Date("2023-06-10"),
      favoriteGame: "Free Fire",
      displayOrder: 3,
      isActive: true,
      country: "India",
      about: "Lead recruiter and tactician. Ensures only the most skilled gamers join the rank.",
      rank: "Diamond IV",
      level: 65,
      favoriteWeapon: "AWM",
      favoriteCharacter: "Kelly",
      favoritePet: "Ottero",
      guildStanding: "Active Roster",
      device: "iPad Pro M2",
      instagram: "https://instagram.com/priya",
    },
    {
      name: "Rahul Verma",
      nickname: "SHADOW_SNIPER",
      avatar: "/images/team/founder.png",
      uid: "UID-22334455",
      role: "OFFICER",
      status: "ACTIVE",
      joinedAt: new Date("2023-08-01"),
      favoriteGame: "Free Fire",
      displayOrder: 4,
      isActive: true,
      country: "India",
      about: "Sniper expert and trainer. Conducting daily target practices for squad members.",
      rank: "Heroic",
      level: 69,
      favoriteWeapon: "Woodpecker",
      favoriteCharacter: "Moco",
      favoritePet: "Rockie",
      guildStanding: "Active Roster",
      device: "Galaxy S24 Ultra",
      youtube: "https://youtube.com/rahul",
    },
    {
      name: "Vikram Malhotra",
      nickname: "TITAN_TANK",
      avatar: "/images/team/founder.png",
      uid: "UID-33445566",
      role: "OFFICER",
      status: "ACTIVE",
      joinedAt: new Date("2023-09-15"),
      favoriteGame: "Free Fire",
      displayOrder: 5,
      isActive: true,
      country: "India",
      about: "Frontline rusher. Specializes in close-combat and drawing enemy fire.",
      rank: "Heroic",
      level: 67,
      favoriteWeapon: "M1014",
      favoriteCharacter: "Wukong",
      favoritePet: "Poring",
      guildStanding: "Active Roster",
      device: "OnePlus 12",
    },
    {
      name: "Sneha Patel",
      nickname: "SUPPORT_ANGEL",
      avatar: "/images/team/founder.png",
      uid: "UID-44556677",
      role: "OFFICER",
      status: "ON_BREAK",
      joinedAt: new Date("2023-11-20"),
      favoriteGame: "Free Fire",
      displayOrder: 6,
      isActive: true,
      country: "India",
      about: "Main support and healer. Keeps the squad alive in high-pressure tournaments.",
      rank: "Diamond III",
      level: 63,
      favoriteWeapon: "Treatment Sniper",
      favoriteCharacter: "Olivia",
      favoritePet: "Beaston",
      guildStanding: "Active Roster",
      device: "iPhone 14 Pro",
    },
    // ── Players ─────────────────────────────────────────────────────────────
    {
      name: "Arjun Singh",
      nickname: "BLAZE_OP",
      avatar: "/images/team/founder.png",
      uid: "UID-55667788",
      role: "PLAYER",
      status: "ACTIVE",
      joinedAt: new Date("2024-01-05"),
      favoriteGame: "Free Fire",
      displayOrder: 7,
      isActive: true,
      country: "India",
      about: "Aggressive close-range player with exceptional mechanical reflexes.",
      rank: "Heroic",
      level: 61,
      favoriteWeapon: "M1887",
      favoriteCharacter: "Hayato",
      favoritePet: "Tiger",
      guildStanding: "Active Roster",
      device: "iPhone 13 Pro",
    },
    {
      name: "Karan Johar",
      nickname: "GHOST_REAPER",
      avatar: "/images/team/founder.png",
      uid: "UID-66778899",
      role: "PLAYER",
      status: "ACTIVE",
      joinedAt: new Date("2024-01-18"),
      favoriteGame: "Free Fire",
      displayOrder: 8,
      isActive: true,
      country: "India",
      about: "Flanker expert who sneaky rushes from behind. High IQ positioning.",
      rank: "Platinum V",
      level: 58,
      favoriteWeapon: "Groza",
      favoriteCharacter: "K",
      favoritePet: "Night Panther",
      guildStanding: "Active Roster",
      device: "ROG Phone 6",
    },
    {
      name: "Meera Nair",
      nickname: "VALKYRIE_01",
      avatar: "/images/team/founder.png",
      uid: "UID-77889900",
      role: "PLAYER",
      status: "ACTIVE",
      joinedAt: new Date("2024-02-12"),
      favoriteGame: "Free Fire",
      displayOrder: 9,
      isActive: true,
      country: "India",
      about: "Long-range support sniper player. Spotting and cover fire specialist.",
      rank: "Diamond I",
      level: 59,
      favoriteWeapon: "AC80",
      favoriteCharacter: "Laura",
      favoritePet: "Waggor",
      guildStanding: "Active Roster",
      device: "iPhone 15",
    },
    {
      name: "Deepak Rawat",
      nickname: "BULLET_STORM",
      avatar: "/images/team/founder.png",
      uid: "UID-88990011",
      role: "PLAYER",
      status: "OFFLINE",
      joinedAt: new Date("2024-03-01"),
      favoriteGame: "Free Fire",
      displayOrder: 10,
      isActive: true,
      country: "India",
      about: "SMG expert. Loves to rush with full spray. High fire rate gameplay.",
      rank: "Platinum IV",
      level: 56,
      favoriteWeapon: "Bizon",
      favoriteCharacter: "Dasha",
      favoritePet: "Moony",
      guildStanding: "Active Roster",
      device: "Poco F5",
    },
    {
      name: "Ishaan Sen",
      nickname: "PULSE_FIRE",
      avatar: "/images/team/founder.png",
      uid: "UID-99001122",
      role: "PLAYER",
      status: "ACTIVE",
      joinedAt: new Date("2024-03-20"),
      favoriteGame: "Free Fire",
      displayOrder: 11,
      isActive: true,
      country: "India",
      about: "Mid-range assault expert. Perfect grenade launcher placement.",
      rank: "Diamond II",
      level: 60,
      favoriteWeapon: "M60",
      favoriteCharacter: "Alvaro",
      favoritePet: "Beaston",
      guildStanding: "Active Roster",
      device: "OnePlus 11R",
    },
    {
      name: "Rohit Shetty",
      nickname: "NIGHTMARE_FF",
      avatar: "/images/team/founder.png",
      uid: "UID-00112233",
      role: "PLAYER",
      status: "ACTIVE",
      joinedAt: new Date("2024-04-10"),
      favoriteGame: "Free Fire",
      displayOrder: 12,
      isActive: true,
      country: "India",
      about: "Close range double vector rusher. Aggressive speed plays.",
      rank: "Diamond I",
      level: 57,
      favoriteWeapon: "Vector",
      favoriteCharacter: "D-Bee",
      favoritePet: "Pug",
      guildStanding: "Active Roster",
      device: "iPad Mini 6",
    },
    {
      name: "Aditi Rao",
      nickname: "CYPHER_GIRL",
      avatar: "/images/team/founder.png",
      uid: "UID-01223344",
      role: "PLAYER",
      status: "ACTIVE",
      joinedAt: new Date("2024-04-25"),
      favoriteGame: "Free Fire",
      displayOrder: 13,
      isActive: true,
      country: "India",
      about: "Strategy caller. High utility item usage (Gloo walls, smoke, flash).",
      rank: "Platinum V",
      level: 55,
      favoriteWeapon: "M4A1",
      favoriteCharacter: "Steffie",
      favoritePet: "Waggor",
      guildStanding: "Active Roster",
      device: "Nothing Phone 2",
    },
    {
      name: "Suresh Raina",
      nickname: "THUNDER_GOD",
      avatar: "/images/team/founder.png",
      uid: "UID-02334455",
      role: "PLAYER",
      status: "OFFLINE",
      joinedAt: new Date("2024-05-02"),
      favoriteGame: "Free Fire",
      displayOrder: 14,
      isActive: true,
      country: "India",
      about: "One-tap headshot player. Prefers desert eagle close combat.",
      rank: "Heroic",
      level: 63,
      favoriteWeapon: "Desert Eagle",
      favoriteCharacter: "Rafael",
      favoritePet: "Sensei Tig",
      guildStanding: "Active Roster",
      device: "iPhone 15 Pro",
    },
  ];

  for (const gMember of guildMembers) {
    await prisma.guildMember.upsert({
      where: { uid: gMember.uid },
      update: gMember,
      create: gMember,
    });
  }
  console.log(`✅ ${guildMembers.length} guild members upserted`);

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
