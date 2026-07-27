import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

// ─── GET /api/admin/enquiries ─────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const user = await requireRole(["SUPER_ADMIN"]);
    if (!user) {
      return NextResponse.json({ success: false, error: "Access denied. Insufficient permissions." }, { status: 403 });
    }

    const enquiries = await db.contactEnquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ success: true, data: enquiries });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch enquiries." }, { status: 500 });
  }
}
