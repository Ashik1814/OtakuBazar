import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

/**
 * GET /api/products
 * Query params:
 *   q           - full-text search on title/franchise/character/tags
 *   category    - category slug
 *   franchise   - franchise name
 *   status      - IN_STOCK | PRE_ORDER | BACKORDER | DISCONTINUED
 *   sort        - popular | newest | price-asc | price-desc | rating
 *   min, max    - price range (minor units)
 *   limit       - default 24, max 100
 *   offset      - default 0
 *
 * Response: { items, total, hasMore }
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").toLowerCase();
  const category = url.searchParams.get("category");
  const franchise = url.searchParams.get("franchise");
  const status = url.searchParams.get("status");
  const sort = url.searchParams.get("sort") ?? "popular";
  const min = url.searchParams.get("min");
  const max = url.searchParams.get("max");
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "24", 10), 100);
  const offset = Math.max(parseInt(url.searchParams.get("offset") ?? "0", 10), 0);

  const where: Record<string, unknown> = { deletedAt: null };
  if (category) where.categoryId = category;
  if (franchise) where.franchiseId = franchise;
  if (status) where.status = status;
  if (min || max) {
    where.priceMinor = {
      gte: min ? parseInt(min, 10) : undefined,
      lte: max ? parseInt(max, 10) : undefined,
    };
  }
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { character: { contains: q } },
      { tags: { contains: q } },
    ];
  }

  const orderBy: Record<string, "asc" | "desc"> =
    sort === "price-asc"  ? { priceMinor: "asc"  } :
    sort === "price-desc" ? { priceMinor: "desc" } :
    sort === "rating"     ? { rating: "desc"     } :
    sort === "newest"     ? { createdAt: "desc"  } :
                            { ratingCount: "desc" };

  try {
    const [items, total] = await Promise.all([
      db.product.findMany({
        where,
        orderBy,
        take: limit,
        skip: offset,
        include: { vendor: { select: { shopName: true } } },
      }),
      db.product.count({ where }),
    ]);

    return NextResponse.json({
      items,
      total,
      hasMore: offset + limit < total,
    });
  } catch (err) {
    console.error("[products] GET error:", err);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

/**
 * POST /api/products — create a new product listing (SELLER/ADMIN only).
 * In production, the auth role is read from the verified JWT, not a header.
 */
const CreateBody = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(2000),
  categoryId: z.string(),
  franchiseId: z.string().optional(),
  character: z.string().optional(),
  priceMinor: z.number().int().positive(),
  salePriceMinor: z.number().int().positive().optional(),
  stock: z.number().int().min(0),
  sku: z.string(),
  status: z.enum(["IN_STOCK", "PRE_ORDER", "BACKORDER", "DISCONTINUED"]).default("IN_STOCK"),
  releaseDate: z.string().optional(),
  depositMinor: z.number().int().positive().optional(),
  tags: z.array(z.string()).default([]),
  imageUrl: z.string().url(),
  isLimited: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const authRole = req.headers.get("x-user-role");
  if (authRole !== "SELLER" && authRole !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  // Vendor context: sellers create on behalf of their store; admins must supply a vendorId.
  const vendorId = req.headers.get("x-user-vendor-id");
  if (!vendorId) {
    return NextResponse.json({ error: "Vendor context required" }, { status: 403 });
  }

  try {
    const body = CreateBody.parse(await req.json());
    const slug = body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 80) +
      "-" + Math.random().toString(36).slice(2, 6);

    const product = await db.product.create({
      data: {
        ...body,
        slug,
        vendorId,
        tags: body.tags.join("|"),
        images: body.imageUrl,
        releaseDate: body.releaseDate ? new Date(body.releaseDate) : null,
      },
    });
    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: err.issues }, { status: 422 });
    }
    console.error("[products] POST error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
