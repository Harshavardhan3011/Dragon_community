"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Mail, LogOut, FileText, Users, Settings, Youtube, ShieldAlert, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface UserProfile {
  id: string;
  name: string | null;
  email: string;
  role: "SUPER_ADMIN" | "CONTENT_MANAGER" | "GUILD_MANAGER";
}

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const allNavItems = [
  {
    label: "Overview",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
    roles: ["SUPER_ADMIN", "CONTENT_MANAGER", "GUILD_MANAGER"],
  },
  {
    label: "Content",
    href: "/admin/dashboard/content",
    icon: FileText,
    roles: ["SUPER_ADMIN", "CONTENT_MANAGER"],
  },
  {
    label: "Guild Roster",
    href: "/admin/dashboard/guild",
    icon: Users,
    roles: ["SUPER_ADMIN", "GUILD_MANAGER"],
  },
  {
    label: "Team",
    href: "/admin/dashboard/team",
    icon: Users,
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "Enquiries",
    href: "/admin/dashboard/enquiries",
    icon: Mail,
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "YouTube Settings",
    href: "/admin/dashboard/youtube",
    icon: Youtube,
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "Settings",
    href: "/admin/dashboard/settings",
    icon: Settings,
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "Staff Management",
    href: "/admin/dashboard/staff",
    icon: ShieldAlert,
    roles: ["SUPER_ADMIN"],
  },
];

export default function AdminSidebar({ isOpen = false, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.user) {
          setUser(json.user);
        }
      })
      .catch((err) => console.error("Failed to load user profile:", err));
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("admin-sidebar-open");
    } else {
      document.body.classList.remove("admin-sidebar-open");
    }
    return () => document.body.classList.remove("admin-sidebar-open");
  }, [isOpen]);

  // Close on route change (mobile)
  useEffect(() => {
    if (onClose) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  const role = user?.role || "SUPER_ADMIN"; // Fallback until loaded
  const navItems = allNavItems.filter((item) => item.roles.includes(role));

  const SidebarContent = () => (
    <aside className="w-64 shrink-0 glass border-r border-dragon-neon/10 h-full flex flex-col z-40">
      <div className="p-6 border-b border-dragon-neon/10 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" className="text-dragon-neon" aria-hidden="true">
            <path d="M16 2L4 10l4 6-4 6 12 8 12-8-4-6 4-6L16 2z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.2" />
          </svg>
          <span className="font-heading font-bold text-dragon-text">Dragon Up</span>
        </Link>
        {/* Close button — only shown on mobile */}
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-dragon-text-muted hover:text-dragon-neon hover:bg-dragon-neon/10 transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      <p className="text-xs text-dragon-text-muted px-6 py-2 font-heading uppercase tracking-wider border-b border-dragon-neon/5">Portal Dashboard</p>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto admin-sidebar-inner" aria-label="Admin navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-dragon-neon/10 text-dragon-neon border border-dragon-neon/20 font-bold"
                  : "text-dragon-text-secondary hover:text-dragon-text hover:bg-dragon-bg-600"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-dragon-neon/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors w-full cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Logout
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* ── Desktop sidebar: always visible on lg+ ─────────────────────── */}
      <div className="hidden lg:flex w-64 shrink-0 h-screen sticky top-0">
        <SidebarContent />
      </div>

      {/* ── Mobile off-canvas drawer ──────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
              onClick={onClose}
              aria-hidden="true"
            />

            {/* Drawer panel */}
            <motion.div
              key="sidebar-drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 z-50 h-full"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
