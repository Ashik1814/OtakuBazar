import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * GET /api/vendors?status=PENDING
 * Returns all vendors (admin-only in production).
 *
 * PATCH /api/vendors
 * Body: { vendorId, status, commissionRate? }
 * Updates vendor status (approve / suspend / reject) and optionally
 * overrides commission rate. Admin-only.
 */

export async function GET(req: NextRequest) {
  const role = req.headers.get("x-user-role");
  if (role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const url = new URL(req.url);
  const status = url.searchParams.get("status");

  const vendors = await db.vendor.findMany({
    where: status ? { status } : undefined,
    include: { _count: { select: { products: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ vendors });
}

export async function PATCH(req: NextRequest) {
  const role = req.headers.get("x-user-role");
  if (role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { vendorId, status, commissionRate } = body;
    if (!vendorId || !["PENDING", "APPROVED", "SUSPENDED", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 422 });
    }

    const vendor = await db.vendor.update({
      where: { id: vendorId },
      data: {
        status,
        ...(typeof commissionRate === "number" && commissionRate >= 0 && commissionRate <= 0.5
          ? { commissionRate }
          : {}),
      },
    });
    return NextResponse.json({ vendor });
  } catch (err) {
    console.error("[vendors] PATCH error:", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
