"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { Loader2, KeyRound } from "lucide-react";

export interface StaffItem {
  id: string;
  name: string | null;
  email: string;
  role: "SUPER_ADMIN" | "CONTENT_MANAGER" | "GUILD_MANAGER";
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface StaffEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  editItem?: StaffItem | null;
}

const ROLE_OPTIONS = [
  { value: "SUPER_ADMIN", label: "Super Admin (Full Access)" },
  { value: "CONTENT_MANAGER", label: "Content Manager (Content Only)" },
  { value: "GUILD_MANAGER", label: "Guild Manager (Guild Only)" },
];

export default function StaffEditor({
  isOpen,
  onClose,
  onSaved,
  editItem,
}: StaffEditorProps) {
  const { addToast } = useToast();
  const isEdit = !!editItem;

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "CONTENT_MANAGER" as "SUPER_ADMIN" | "CONTENT_MANAGER" | "GUILD_MANAGER",
    isActive: true,
  });

  useEffect(() => {
    if (isOpen) {
      if (editItem) {
        setForm({
          name: editItem.name || "",
          email: editItem.email,
          password: "",
          role: editItem.role,
          isActive: editItem.isActive,
        });
      } else {
        setForm({
          name: "",
          email: "",
          password: "",
          role: "CONTENT_MANAGER",
          isActive: true,
        });
      }
      setResetPasswordOpen(false);
      setErrors({});
    }
  }, [isOpen, editItem]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim() || form.name.length < 2) {
      newErrors.name = "Staff name must be at least 2 characters.";
    }
    if (!form.email.trim() || !form.email.includes("@")) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!isEdit && (!form.password || form.password.length < 6)) {
      newErrors.password = "Password must be at least 6 characters.";
    }

    if (isEdit && resetPasswordOpen && form.password && form.password.length < 6) {
      newErrors.password = "New password must be at least 6 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      addToast({
        type: "error",
        title: "Validation Error",
        message: "Please fix the errors in the form.",
      });
      return;
    }

    setSaving(true);
    try {
      const url = isEdit ? `/api/admin/staff/${editItem!.id}` : "/api/admin/staff";
      const method = isEdit ? "PATCH" : "POST";

      const payload: Record<string, any> = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        isActive: form.isActive,
      };

      if (!isEdit || (resetPasswordOpen && form.password)) {
        payload.password = form.password;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        addToast({
          type: "success",
          title: isEdit ? "Staff Updated" : "Staff Account Created",
          message: `${form.name || form.email} saved successfully.`,
        });
        onSaved();
        onClose();
      } else {
        addToast({
          type: "error",
          title: "Save Failed",
          message: json.error || "Could not save staff account details.",
        });
      }
    } catch {
      addToast({
        type: "error",
        title: "Network Error",
        message: "Failed to communicate with server.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Staff Member: ${editItem?.name || editItem?.email}` : "Add Portal Staff Member"}
      className="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Staff Full Name"
          placeholder="e.g. Sohan Roy"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          error={errors.name}
          required
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="e.g. staff@dragonup.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={errors.email}
          required
        />

        <Select
          label="Assigned Role"
          options={ROLE_OPTIONS}
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value as any })}
        />

        {/* Password field */}
        {!isEdit ? (
          <Input
            label="Initial Password"
            type="password"
            placeholder="At least 6 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            error={errors.password}
            required
          />
        ) : (
          <div className="pt-2">
            {!resetPasswordOpen ? (
              <button
                type="button"
                onClick={() => setResetPasswordOpen(true)}
                className="flex items-center gap-2 text-xs font-heading uppercase tracking-wider text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Reset Password for this user
              </button>
            ) : (
              <div className="p-3 glass-card rounded-lg border border-amber-500/20 space-y-2">
                <Input
                  label="New Password"
                  type="password"
                  placeholder="Enter new password (min 6 chars)"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  error={errors.password}
                />
                <button
                  type="button"
                  onClick={() => {
                    setResetPasswordOpen(false);
                    setForm({ ...form, password: "" });
                  }}
                  className="text-xs text-dragon-text-muted hover:text-dragon-text transition-colors"
                >
                  Cancel Password Reset
                </button>
              </div>
            )}
          </div>
        )}

        {/* Active Toggle */}
        <div className="flex items-center justify-between p-3 glass-card rounded-lg pt-3 border border-dragon-neon/10">
          <div>
            <p className="text-sm font-bold text-dragon-text">Account Status</p>
            <p className="text-xs text-dragon-text-muted">
              {form.isActive ? "Active (Can log in to portal)" : "Inactive (Login disabled)"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setForm({ ...form, isActive: !form.isActive })}
            className={`px-3 py-1 rounded text-xs font-heading uppercase tracking-wider border cursor-pointer transition-colors ${
              form.isActive
                ? "text-dragon-neon bg-dragon-neon/10 border-dragon-neon/20"
                : "text-red-400 bg-red-500/10 border-red-500/20"
            }`}
          >
            {form.isActive ? "ACTIVE" : "INACTIVE"}
          </button>
        </div>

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
              "Update Staff Member"
            ) : (
              "Create Staff Account"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
