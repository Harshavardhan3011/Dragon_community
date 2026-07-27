"use client";

import { useEffect, useRef } from "react";
import { X, Youtube, Instagram, MessageSquare, Shield, Smartphone, Cpu, Image as ImageIcon, Flame, UserCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { type GuildMemberItem } from "@/components/admin/GuildEditor";
import Badge from "@/components/ui/Badge";

interface PlayerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: GuildMemberItem | null;
}

const roleLabels: Record<string, string> = {
  GUILD_LEADER: "Guild Leader",
  ACTING_GUILD_LEADER: "Acting Leader",
  OFFICER: "Guild Officer",
  PLAYER: "Guild Player",
};

const statusColors: Record<string, string> = {
  ACTIVE: "bg-dragon-neon/15 text-dragon-neon border-dragon-neon/30",
  OFFLINE: "bg-dragon-text-muted/15 text-dragon-text-secondary border-dragon-text-muted/20",
  ON_BREAK: "bg-orange-500/15 text-orange-400 border-orange-500/30",
};

export default function PlayerProfileModal({
  isOpen,
  onClose,
  member,
}: PlayerProfileModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on Escape press
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.classList.add("menu-open");
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.classList.remove("menu-open");
    };
  }, [isOpen, onClose]);

  if (!member) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Modal Card */}
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="relative w-full max-w-3xl max-h-[90vh] bg-dragon-bg-900 border border-dragon-neon/20 rounded-2xl overflow-hidden flex flex-col shadow-2xl shadow-black/90 z-10 my-auto"
            role="dialog"
            aria-modal="true"
            aria-label={`${member.nickname} Profile`}
          >
            {/* Modal Top Control Bar */}
            <div className="flex items-center justify-between p-4 px-6 border-b border-dragon-neon/10 bg-dragon-bg-800/80 shrink-0">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-dragon-neon" />
                <span className="font-heading text-xs font-bold uppercase tracking-wider text-dragon-neon">
                  Player dossier
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-dragon-bg-700 text-dragon-text-muted hover:text-dragon-neon hover:bg-dragon-bg-600 transition-colors cursor-pointer"
                aria-label="Close profile"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6">
              
              {/* ─── 1. HERO IMAGE SECTION (Full Width Responsive Original Aspect Ratio) ─── */}
              <div className="w-full relative bg-dragon-bg-800/60 border border-dragon-neon/25 rounded-2xl p-2 shadow-xl shadow-black/50 overflow-hidden group">
                <div className="w-full max-h-[480px] sm:max-h-[520px] rounded-xl overflow-hidden flex items-center justify-center bg-black/40">
                  {member.avatar ? (
                    <img
                      src={member.avatar}
                      alt={member.nickname}
                      className="w-full h-auto max-h-[480px] sm:max-h-[520px] object-contain rounded-xl transition-transform duration-500 group-hover:scale-[1.01]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-64 sm:h-80 flex flex-col items-center justify-center bg-gradient-to-br from-dragon-bg-800 via-dragon-dark-green/20 to-dragon-bg-800 text-center p-6">
                      <div className="w-20 h-20 rounded-2xl bg-dragon-neon/10 border border-dragon-neon/20 flex items-center justify-center mb-3">
                        <span className="font-heading font-bold text-4xl text-dragon-neon">
                          {member.nickname[0]}
                        </span>
                      </div>
                      <p className="font-heading text-sm text-dragon-text-muted uppercase tracking-wider">
                        Profile Image Coming Soon
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* ─── 2. PLAYER NAME & BADGES (Below Image) ─── */}
              <div className="space-y-3">
                <div>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-dragon-text tracking-tight flex items-center gap-2">
                    {member.nickname}
                  </h2>
                  <p className="text-sm text-dragon-text-secondary mt-1">
                    Player Real Name: <strong className="text-dragon-text font-medium">{member.name}</strong>
                  </p>
                </div>

                {/* Badges Row */}
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="px-3 py-1 rounded-md text-xs font-heading uppercase tracking-wider bg-dragon-neon/15 text-dragon-neon border border-dragon-neon/30">
                    {roleLabels[member.role] || "Guild Member"}
                  </span>
                  <span className={`px-3 py-1 rounded-md text-xs font-heading uppercase tracking-wider border ${statusColors[member.status]}`}>
                    {member.status.replace("_", " ")}
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-heading uppercase tracking-wider bg-dragon-bg-700 text-dragon-text border border-dragon-neon/10">
                    {member.guildStanding || "Active Roster"}
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-heading uppercase tracking-wider bg-dragon-bg-700 text-dragon-neon/80 border border-dragon-neon/10">
                    Region: {member.country || "India"}
                  </span>
                </div>
              </div>

              {/* ─── 3. PLAYER INFORMATION GRID ─── */}
              <div className="grid sm:grid-cols-2 gap-4 border-t border-dragon-neon/10 pt-6">
                
                {/* Tactical Profile Specs */}
                <div className="space-y-3">
                  <h3 className="font-heading text-xs font-bold text-dragon-neon uppercase tracking-wider flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" /> Combat & Rank Specs
                  </h3>
                  <ul className="space-y-2 text-xs text-dragon-text-secondary bg-dragon-bg-800/30 p-4 rounded-xl border border-dragon-neon/10">
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>Free Fire UID:</span>
                      <strong className="text-dragon-neon font-mono font-bold">{member.uid}</strong>
                    </li>
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>Current Level:</span>
                      <strong className="text-dragon-text font-bold">{member.level || "—"}</strong>
                    </li>
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>Current Rank:</span>
                      <strong className="text-dragon-neon font-bold">{member.rank || "Grandmaster"}</strong>
                    </li>
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>Favorite Game:</span>
                      <strong className="text-dragon-text">{member.favoriteGame || "Free Fire"}</strong>
                    </li>
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>Signature Weapon:</span>
                      <strong className="text-dragon-text">{member.favoriteWeapon || "Not Specified"}</strong>
                    </li>
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>Key Character:</span>
                      <strong className="text-dragon-text">{member.favoriteCharacter || "Not Specified"}</strong>
                    </li>
                    <li className="flex justify-between py-1">
                      <span>Companion Pet:</span>
                      <strong className="text-dragon-text">{member.favoritePet || "None"}</strong>
                    </li>
                  </ul>
                </div>

                {/* Device & Hardware Rig Specs */}
                <div className="space-y-3">
                  <h3 className="font-heading text-xs font-bold text-dragon-neon uppercase tracking-wider flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5" /> Hardware & Socials
                  </h3>
                  <ul className="space-y-2 text-xs text-dragon-text-secondary bg-dragon-bg-800/30 p-4 rounded-xl border border-dragon-neon/10">
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>Device Name:</span>
                      <strong className="text-dragon-text">{member.device || "Not Specified"}</strong>
                    </li>
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>Device Brand:</span>
                      <strong className="text-dragon-text">{member.deviceBrand || "Not Specified"}</strong>
                    </li>
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>RAM Memory:</span>
                      <strong className="text-dragon-text">{member.ram || "Not Specified"}</strong>
                    </li>
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>Refresh Rate:</span>
                      <strong className="text-dragon-text">{member.refreshRate || "Not Specified"}</strong>
                    </li>
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>YouTube Channel:</span>
                      {member.youtube ? (
                        <a href={member.youtube} target="_blank" rel="noopener noreferrer" className="text-red-400 hover:underline flex items-center gap-1">
                          <Youtube className="w-3 h-3" /> Visit Channel
                        </a>
                      ) : (
                        <span className="text-dragon-text-muted">Not Provided</span>
                      )}
                    </li>
                    <li className="flex justify-between py-1 border-b border-dragon-neon/5">
                      <span>Instagram:</span>
                      {member.instagram ? (
                        <a href={member.instagram} target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:underline flex items-center gap-1">
                          <Instagram className="w-3 h-3" /> Visit Profile
                        </a>
                      ) : (
                        <span className="text-dragon-text-muted">Not Provided</span>
                      )}
                    </li>
                    <li className="flex justify-between py-1">
                      <span>Discord:</span>
                      <strong className="text-dragon-text flex items-center gap-1">
                        <MessageSquare className="w-3 h-3 text-indigo-400" /> {member.discord || "Not Provided"}
                      </strong>
                    </li>
                  </ul>
                </div>
              </div>

              {/* ─── 4. ABOUT PLAYER SECTION ─── */}
              {member.about && (
                <div className="space-y-2 border-t border-dragon-neon/10 pt-6">
                  <h3 className="font-heading text-xs font-bold text-dragon-neon uppercase tracking-wider flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" /> About Player
                  </h3>
                  <div className="text-dragon-text-secondary text-sm leading-relaxed whitespace-pre-line bg-dragon-bg-800/25 p-4 rounded-xl border border-dragon-neon/5">
                    {member.about}
                  </div>
                </div>
              )}

              {/* ─── 5. IN-GAME PROFILE SCREENSHOT SECTION ─── */}
              <div className="space-y-3 border-t border-dragon-neon/10 pt-6">
                <h3 className="font-heading text-xs font-bold text-dragon-neon uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" /> In-Game Profile Screenshot
                </h3>

                {member.profileScreenshot ? (
                  <div className="w-full rounded-2xl overflow-hidden border border-dragon-neon/20 bg-black/50 p-2 shadow-lg shadow-black/60">
                    <img
                      src={member.profileScreenshot}
                      alt={`${member.nickname} In-Game Screenshot`}
                      className="w-full h-auto max-h-[500px] object-contain rounded-xl"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="w-full py-12 rounded-2xl border border-dashed border-dragon-neon/20 bg-dragon-bg-800/20 text-center flex flex-col items-center justify-center p-6">
                    <ImageIcon className="w-10 h-10 text-dragon-neon/30 mb-2" />
                    <p className="font-heading text-sm text-dragon-text-secondary">
                      No Profile Screenshot Uploaded
                    </p>
                    <p className="text-xs text-dragon-text-muted mt-1">
                      Player has not uploaded an in-game lobby screenshot yet.
                    </p>
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
