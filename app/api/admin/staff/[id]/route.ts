import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole, hashPassword } from "@/lib/auth";
import { sanitizeInput } from "@/lib/utils";

const updateStaffSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().max(150).optional(),
  role: z.enum(["SUPER_ADMIN", "CONTENT_MANAGER", "GUILD_MANAGER"]).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(6, "Password must be at least 6 characters").max(100).optional().nullable(),
});

// ─── GET /api/admin/staff/[id] ──────────────────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await requireRole(["SUPER_ADMIN"]);
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Access denied. Insufficient permissions." }, { status: 403 });
    }

    const { id } = await params;
    const staff = await db.admin.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!staff) {
      return NextResponse.json({ success: false, error: "Staff member not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: staff });
  } catch (err) {
    console.error("GET /api/admin/staff/[id] error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch staff member." },
      { status: 500 }
    );
  }
}

// ─── PATCH /api/admin/staff/[id] ────────────────────────────────────
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await requireRole(["SUPER_ADMIN"]);
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Access denied. Insufficient permissions." }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const parsed = updateStaffSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed.", issues: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const existing = await db.admin.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Staff member not found." }, { status: 404 });
    }

    const data = parsed.data;

    // ─── Safety Rules ─────────────────────────────────────────────
    // 1. Prevent deactivating self
    if (currentUser.id === id && data.isActive === false) {
      return NextResponse.json(
        { success: false, error: "You cannot deactivate your own Super Admin account." },
        { status: 400 }
      );
    }

    // 2. Prevent demoting self or deactivating the last active SUPER_ADMIN
    if (existing.role === "SUPER_ADMIN") {
      const activeSuperAdmins = await db.admin.count({
        where: { role: "SUPER_ADMIN", isActive: true },
      });

      if (
        activeSuperAdmins <= 1 &&
        ((data.isActive === false && existing.isActive) ||
          (data.role && data.role !== "SUPER_ADMIN"))
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Operation denied. At least one active Super Admin account must remain in the system.",
          },
          { status: 400 }
        );
      }
    }

    // Check unique email if changing email
    if (data.email && data.email.trim().toLowerCase() !== existing.email) {
      const emailConflict = await db.admin.findUnique({
        where: { email: data.email.trim().toLowerCase() },
      });
      if (emailConflict) {
        return NextResponse.json(
          { success: false, error: `Email "${data.email}" is already in use by another account.` },
          { status: 409 }
        );
      }
    }

    // Hash password if provided
    let passwordHash: string | undefined = undefined;
    if (data.password && data.password.trim()) {
      passwordHash = await hashPassword(data.password.trim());
    }

    const updated = await db.admin.update({
      where: { id },
      data: {
        ...(data.name && { name: sanitizeInput(data.name.trim()) }),
        ...(data.email && { email: data.email.trim().toLowerCase() }),
        ...(data.role && { role: data.role }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(passwordHash && { passwordHash }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error("PATCH /api/admin/staff/[id] error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to update staff member." },
      { status: 500 }
    );
  }
}

// ─── DELETE /api/admin/staff/[id] ───────────────────────────────────
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await requireRole(["SUPER_ADMIN"]);
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Access denied. Insufficient permissions." }, { status: 403 });
    }

    const { id } = await params;
    const existing = await db.admin.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ success: false, error: "Staff member not found." }, { status: 404 });
    }

    // ─── Safety Rules ─────────────────────────────────────────────
    // 1. Prevent self-deletion
    if (currentUser.id === id) {
      return NextResponse.json(
        { success: false, error: "You cannot delete your own active account." },
        { status: 400 }
      );
    }

    // 2. Prevent deleting the last active SUPER_ADMIN
    if (existing.role === "SUPER_ADMIN" && existing.isActive) {
      const activeSuperAdmins = await db.admin.count({
        where: { role: "SUPER_ADMIN", isActive: true },
      });

      if (activeSuperAdmins <= 1) {
        return NextResponse.json(
          {
            success: false,
            error: "Operation denied. At least one active Super Admin account must remain in the system.",
          },
          { status: 400 }
        );
      }
    }

    await db.admin.delete({ where: { id } });

    return NextResponse.json({ success: true, message: "Staff account deleted successfully." });
  } catch (err) {
    console.error("DELETE /api/admin/staff/[id] error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to delete staff account." },
      { status: 500 }
    );
  }
}
