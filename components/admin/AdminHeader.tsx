"use client";

import { useEffect, useState } from "react";
import { Shield, User, Menu } from "lucide-react";

interface UserProfile {
  id: string;
  name: string | null;
  email: string;
  role: "SUPER_ADMIN" | "CONTENT_MANAGER" | "GUILD_MANAGER";
}

interface AdminHeaderProps {
  onMenuClick?: () => void;
}

const roleBadges: Record<string, { label: string; style: string }> = {
  SUPER_ADMIN: {
    label: "Super Admin",
    style: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  CONTENT_MANAGER: {
    label: "Content Manager",
    style: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  GUILD_MANAGER: {
    label: "Guild Manager",
    style: "text-dragon-neon bg-dragon-neon/10 border-dragon-neon/20",
  },
};

export default function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.user) {
          setUser(json.user);
        }
      })
      .catch((err) => console.error("Failed to load header user info:", err));
  }, []);

  const badge = user ? roleBadges[user.role] || roleBadges.CONTENT_MANAGER : roleBadges.SUPER_ADMIN;

  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-4 sm:px-6 border-b border-dragon-neon/10 bg-dragon-bg-800/60 backdrop-blur-sm z-40">
      {/* Left: Hamburger (mobile) + Portal title + Role Badge */}
      <div className="flex items-center gap-3">
        {/* Mobile hamburger — only shown on <lg */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-1 rounded-lg text-dragon-text-secondary hover:text-dragon-neon hover:bg-dragon-neon/10 transition-all cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Shield className="w-4 h-4 text-dragon-neon hidden sm:block" aria-hidden="true" />
        <span className="font-heading text-xs uppercase tracking-widest text-dragon-text-muted hidden sm:inline">
          Dragon Up Portal
        </span>
        <span className={`px-2.5 py-0.5 rounded text-[11px] font-heading font-semibold uppercase tracking-wider border ${badge.style}`}>
          {badge.label}
        </span>
      </div>

      {/* Right: User identity & active session status */}
      <div className="flex items-center gap-3 sm:gap-4">
        {user && (
          <div className="flex items-center gap-2 text-sm text-dragon-text-secondary">
            <User className="w-4 h-4 text-dragon-text-muted" />
            <span className="font-semibold text-dragon-text text-xs truncate max-w-[120px] sm:max-w-none">
              {user.name || user.email}
            </span>
          </div>
        )}
        <div className="flex items-center gap-2 border-l border-dragon-neon/10 pl-3 sm:pl-4">
          <span className="w-1.5 h-1.5 rounded-full bg-dragon-neon animate-pulse" aria-hidden="true" />
          <span className="text-xs text-dragon-text-muted font-heading uppercase tracking-wider hidden md:inline">
            Secure Session
          </span>
        </div>
      </div>
    </header>
  );
}
