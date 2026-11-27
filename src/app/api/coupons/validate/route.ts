import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * POST /api/coupons/validate
 * Body: { code: string, subtotalMinor: number }
 * Returns: { ok, coupon?, message }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code: string = (body.code ?? "").trim().toLowerCase();
    const subtotalMinor: number = Number(body.subtotalMinor ?? 0);

    if (!code) {
      return NextResponse.json({ ok: false, message: "Coupon code required" }, { status: 400 });
    }

    const coupon = await db.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.active) {
      return NextResponse.json({ ok: false, message: "Invalid coupon code" }, { status: 404 });
    }

    const now = new Date();
    if (now < coupon.startsAt) {
      return NextResponse.json({ ok: false, message: "Coupon not yet active" });
    }
    if (coupon.endsAt && now > coupon.endsAt) {
      return NextResponse.json({ ok: false, message: "Coupon expired" });
    }
    if (coupon.maxRedeem > 0 && coupon.redeemed >= coupon.maxRedeem) {
      return NextResponse.json({ ok: false, message: "Coupon redemption limit reached" });
    }
    if (subtotalMinor < coupon.minOrderMinor) {
      return NextResponse.json({
        ok: false,
        message: `Minimum order of ${(coupon.minOrderMinor / 100).toFixed(0)} required`,
      });
    }

    return NextResponse.json({
      ok: true,
      coupon: {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        minOrderMinor: coupon.minOrderMinor,
      },
    });
  } catch (err) {
    console.error("[coupons/validate] error:", err);
    return NextResponse.json({ ok: false, message: "Validation failed" }, { status: 500 });
  }
}
