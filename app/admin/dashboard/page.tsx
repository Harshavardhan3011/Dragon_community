import { Mail, Users, LayoutDashboard, Globe, Crown, Shield, FileText } from "lucide-react";
import AdminStatCard from "@/components/admin/AdminStatCard";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await requireAuth();
  if (!user) {
    redirect("/admin/login");
  }

  const role = user.role;

  // Role-specific stats fetching
  if (role === "CONTENT_MANAGER") {
    const [totalContent, publishedContent, draftContent, featuredContent] = await Promise.all([
      db.newsArticle.count().catch(() => 0),
      db.newsArticle.count({ where: { status: "PUBLISHED" } }).catch(() => 0),
      db.newsArticle.count({ where: { status: "DRAFT" } }).catch(() => 0),
      db.newsArticle.count({ where: { isFeatured: true } }).catch(() => 0),
    ]);

    return (
      <div className="p-4 sm:p-6 lg:p-8 min-w-0 w-full">
        <div className="mb-8">
          <p className="text-xs text-dragon-text-muted font-heading uppercase tracking-wider mb-1">
            Content Manager Portal
          </p>
          <h1 className="font-heading text-2xl font-bold text-dragon-text mb-1">
            Content Overview
          </h1>
          <p className="text-dragon-text-secondary text-sm">
            Welcome back, {user.name || user.email}. Overview of publication stats and CMS status.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <AdminStatCard label="Total Articles" value={totalContent} icon={<LayoutDashboard className="w-5 h-5" />} description="All news & articles" />
          <AdminStatCard label="Published" value={publishedContent} icon={<FileText className="w-5 h-5 text-dragon-neon" />} description="Live on website" />
          <AdminStatCard label="Drafts" value={draftContent} icon={<FileText className="w-5 h-5 text-amber-400" />} description="Work in progress" />
          <AdminStatCard label="Featured Articles" value={featuredContent} icon={<LayoutDashboard className="w-5 h-5 text-blue-400" />} description="Pinned / Featured items" />
        </div>
      </div>
    );
  }

  if (role === "GUILD_MANAGER") {
    const [totalGuild, activeGuild, officerCount, leaderCount] = await Promise.all([
      db.guildMember.count().catch(() => 0),
      db.guildMember.count({ where: { isActive: true } }).catch(() => 0),
      db.guildMember.count({ where: { role: "OFFICER", isActive: true } }).catch(() => 0),
      db.guildMember.count({ where: { role: { in: ["GUILD_LEADER", "ACTING_GUILD_LEADER"] }, isActive: true } }).catch(() => 0),
    ]);

    return (
      <div className="p-4 sm:p-6 lg:p-8 min-w-0 w-full">
        <div className="mb-8">
          <p className="text-xs text-dragon-text-muted font-heading uppercase tracking-wider mb-1">
            Guild Manager Portal
          </p>
          <h1 className="font-heading text-2xl font-bold text-dragon-text mb-1">
            Guild Roster Overview
          </h1>
          <p className="text-dragon-text-secondary text-sm">
            Welcome back, {user.name || user.email}. Overview of active guild roster and hierarchy.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <AdminStatCard label="Total Guild Members" value={totalGuild} icon={<Users className="w-5 h-5" />} description="Registered guild roster" />
          <AdminStatCard label="Active Roster" value={activeGuild} icon={<Users className="w-5 h-5 text-dragon-neon" />} description="Visible on public page" />
          <AdminStatCard label="Active Officers" value={officerCount} icon={<Shield className="w-5 h-5 text-blue-400" />} description="Squad officers" />
          <AdminStatCard label="Active Leadership" value={leaderCount} icon={<Crown className="w-5 h-5 text-amber-400" />} description="Leader & Acting Leader" />
        </div>
      </div>
    );
  }

  // SUPER_ADMIN overview
  const [totalEnquiries, guildMembers, totalContent, recentEnquiries, siteSetting] = await Promise.all([
    db.contactEnquiry.count().catch(() => 0),
    db.guildMember.count({ where: { isActive: true } }).catch(() => 0),
    db.newsArticle.count().catch(() => 0),
    db.contactEnquiry
      .findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
      })
      .catch(() => []),
    db.siteSetting.findUnique({ where: { key: "site_status" } }).catch(() => null),
  ]);

  const siteStatus = siteSetting?.value || "online";
  const statusColors: Record<string, string> = {
    NEW: "text-dragon-neon bg-dragon-neon/10",
    RESPONDED: "text-blue-400 bg-blue-500/10",
    CLOSED: "text-dragon-text-muted bg-dragon-bg-600",
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 min-w-0 w-full">
      <div className="mb-8">
        <p className="text-xs text-dragon-text-muted font-heading uppercase tracking-wider mb-1">
          Super Admin Portal
        </p>
        <h1 className="font-heading text-2xl font-bold text-dragon-text mb-1">System Overview</h1>
        <p className="text-dragon-text-secondary text-sm">
          Welcome back, {user.name || "Super Admin"}. Full portal status and system analytics.
        </p>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <AdminStatCard label="Total Enquiries" value={totalEnquiries} icon={<Mail className="w-5 h-5" />} description="Contact form submissions" />
        <AdminStatCard label="Active Guild Roster" value={guildMembers} icon={<Users className="w-5 h-5" />} description="Public guild members" />
        <AdminStatCard label="Content Articles" value={totalContent} icon={<LayoutDashboard className="w-5 h-5" />} description="CMS news articles" />
        <AdminStatCard
          label="Website Status"
          value={siteStatus === "online" ? "Online" : "Maintenance"}
          icon={<Globe className="w-5 h-5" />}
          description="Current site status"
        />
      </div>

      {/* Recent enquiries */}
      <div className="w-full max-w-full min-w-0 glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-dragon-neon/10 flex justify-between items-center">
          <h2 className="font-heading font-bold text-dragon-text">Recent Contact Enquiries</h2>
        </div>
        {recentEnquiries.length === 0 ? (
          <div className="p-12 text-center text-dragon-text-muted">
            <Mail className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>No enquiries yet. Contact form submissions will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto min-w-0 w-full">
            <table className="w-full text-sm" aria-label="Recent enquiries">
              <thead>
                <tr className="border-b border-dragon-neon/10">
                  {["Name", "Email", "Type", "Subject", "Status", "Date"].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-heading uppercase tracking-wider text-dragon-text-muted">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentEnquiries.map((eq) => (
                  <tr key={eq.id} className="border-b border-dragon-neon/5 hover:bg-dragon-neon/3 transition-colors">
                    <td className="px-6 py-4 text-dragon-text font-medium">{eq.name}</td>
                    <td className="px-6 py-4 text-dragon-text-secondary">{eq.email}</td>
                    <td className="px-6 py-4 text-dragon-text-secondary capitalize">{eq.type}</td>
                    <td className="px-6 py-4 text-dragon-text-secondary max-w-xs truncate">{eq.subject}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-heading uppercase tracking-wider ${statusColors[eq.status] || statusColors.NEW}`}>
                        {eq.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-dragon-text-muted whitespace-nowrap">
                      {formatDate(eq.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
