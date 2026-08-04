"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";
import ImageUpload from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/Toast";
import { Loader2 } from "lucide-react";

export interface GuildMemberItem {
  id: string;
  name: string;
  nickname: string;
  avatar: string | null;
  uid: string;
  role: "GUILD_LEADER" | "ACTING_GUILD_LEADER" | "OFFICER" | "PLAYER";
  status: "ACTIVE" | "OFFLINE" | "ON_BREAK";
  joinedAt: string;
  favoriteGame: string | null;
  displayOrder: number;
  isActive: boolean;
  
  // Profile info
  country: string | null;
  about: string | null;
  rank: string | null;
  level: number | null;
  favoriteWeapon: string | null;
  favoriteCharacter: string | null;
  favoritePet: string | null;
  guildStanding?: string | null;
  
  // Device Rig Specs
  device?: string | null;
  deviceBrand?: string | null;
  ram?: string | null;
  refreshRate?: string | null;
  
  // Screenshots
  profileScreenshot?: string | null;
  
  // Social Links
  youtube: string | null;
  instagram: string | null;
  discord: string | null;
  createdAt: string;
  updatedAt: string;
}

interface GuildEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  editItem?: GuildMemberItem | null;
}

const ROLE_OPTIONS = [
  { value: "PLAYER", label: "Guild Player" },
  { value: "OFFICER", label: "Officer" },
  { value: "ACTING_GUILD_LEADER", label: "Acting Guild Leader" },
  { value: "GUILD_LEADER", label: "Guild Leader" },
];

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "OFFLINE", label: "Offline" },
  { value: "ON_BREAK", label: "On Break" },
];

export default function GuildEditor({
  isOpen,
  onClose,
  onSaved,
  editItem,
}: GuildEditorProps) {
  const { addToast } = useToast();
  const isEdit = !!editItem;

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<"general" | "rig" | "media">("general");

  const [form, setForm] = useState({
    name: "",
    nickname: "",
    avatar: "",
    uid: "",
    role: "PLAYER" as "GUILD_LEADER" | "ACTING_GUILD_LEADER" | "OFFICER" | "PLAYER",
    status: "ACTIVE" as "ACTIVE" | "OFFLINE" | "ON_BREAK",
    country: "India",
    level: "",
    rank: "",
    favoriteGame: "Free Fire",
    favoriteWeapon: "",
    favoriteCharacter: "",
    favoritePet: "",
    guildStanding: "Active Roster",
    device: "",
    deviceBrand: "",
    ram: "",
    refreshRate: "",
    youtube: "",
    instagram: "",
    discord: "",
    about: "",
    profileScreenshot: "",
  });

  useEffect(() => {
    if (isOpen) {
      if (editItem) {
        setForm({
          name: editItem.name,
          nickname: editItem.nickname,
          avatar: editItem.avatar || "",
          uid: editItem.uid,
          role: editItem.role,
          status: editItem.status,
          country: editItem.country || "India",
          level: editItem.level !== null ? String(editItem.level) : "",
          rank: editItem.rank || "",
          favoriteGame: editItem.favoriteGame || "Free Fire",
          favoriteWeapon: editItem.favoriteWeapon || "",
          favoriteCharacter: editItem.favoriteCharacter || "",
          favoritePet: editItem.favoritePet || "",
          guildStanding: editItem.guildStanding || "Active Roster",
          device: editItem.device || "",
          deviceBrand: editItem.deviceBrand || "",
          ram: editItem.ram || "",
          refreshRate: editItem.refreshRate || "",
          youtube: editItem.youtube || "",
          instagram: editItem.instagram || "",
          discord: editItem.discord || "",
          about: editItem.about || "",
          profileScreenshot: editItem.profileScreenshot || "",
        });
      } else {
        setForm({
          name: "",
          nickname: "",
          avatar: "",
          uid: "",
          role: "PLAYER",
          status: "ACTIVE",
          country: "India",
          level: "",
          rank: "",
          favoriteGame: "Free Fire",
          favoriteWeapon: "",
          favoriteCharacter: "",
          favoritePet: "",
          guildStanding: "Active Roster",
          device: "",
          deviceBrand: "",
          ram: "",
          refreshRate: "",
          youtube: "",
          instagram: "",
          discord: "",
          about: "",
          profileScreenshot: "",
        });
      }
      setActiveTab("general");
      setErrors({});
    }
  }, [isOpen, editItem]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim() || form.name.length < 2) {
      newErrors.name = "Player Name must be at least 2 characters.";
    }
    if (!form.nickname.trim() || form.nickname.length < 2) {
      newErrors.nickname = "In-Game Name (IGN) must be at least 2 characters.";
    }
    if (!form.uid.trim() || form.uid.length < 3) {
      newErrors.uid = "Free Fire UID must be at least 3 characters.";
    }

    if (form.level && (isNaN(Number(form.level)) || Number(form.level) < 0)) {
      newErrors.level = "Level must be a valid positive number.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      addToast({
        type: "error",
        title: "Validation Failed",
        message: "Please check the form fields for errors.",
      });
      return;
    }

    setSaving(true);
    try {
      const url = isEdit
        ? `/api/admin/guild/${editItem!.id}`
        : "/api/admin/guild";
      const method = isEdit ? "PATCH" : "POST";

      const payload = {
        name: form.name.trim(),
        nickname: form.nickname.trim(),
        avatar: form.avatar.trim() || null,
        uid: form.uid.trim(),
        role: form.role,
        status: form.status,
        country: form.country.trim() || "India",
        level: form.level ? Number(form.level) : null,
        rank: form.rank.trim() || null,
        favoriteGame: form.favoriteGame.trim() || "Free Fire",
        favoriteWeapon: form.favoriteWeapon.trim() || null,
        favoriteCharacter: form.favoriteCharacter.trim() || null,
        favoritePet: form.favoritePet.trim() || null,
        guildStanding: form.guildStanding.trim() || "Active Roster",
        device: form.device.trim() || null,
        deviceBrand: form.deviceBrand.trim() || null,
        ram: form.ram.trim() || null,
        refreshRate: form.refreshRate.trim() || null,
        youtube: form.youtube.trim() || null,
        instagram: form.instagram.trim() || null,
        discord: form.discord.trim() || null,
        about: form.about.trim() || null,
        profileScreenshot: form.profileScreenshot.trim() || null,
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        addToast({
          type: "success",
          title: isEdit ? "Member Updated" : "Member Added",
          message: `${form.nickname} (${form.name}) saved successfully.`,
        });
        onSaved();
        onClose();
      } else {
        addToast({
          type: "error",
          title: "Save Failed",
          message: json.error || "Could not save guild member details.",
        });
      }
    } catch {
      addToast({
        type: "error",
        title: "Network Error",
        message: "Failed to connect to the server.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Guild Member: ${editItem?.nickname}` : "Add New Guild Member"}
      className="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Navigation Tabs */}
        <div className="flex border-b border-dragon-neon/10 gap-2 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("general")}
            className={`px-4 py-2 text-xs font-heading uppercase tracking-wider rounded-lg transition-colors ${
              activeTab === "general"
                ? "bg-dragon-neon/20 text-dragon-neon border border-dragon-neon/30"
                : "text-dragon-text-muted hover:text-dragon-text hover:bg-dragon-bg-700/50"
            }`}
          >
            General & Combat
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("rig")}
            className={`px-4 py-2 text-xs font-heading uppercase tracking-wider rounded-lg transition-colors ${
              activeTab === "rig"
                ? "bg-dragon-neon/20 text-dragon-neon border border-dragon-neon/30"
                : "text-dragon-text-muted hover:text-dragon-text hover:bg-dragon-bg-700/50"
            }`}
          >
            Device Rig Specs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("media")}
            className={`px-4 py-2 text-xs font-heading uppercase tracking-wider rounded-lg transition-colors ${
              activeTab === "media"
                ? "bg-dragon-neon/20 text-dragon-neon border border-dragon-neon/30"
                : "text-dragon-text-muted hover:text-dragon-text hover:bg-dragon-bg-700/50"
            }`}
          >
            Media & Socials
          </button>
        </div>

        {/* Tab 1: General & Combat */}
        {activeTab === "general" && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Player Name (Real Name)"
                placeholder="e.g. Aman Sen"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                error={errors.name}
                required
              />
              <Input
                label="In-Game Name (IGN)"
                placeholder="e.g. GRANDMASTER"
                value={form.nickname}
                onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                error={errors.nickname}
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Free Fire UID"
                placeholder="e.g. DU-LEADER-01"
                value={form.uid}
                onChange={(e) => setForm({ ...form, uid: e.target.value })}
                error={errors.uid}
                required
              />
              <Input
                label="Region / Country"
                placeholder="e.g. India"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Select
                label="Guild Role"
                options={ROLE_OPTIONS}
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as any })}
              />
              <Select
                label="Current Status"
                options={STATUS_OPTIONS}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Current Level"
                type="number"
                placeholder="e.g. 75"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                error={errors.level}
              />
              <Input
                label="Current Rank"
                placeholder="e.g. Grandmaster II"
                value={form.rank}
                onChange={(e) => setForm({ ...form, rank: e.target.value })}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Favorite Game"
                placeholder="e.g. Free Fire"
                value={form.favoriteGame}
                onChange={(e) => setForm({ ...form, favoriteGame: e.target.value })}
              />
              <Input
                label="Guild Standing"
                placeholder="e.g. Active Roster"
                value={form.guildStanding}
                onChange={(e) => setForm({ ...form, guildStanding: e.target.value })}
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <Input
                label="Signature Weapon"
                placeholder="e.g. M1887"
                value={form.favoriteWeapon}
                onChange={(e) => setForm({ ...form, favoriteWeapon: e.target.value })}
              />
              <Input
                label="Favorite Character"
                placeholder="e.g. Alok"
                value={form.favoriteCharacter}
                onChange={(e) => setForm({ ...form, favoriteCharacter: e.target.value })}
              />
              <Input
                label="Favorite Pet"
                placeholder="e.g. Rockie"
                value={form.favoritePet}
                onChange={(e) => setForm({ ...form, favoritePet: e.target.value })}
              />
            </div>

            <Textarea
              label="About Player"
              placeholder="Enter brief player bio, tactical role description, or achievements..."
              value={form.about}
              onChange={(e) => setForm({ ...form, about: e.target.value })}
              rows={3}
            />
          </div>
        )}

        {/* Tab 2: Device Rig Specs */}
        {activeTab === "rig" && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Device Name"
                placeholder="e.g. iPad Pro 12.9"
                value={form.device}
                onChange={(e) => setForm({ ...form, device: e.target.value })}
              />
              <Input
                label="Device Brand"
                placeholder="e.g. Apple / ASUS ROG / Samsung"
                value={form.deviceBrand}
                onChange={(e) => setForm({ ...form, deviceBrand: e.target.value })}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="RAM"
                placeholder="e.g. 16GB"
                value={form.ram}
                onChange={(e) => setForm({ ...form, ram: e.target.value })}
              />
              <Input
                label="Refresh Rate"
                placeholder="e.g. 120Hz"
                value={form.refreshRate}
                onChange={(e) => setForm({ ...form, refreshRate: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* Tab 3: Media & Socials */}
        {activeTab === "media" && (
          <div className="space-y-4">
            <ImageUpload
              bucket="guild"
              label="Profile Avatar Image"
              value={form.avatar}
              onChange={(url) => setForm((prev) => ({ ...prev, avatar: url }))}
              disabled={saving}
              aspectRatio="square"
            />

            <ImageUpload
              bucket="guild"
              label="In-Game Profile Screenshot"
              value={form.profileScreenshot}
              onChange={(url) => setForm((prev) => ({ ...prev, profileScreenshot: url }))}
              disabled={saving}
              aspectRatio="video"
            />

            <div className="grid sm:grid-cols-3 gap-4 pt-2">
              <Input
                label="YouTube Channel Link"
                placeholder="https://youtube.com/@handle"
                value={form.youtube}
                onChange={(e) => setForm({ ...form, youtube: e.target.value })}
              />
              <Input
                label="Instagram Profile Link"
                placeholder="https://instagram.com/handle"
                value={form.instagram}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              />
              <Input
                label="Discord Username"
                placeholder="e.g. Player#1234"
                value={form.discord}
                onChange={(e) => setForm({ ...form, discord: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* Footer actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-dragon-neon/10">
          <Button variant="secondary" onClick={onClose} type="button" disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
              </>
            ) : isEdit ? (
              "Update Guild Member"
            ) : (
              "Add Guild Member"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
