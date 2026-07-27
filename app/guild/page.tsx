import type { Metadata } from "next";
import PageTransition from "@/components/layout/PageTransition";
import GuildClient from "@/components/guild/GuildClient";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Guild Hierarchy",
  description: "Meet the Dragon Up guild members, officers, and leaders. Browse our tactical organizational structure and player bios.",
  alternates: { canonical: "/guild" },
};

export const dynamic = "force-dynamic";

export default async function GuildPage() {
  const members = await db.guildMember.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  return (
    <PageTransition>
      <GuildClient initialMembers={members as any} />
    </PageTransition>
  );
}
