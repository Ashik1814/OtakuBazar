import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

/**
 * POST /api/orders
 * Body:
 *   items: [{ productId, quantity, reservationType }]
 *   shippingAddressId: string
 *   paymentMethod: STRIPE | PAYPAL | SSLCOMMERZ | BKASH | NAGAD
 *   paymentRef: string   (gateway transaction id from client-side charge)
 *   couponCode?: string
 *
 * Side effects:
 *   - Validates stock / status
 *   - Computes totals (subtotal, discount, shipping, tax, total)
 *   - Splits cart by vendor into multiple Order rows (multi-vendor)
 *   - Atomic transaction with order items creation
 *
 * Returns the created order(s) with HTTP 201.
 */
const OrderBody = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().int().min(1),
    reservationType: z.enum(["FULL", "DEPOSIT"]).default("FULL"),
  })).min(1),
  shippingAddressId: z.string(),
  paymentMethod: z.enum(["STRIPE", "PAYPAL", "SSLCOMMERZ", "BKASH", "NAGAD"]),
  paymentRef: z.string().min(4),
  couponCode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  // Auth check (real JWT validation omitted — header-based for demo)
  const userId = req.headers.get("x-user-id");
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = OrderBody.parse(await req.json());

    // Fetch all products in cart with vendor
    const productIds = body.items.map((i) => i.productId);
    const products = await db.product.findMany({
      where: { id: { in: productIds }, deletedAt: null },
      include: { vendor: true },
    });

    if (products.length !== body.items.length) {
      return NextResponse.json({ error: "One or more products unavailable" }, { status: 422 });
    }

    // Validate stock for IN_STOCK items
    for (const item of body.items) {
      const p = products.find((x) => x.id === item.productId)!;
      if (p.status === "IN_STOCK" && p.stock < item.quantity) {
        return NextResponse.json({ error: `Insufficient stock for ${p.title}` }, { status: 422 });
      }
    }

    // Compute totals
    const subtotal = body.items.reduce((s, i) => {
      const p = products.find((x) => x.id === i.productId)!;
      const unit = i.reservationType === "DEPOSIT"
        ? (p.depositMinor ?? p.priceMinor)
        : (p.salePriceMinor ?? p.priceMinor);
      return s + unit * i.quantity;
    }, 0);

    const discount = 0; // coupon logic lives in /api/coupons/validate
    const shipping = subtotal >= 100000 ? 0 : 12000;
    const tax = Math.round(subtotal * 0.05);
    const total = Math.max(0, subtotal - discount + shipping + tax);

    // Group items by vendor — multi-vendor cart splits into one Order per vendor
    const byVendor = new Map<string, typeof body.items>();
    for (const item of body.items) {
      const p = products.find((x) => x.id === item.productId)!;
      const vId = p.vendorId;
      if (!byVendor.has(vId)) byVendor.set(vId, []);
      byVendor.get(vId)!.push(item);
    }

    // Create one Order per vendor in a transaction
    const orders = await db.$transaction(
      Array.from(byVendor.entries()).map(([vendorId, items]) =>
        db.order.create({
          data: {
            code: "OTK-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
            userId,
            vendorId,
            shipAddressId: body.shippingAddressId,
            subtotalMinor: items.reduce((s, i) => {
              const p = products.find((x) => x.id === i.productId)!;
              const unit = i.reservationType === "DEPOSIT"
                ? (p.depositMinor ?? p.priceMinor)
                : (p.salePriceMinor ?? p.priceMinor);
              return s + unit * i.quantity;
            }, 0),
            shippingMinor: Math.round(shipping / byVendor.size),
            taxMinor: Math.round(tax / byVendor.size),
            totalMinor: Math.round(total / byVendor.size),
            discountMinor: Math.round(discount / byVendor.size),
            paymentMethod: body.paymentMethod,
            paymentRef: body.paymentRef,
            paymentStatus: "PAID",
            status: "PROCESSING",
            items: {
              create: items.map((i) => {
                const p = products.find((x) => x.id === i.productId)!;
                return {
                  productId: p.id,
                  title: p.title,
                  priceMinor: i.reservationType === "DEPOSIT"
                    ? (p.depositMinor ?? p.priceMinor)
                    : (p.salePriceMinor ?? p.priceMinor),
                  quantity: i.quantity,
                  reservationType: i.reservationType,
                  imageUrl: p.imageUrl,
                  vendorId: p.vendorId,
                };
              }),
            },
          },
          include: { items: true },
        })
      )
    );

    return NextResponse.json({ orders }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: err.issues }, { status: 422 });
    }
    console.error("[orders] POST error:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

/**
 * GET /api/orders?status=PROCESSING
 * Returns the authenticated user's orders.
 */
export async function GET(req: NextRequest) {
  const userId = req.headers.get("x-user-id");
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const status = url.searchParams.get("status");

  const orders = await db.order.findMany({
    where: { userId, ...(status ? { status } : {}) },
    include: { items: true, vendor: { select: { shopName: true } } },
    orderBy: { placedAt: "desc" },
  });

  return NextResponse.json({ orders });
}
