"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Users,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Filter,
  AlertCircle,
  Crown,
  FileText,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Loader from "@/components/ui/Loader";
import EmptyState from "@/components/ui/EmptyState";
import AdminStatCard from "@/components/admin/AdminStatCard";
import StaffEditor, { type StaffItem } from "@/components/admin/StaffEditor";
import DeleteConfirm from "@/components/admin/DeleteConfirm";
import { useToast } from "@/components/ui/Toast";

const ROLE_FILTERS = [
  { value: "all", label: "All Roles" },
  { value: "SUPER_ADMIN", label: "Super Admin" },
  { value: "CONTENT_MANAGER", label: "Content Manager" },
  { value: "GUILD_MANAGER", label: "Guild Manager" },
];

const STATUS_FILTERS = [
  { value: "all", label: "All Statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const roleBadges: Record<string, { label: string; style: string; icon: React.ReactNode }> = {
  SUPER_ADMIN: {
    label: "Super Admin",
    style: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    icon: <Crown className="w-3.5 h-3.5 mr-1 text-amber-400 inline" />,
  },
  CONTENT_MANAGER: {
    label: "Content Manager",
    style: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    icon: <FileText className="w-3.5 h-3.5 mr-1 text-blue-400 inline" />,
  },
  GUILD_MANAGER: {
    label: "Guild Manager",
    style: "text-dragon-neon bg-dragon-neon/10 border-dragon-neon/20",
    icon: <Users className="w-3.5 h-3.5 mr-1 text-dragon-neon inline" />,
  },
};

export default function AdminStaffPage() {
  const { addToast } = useToast();

  const [staffList, setStaffList] = useState<StaffItem[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [editItem, setEditItem] = useState<StaffItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<StaffItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // ─── Fetch Staff ───────────────────────────────────────────────────
  const fetchStaff = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        ...(search && { search }),
        ...(roleFilter !== "all" && { role: roleFilter }),
        ...(statusFilter !== "all" && { status: statusFilter }),
      });

      const res = await fetch(`/api/admin/staff?${params}`);
      const json = await res.json();

      if (res.ok && json.success) {
        setStaffList(json.data);
        if (json.currentUserId) setCurrentUserId(json.currentUserId);
      } else {
        setError(json.error || "Failed to fetch staff list.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  // ─── Delete Staff ──────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteItem) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/staff/${deleteItem.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        addToast({
          type: "success",
          title: "Account Deleted",
          message: `Staff account "${deleteItem.name || deleteItem.email}" was removed.`,
        });
        setDeleteItem(null);
        fetchStaff();
      } else {
        addToast({ type: "error", title: "Delete Failed", message: json.error });
      }
    } catch {
      addToast({ type: "error", title: "Network Error", message: "Failed to delete account." });
    } finally {
      setIsDeleting(false);
    }
  };

  // Stats
  const totalCount = staffList.length;
  const activeCount = staffList.filter((s) => s.isActive).length;
  const superAdminCount = staffList.filter((s) => s.role === "SUPER_ADMIN").length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 min-w-0 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs text-dragon-text-muted font-heading uppercase tracking-wider mb-1">
            Admin / System
          </p>
          <h1 className="font-heading text-2xl font-bold text-dragon-text mb-1 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-amber-400" />
            Staff Management
          </h1>
          <p className="text-dragon-text-secondary text-sm">
            Manage portal administrative accounts, assign roles, and configure staff access permissions.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={fetchStaff} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditItem(null);
              setEditorOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Staff Account
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <AdminStatCard
          label="Total Staff Accounts"
          value={totalCount}
          icon={<Users className="w-5 h-5" />}
          description="Registered portal operators"
        />
        <AdminStatCard
          label="Active Accounts"
          value={activeCount}
          icon={<UserCheck className="w-5 h-5 text-dragon-neon" />}
          description="Operators with active login access"
        />
        <AdminStatCard
          label="Super Admins"
          value={superAdminCount}
          icon={<Crown className="w-5 h-5 text-amber-400" />}
          description="Full system control operators"
        />
      </div>

      {/* Filters */}
      <div className="glass-card rounded-xl p-4 mb-6 flex flex-col md:flex-row gap-3">
        <div className="flex-1 min-w-0 relative">
          <Input
            placeholder="Search staff by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
          <Search className="w-4 h-4 text-dragon-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex gap-3 flex-shrink-0">
          <div className="flex items-center gap-1.5 text-dragon-text-muted text-sm">
            <Filter className="w-4 h-4" />
          </div>
          <div className="w-44">
            <Select
              options={ROLE_FILTERS}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            />
          </div>
          <div className="w-36">
            <Select
              options={STATUS_FILTERS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="py-24 flex justify-center">
          <Loader size="lg" text="Loading staff roster..." />
        </div>
      ) : error ? (
        <div className="glass-card rounded-xl p-12 text-center max-w-lg mx-auto">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="font-heading font-bold text-lg text-dragon-text mb-2">
            Access Error
          </h3>
          <p className="text-dragon-text-secondary mb-6">{error}</p>
          <Button variant="primary" onClick={fetchStaff}>
            Try Again
          </Button>
        </div>
      ) : staffList.length === 0 ? (
        <EmptyState
          icon={<Users className="w-8 h-8 text-dragon-neon" />}
          title="No Staff Accounts Found"
          description="Try adjusting your search criteria or add a new staff account."
          actionLabel="Add Staff Account"
          onAction={() => {
            setEditItem(null);
            setEditorOpen(true);
          }}
        />
      ) : (
        <div className="w-full max-w-full min-w-0 glass-card rounded-xl overflow-hidden">
          <div className="w-full overflow-x-auto min-w-0">
            <table className="w-full text-sm min-w-[750px]" aria-label="Staff management roster">
              <thead>
                <tr className="border-b border-dragon-neon/10">
                  {["Name", "Email", "Role", "Status", "Last Login", "Created Date"].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3.5 text-left text-xs font-heading uppercase tracking-wider text-dragon-text-muted whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                  <th className="px-5 py-3.5 text-left text-xs font-heading uppercase tracking-wider text-dragon-text-muted whitespace-nowrap sticky right-0 bg-dragon-bg-800 z-10 border-l border-dragon-neon/10 shadow-md">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {staffList.map((staff) => {
                  const isSelf = staff.id === currentUserId;
                  return (
                    <tr
                      key={staff.id}
                      className="border-b border-dragon-neon/5 hover:bg-dragon-neon/3 transition-colors"
                    >
                      {/* Name */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-dragon-text">
                            {staff.name || <span className="italic text-dragon-text-muted">Unspecified</span>}
                          </span>
                          {isSelf && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-heading bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              YOU
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-4 whitespace-nowrap text-dragon-text-secondary font-mono text-xs">
                        {staff.email}
                      </td>

                      {/* Role Badge */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        {(() => {
                          const badge = roleBadges[staff.role] || roleBadges.CONTENT_MANAGER;
                          return (
                            <span className={`px-2 py-0.5 rounded text-[10px] font-heading uppercase tracking-wider border ${badge.style}`}>
                              {badge.icon}
                              {badge.label}
                            </span>
                          );
                        })()}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded text-[10px] font-heading uppercase tracking-wider border ${
                            staff.isActive
                              ? "text-dragon-neon bg-dragon-neon/10 border-dragon-neon/20"
                              : "text-red-400 bg-red-500/10 border-red-500/20"
                          }`}
                        >
                          {staff.isActive ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>

                      {/* Last Login */}
                      <td className="px-5 py-4 whitespace-nowrap text-dragon-text-muted text-xs font-mono">
                        {staff.lastLoginAt
                          ? new Date(staff.lastLoginAt).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Never"}
                      </td>

                      {/* Created Date */}
                      <td className="px-5 py-4 whitespace-nowrap text-dragon-text-muted text-xs">
                        {new Date(staff.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 whitespace-nowrap sticky right-0 bg-dragon-bg-800/95 backdrop-blur-sm z-10 border-l border-dragon-neon/10 shadow-md">
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => {
                              setEditItem(staff);
                              setEditorOpen(true);
                            }}
                            title="Edit Staff Member"
                            className="p-1.5 rounded text-dragon-text-muted hover:text-blue-400 hover:bg-blue-500/10 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {!isSelf && (
                            <button
                              onClick={() => setDeleteItem(staff)}
                              title="Delete Staff Member"
                              className="p-1.5 rounded text-dragon-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Staff Editor Modal */}
      <StaffEditor
        isOpen={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setEditItem(null);
        }}
        onSaved={fetchStaff}
        editItem={editItem}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirm
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
        itemTitle={deleteItem ? `${deleteItem.name || deleteItem.email} (${deleteItem.role})` : ""}
      />
    </div>
  );
}
