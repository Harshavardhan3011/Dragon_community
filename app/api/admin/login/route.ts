import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { loginFormSchema } from "@/lib/validations";
import { verifyPassword, createSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = loginFormSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials format." },
        { status: 400 }
      );
    }

    const { email, password } = result.data;

    const admin = await db.admin.findUnique({ where: { email } });
    if (!admin) {
      // Delay to prevent timing attacks
      await new Promise((r) => setTimeout(r, 300));
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!admin.isActive) {
      return NextResponse.json(
        { success: false, error: "Your account is inactive. Please contact a Super Admin." },
        { status: 403 }
      );
    }

    const isValid = await verifyPassword(password, admin.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Update lastLoginAt timestamp gracefully
    try {
      await db.admin.update({
        where: { id: admin.id },
        data: { lastLoginAt: new Date() },
      });
    } catch (e) {
      console.warn("Failed to update lastLoginAt for admin:", admin.id, e);
    }

    await createSession({
      userId: admin.id,
      email: admin.email,
      role: admin.role,
      name: admin.name,
    });

    // Default redirect per role
    let redirectUrl = "/admin/dashboard";
    if (admin.role === "CONTENT_MANAGER") {
      redirectUrl = "/admin/dashboard/content";
    } else if (admin.role === "GUILD_MANAGER") {
      redirectUrl = "/admin/dashboard/guild";
    }

    return NextResponse.json({
      success: true,
      message: "Login successful.",
      redirectUrl,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { success: false, error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
