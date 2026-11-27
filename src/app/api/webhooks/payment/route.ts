import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * POST /api/webhooks/payment
 * Payment gateway webhook handler (Stripe / SSLCommerz / bKash).
 *
 * Verifies the gateway signature (omitted in scaffold), then updates
 * the corresponding Order's paymentStatus and triggers fulfillment.
 *
 * Headers:
 *   X-Gateway: stripe | sslcommerz | bkash | nagad | paypal
 *   X-Signature: <hmac>
 *
 * Body shape varies per gateway; normalized below.
 */
export async function POST(req: NextRequest) {
  const gateway = req.headers.get("x-gateway");
  const signature = req.headers.get("x-signature");

  if (!gateway) {
    return NextResponse.json({ error: "Missing gateway header" }, { status: 400 });
  }

  // In production: verify HMAC signature against gateway secret.
  // Example for Stripe:
  //   const payload = await req.text();
  //   const sig = stripe.webhooks.generateTestHeaderString({ payload, secret });
  //   const event = stripe.webhooks.constructEvent(payload, signature, secret);
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 401 });
  }

  try {
    const body = await req.json();
    // Normalize common fields
    const paymentRef = body.payment_ref ?? body.data?.object?.id ?? body.tran_id;
    const status = (body.status ?? body.data?.object?.status ?? "").toLowerCase();
    const orderCode = body.order_code ?? body.merchant_order_id;

    if (!paymentRef || !orderCode) {
      return NextResponse.json({ error: "Missing payment_ref or order_code" }, { status: 422 });
    }

    const order = await db.order.findUnique({ where: { code: orderCode } });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Map gateway status to internal paymentStatus
    const paymentStatus =
      status === "succeeded" || status === "paid" || status === "VALID" || status === "completed" ? "PAID" :
      status === "refunded" || status === "partial_refund" ? "REFUNDED" :
      status === "pending" ? "UNPAID" :
      "UNPAID";

    const updated = await db.order.update({
      where: { id: order.id },
      data: {
        paymentStatus,
        paymentRef,
        // Auto-advance fulfillment when paid
        status: paymentStatus === "PAID" && order.status === "PENDING" ? "PROCESSING" : order.status,
      },
    });

    // Idempotency: in production, log the raw webhook body for replay protection.
    console.log(`[webhook/payment] ${gateway} ${orderCode} -> ${paymentStatus}`);

    return NextResponse.json({ ok: true, order: { code: orderCode, status: paymentStatus } });
  } catch (err) {
    console.error("[webhook/payment] error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
