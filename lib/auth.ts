import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { AdminRole } from "@prisma/client";
import { db } from "@/lib/db";

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "dragon-up-dev-secret-key-change-in-production"
);

const SESSION_COOKIE = "dragon-up-session";
const SESSION_DURATION = 60 * 60 * 24; // 24 hours in seconds

export interface SessionPayload {
  userId: string;
  email: string;
  role: AdminRole;
  name?: string | null;
}

export async function hashPassword(password: string): Promise<string> {
  const bcrypt = await import("bcryptjs");
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  const bcrypt = await import("bcryptjs");
  return bcrypt.compare(password, hash);
}

export async function createSession(user: SessionPayload): Promise<string> {
  const token = await new SignJWT({
    userId: user.userId,
    email: user.email,
    role: user.role,
    name: user.name || null,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(SECRET);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DURATION,
    path: "/",
  });

  return token;
}

export async function verifySession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, SECRET);
    if (!payload.userId || !payload.role) return null;

    return {
      userId: payload.userId as string,
      email: (payload.email as string) || "",
      role: payload.role as AdminRole,
      name: (payload.name as string) || null,
    };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}

/**
 * Server-side database authentication check.
 * Verifies JWT token and checks if user exists in database and isActive === true.
 */
export async function requireAuth() {
  const session = await verifySession();
  if (!session) return null;

  try {
    const user = await db.admin.findUnique({
      where: { id: session.userId },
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

    if (!user || !user.isActive) return null;
    return user;
  } catch (err) {
    console.error("requireAuth database error:", err);
    return null;
  }
}

/**
 * Server-side database role authorization check.
 * Verifies current user role from database matches allowedRoles.
 */
export async function requireRole(allowedRoles: AdminRole[]) {
  const user = await requireAuth();
  if (!user) return null;

  if (!allowedRoles.includes(user.role)) {
    return null;
  }

  return user;
}
