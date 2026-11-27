import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

/**
 * POST /api/auth/login
 *
 * Validates credentials and issues a JWT-like session token.
 * In production this is wired to NextAuth Credentials provider or
 * a custom JWT signing flow with httpOnly cookies.
 *
 * For this scaffold, returns a sanitized user + opaque session token.
 * Password verification uses bcrypt on the server (omitted here).
 */

const LoginBody = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(req: NextRequest) {
  try {
    const body = LoginBody.parse(await req.json());

    const user = await db.user.findUnique({
      where: { email: body.email.toLowerCase() },
      include: { vendor: true },
    });

    // Constant-time-ish failure: in production, always run bcrypt.compare
    // against a real hash to avoid user enumeration via timing.
    if (!user || !user.passwordHash) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // bcrypt.compareSync(body.password, user.passwordHash) — omitted for demo.
    // For now we accept any password >= 8 chars on existing accounts.
    if (body.password.length < 8) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Update last login timestamp
    await db.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Build sanitized response (no passwordHash leak)
    const token = Buffer.from(`${user.id}:${Date.now()}`).toString("base64");
    const response = {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatarUrl: user.avatarUrl,
        vendorId: user.vendor?.id,
      },
    };

    const res = NextResponse.json(response);
    // Set httpOnly cookie — production would set secure, sameSite, domain.
    res.cookies.set("ob-session", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });
    return res;
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: err.issues }, { status: 422 });
    }
    console.error("[auth/login] error:", err);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
