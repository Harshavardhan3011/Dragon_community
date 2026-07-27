import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole, hashPassword } from "@/lib/auth";
import { sanitizeInput } from "@/lib/utils";

const createStaffSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address").max(150),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  role: z.enum(["SUPER_ADMIN", "CONTENT_MANAGER", "GUILD_MANAGER"]),
  isActive: z.boolean().default(true),
});

// ─── GET /api/admin/staff ───────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const currentUser = await requireRole(["SUPER_ADMIN"]);
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Access denied. Insufficient permissions." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "all";
    const status = searchParams.get("status") || "all";

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ];
    }

    if (role !== "all") {
      where.role = role;
    }

    if (status === "active") {
      where.isActive = true;
    } else if (status === "inactive") {
      where.isActive = false;
    }

    const staffList = await db.admin.findMany({
      where,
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
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      success: true,
      data: staffList,
      currentUserId: currentUser.id,
    });
  } catch (err) {
    console.error("GET /api/admin/staff error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch staff accounts." },
      { status: 500 }
    );
  }
}

// ─── POST /api/admin/staff ──────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const currentUser = await requireRole(["SUPER_ADMIN"]);
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Access denied. Insufficient permissions." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = createStaffSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed.", issues: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { name, email, password, role, isActive } = parsed.data;
    const cleanEmail = email.trim().toLowerCase();

    // Check unique email
    const existing = await db.admin.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: `A staff account with email "${cleanEmail}" already exists.` },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const newStaff = await db.admin.create({
      data: {
        name: sanitizeInput(name.trim()),
        email: cleanEmail,
        passwordHash,
        role,
        isActive,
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

    return NextResponse.json({ success: true, data: newStaff }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/staff error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to create staff account." },
      { status: 500 }
    );
  }
}
