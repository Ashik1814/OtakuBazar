"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Star, Heart, ShoppingCart, Zap, Clock, ShieldCheck, Truck,
  Tag, ChevronRight, Store, MessageCircle, ThumbsUp, ArrowLeft,
  Package, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ProductCard } from "@/components/product-card";
import { CountdownTimer } from "@/components/countdown-timer";
import { useNav, useCart, useWishlist, useAuth, useFilters } from "@/lib/stores";
import { PRODUCTS, VENDORS, formatCurrency, formatNumber } from "@/lib/mock-data";
import { toast } from "sonner";

export function ProductDetail({ productId }: { productId: string }) {
  const product = PRODUCTS.find((p) => p.id === productId);
  const filters = useFilters();
  const setView = useNav((s) => s.setView);
  const add = useCart((s) => s.add);
  const wishlist = useWishlist();
  const { user, openAuth } = useAuth();

  const [activeImg, setActiveImg] = useState(0);
  const [reservation, setReservation] = useState<"FULL" | "DEPOSIT">("DEPOSIT");
  const [qty, setQty] = useState(1);
  const [inquiry, setInquiry] = useState("");

  if (!product) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-lg font-bold">Product not found</p>
        <Button onClick={() => setView("catalog")} className="mt-4">Back to catalog</Button>
      </div>
    );
  }

  const vendor = VENDORS.find((v) => v.id === product.vendorId);
  const gallery = [product.imageUrl, ...(product.gallery ?? [])];
  const isPreOrder = product.status === "PRE_ORDER";
  const onSale = product.salePriceMinor !== undefined;
  const finalPrice = onSale ? product.salePriceMinor! : product.priceMinor;
  const isWishlisted = wishlist.ids.includes(product.id);

  const related = PRODUCTS
    .filter((p) =>
      p.id !== product.id &&
      (p.franchise === product.franchise || p.category === product.category)
    )
    .slice(0, 4);

  const submitInquiry = () => {
    if (!user) { openAuth("login"); return; }
    if (!inquiry.trim()) return;
    toast.success("Inquiry sent to vendor! They'll respond within 24h.");
    setInquiry("");
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6">
      {/* Breadcrumb */}
      <div className="text-xs text-muted-foreground flex items-center gap-1 mb-4 flex-wrap">
        <button onClick={() => setView("home")} className="hover:text-foreground">Home</button>
        <ChevronRight className="size-3" />
        <button onClick={() => setView("catalog")} className="hover:text-foreground">Catalog</button>
        <ChevronRight className="size-3" />
        <button
          onClick={() => { filters.set({ categories: [product.category] }); setView("catalog"); }}
          className="hover:text-foreground"
        >
          {product.categoryName}
        </button>
        <ChevronRight className="size-3" />
        <span className="text-foreground truncate">{product.title}</span>
      </div>

      <Button
        variant="ghost" size="sm"
        onClick={() => setView("catalog")}
        className="mb-4 -ml-2"
      >
        <ArrowLeft className="size-4 mr-1.5" /> Back to catalog
      </Button>

      {/* Main */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Gallery */}
        <div className="space-y-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface-2 grid-bg"
          >
            <img
              src={gallery[activeImg]}
              alt={product.title}
              className="size-full object-cover"
            />
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {product.isLimited && (
                <Badge className="bg-neon-orange text-white border-0 animate-pulse-neon">
                  <Zap className="size-3 mr-1 fill-white" /> LIMITED EDITION
                </Badge>
              )}
              {isPreOrder && (
                <Badge className="bg-neon-blue text-black border-0">
                  <Clock className="size-3 mr-1" /> PRE-ORDER
                </Badge>
              )}
              {onSale && (
                <Badge className="bg-neon-green text-black border-0">
                  {Math.round((1 - product.salePriceMinor! / product.priceMinor) * 100)}% OFF
                </Badge>
              )}
            </div>
            <div className="absolute bottom-3 right-3 rounded-md bg-background/80 backdrop-blur px-2 py-1 text-[10px] text-muted-foreground">
              {activeImg + 1} / {gallery.length}
            </div>
          </motion.div>
          {gallery.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {gallery.map((g, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`aspect-square overflow-hidden rounded-md border-2 transition-colors ${
                    activeImg === i ? "border-neon-orange" : "border-border"
                  }`}
                >
                  <img src={g} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="uppercase tracking-widest font-bold text-neon-blue">
              {product.franchise ?? product.categoryName}
            </span>
            <span className="flex items-center gap-1 text-neon-green">
              <Star className="size-3 fill-current" />
              <span className="font-bold">{product.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">({product.ratingCount} reviews)</span>
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-black leading-tight">{product.title}</h1>

          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">by</span>
            <button
              onClick={() => setView("vendor-shop", vendor?.id)}
              className="flex items-center gap-1.5 text-neon-orange hover:underline"
            >
              <Store className="size-3.5" />
              {product.vendorName}
            </button>
            {vendor && (
              <Badge className="bg-neon-green/20 text-neon-green border-0 ml-2">
                <Star className="size-2.5 fill-current mr-0.5" /> {vendor.rating} vendor
              </Badge>
            )}
          </div>

          {product.character && (
            <p className="text-sm">
              <span className="text-muted-foreground">Character: </span>
              <span className="font-semibold">{product.character}</span>
            </p>
          )}

          {/* Price block */}
          <div className="rounded-xl border border-border bg-surface-2 p-4">
            {isPreOrder ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-neon-blue mb-2">
                  Choose Reservation
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setReservation("DEPOSIT")}
                    className={`rounded-lg border p-3 text-left transition-all ${
                      reservation === "DEPOSIT"
                        ? "border-neon-blue bg-neon-blue/10 glow-blue"
                        : "border-border hover:border-neon-blue/50"
                    }`}
                  >
                    <p className="text-xs font-bold text-neon-blue">DEPOSIT</p>
                    <p className="text-xl font-bold">
                      {formatCurrency(product.depositMinor ?? product.priceMinor)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">Reserve now</p>
                  </button>
                  <button
                    onClick={() => setReservation("FULL")}
                    className={`rounded-lg border p-3 text-left transition-all ${
                      reservation === "FULL"
                        ? "border-neon-orange bg-neon-orange/10 glow-orange"
                        : "border-border hover:border-neon-orange/50"
                    }`}
                  >
                    <p className="text-xs font-bold text-neon-orange">FULL PAY</p>
                    <p className="text-xl font-bold">{formatCurrency(finalPrice)}</p>
                    <p className="text-[10px] text-muted-foreground">Locked-in price</p>
                  </button>
                </div>
                <div className="mt-3">
                  <p className="text-[10px] uppercase tracking-widest text-neon-blue font-bold flex items-center gap-1.5 mb-2">
                    <Clock className="size-3" /> Releases In
                  </p>
                  <CountdownTimer target={product.releaseDate!} />
                </div>
              </div>
            ) : (
              <div className="flex items-baseline gap-2">
                {onSale && (
                  <span className="text-sm line-through text-muted-foreground">
                    {formatCurrency(product.priceMinor)}
                  </span>
                )}
                <span className="text-3xl font-bold text-neon-orange">
                  {formatCurrency(finalPrice)}
                </span>
                {onSale && (
                  <Badge className="bg-neon-green text-black border-0">
                    Save {formatCurrency(product.priceMinor - finalPrice)}
                  </Badge>
                )}
              </div>
            )}

            {/* Quantity + actions */}
            <div className="mt-4 flex gap-2 items-center">
              <div className="flex items-center rounded-md border border-border bg-background">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="grid size-10 place-items-center hover:bg-muted"
                >−</button>
                <span className="w-12 text-center font-medium">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="grid size-10 place-items-center hover:bg-muted"
                >+</button>
              </div>
              <Button
                className="flex-1 bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 glow-orange h-10"
                onClick={() => {
                  add(product, qty, isPreOrder ? reservation : "FULL");
                  toast.success(
                    isPreOrder
                      ? reservation === "DEPOSIT"
                        ? "Deposit added — reserve your copy now!"
                        : "Full payment added — locked in!"
                      : "Added to cart"
                  );
                }}
                disabled={product.status === "DISCONTINUED"}
              >
                <ShoppingCart className="size-4 mr-2" />
                {isPreOrder
                  ? reservation === "DEPOSIT"
                    ? "Reserve with Deposit"
                    : "Pre-Order (Full Pay)"
                  : "Add to Cart"}
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 border-border hover:border-neon-orange"
                onClick={() => {
                  wishlist.toggle(product.id);
                  toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
                }}
              >
                <Heart className={`size-4 ${isWishlisted ? "fill-neon-orange text-neon-orange" : ""}`} />
              </Button>
            </div>

            {/* Trust badges */}
            <div className="mt-4 grid grid-cols-3 gap-2 text-[10px] text-center text-muted-foreground">
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="size-4 text-neon-green" /> Authentic
              </div>
              <div className="flex flex-col items-center gap-1">
                <Truck className="size-4 text-neon-blue" /> Fast Ship
              </div>
              <div className="flex flex-col items-center gap-1">
                <RefreshCw className="size-4 text-neon-orange" /> 7-Day Returns
              </div>
            </div>
          </div>

          {/* Stock / availability */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-lg border border-border bg-surface-2 p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Availability</p>
              {product.status === "IN_STOCK" && (
                <p className="font-semibold text-neon-green flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-neon-green animate-pulse" /> In Stock
                </p>
              )}
              {isPreOrder && (
                <p className="font-semibold text-neon-blue flex items-center gap-1.5">
                  <Clock className="size-3" /> Pre-Order
                </p>
              )}
              {product.status === "BACKORDER" && (
                <p className="font-semibold text-neon-violet">Backorder</p>
              )}
            </div>
            <div className="rounded-lg border border-border bg-surface-2 p-3">
              <p className="text-[10px] uppercase text-muted-foreground">SKU</p>
              <p className="font-mono text-xs">{product.sku}</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-2 p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Sold</p>
              <p className="font-semibold">{formatNumber(product.soldCount)} units</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-2 p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Views</p>
              <p className="font-semibold">{formatNumber(product.viewCount)}</p>
            </div>
          </div>

          {/* Tabs: description / specs / reviews / inquiry */}
          <Tabs defaultValue="desc" className="mt-2">
            <TabsList className="grid w-full grid-cols-4 bg-surface-2">
              <TabsTrigger value="desc">Details</TabsTrigger>
              <TabsTrigger value="specs">Specs</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
              <TabsTrigger value="inquiry">Ask</TabsTrigger>
            </TabsList>

            <TabsContent value="desc" className="mt-3">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
              {product.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {product.tags.map((t) => (
                    <Badge key={t} variant="secondary" className="bg-surface-2 text-muted-foreground">
                      <Tag className="size-2.5 mr-1" /> {t}
                    </Badge>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="specs" className="mt-3">
              <div className="rounded-lg border border-border divide-y divide-border">
                {[
                  ["Vendor", product.vendorName],
                  ["Category", product.categoryName],
                  ["Sub-category", product.subCategory ?? "—"],
                  ["Franchise", product.franchise ?? "—"],
                  ["Character", product.character ?? "—"],
                  ["Currency", product.currency],
                  ["Stock", `${product.stock} units`],
                  ["Status", product.status],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-2 px-3 py-2 text-sm">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-3 space-y-3">
              {[
                { name: "Rahim K.", rating: 5, body: "Sculpt quality is unreal. Better than the promo photos. Will buy from this vendor again.", date: "2026-11-08" },
                { name: "Sadia A.", rating: 5, body: "Packaging was secure and the figure arrived flawless. The neon glow base is a chef's kiss detail.", date: "2026-11-05" },
                { name: "Tanvir H.", rating: 4, body: "Beautiful figure but shipping took 9 days. Quality makes up for it.", date: "2026-10-29" },
              ].map((r, i) => (
                <div key={i} className="rounded-lg border border-border bg-surface-2 p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-neon-orange to-neon-blue text-white text-xs font-bold">
                        {r.name.slice(0, 1)}
                      </div>
                      <span className="text-sm font-medium">{r.name}</span>
                      <span className="flex text-neon-green">
                        {Array.from({ length: r.rating }).map((_, j) => (
                          <Star key={j} className="size-2.5 fill-current" />
                        ))}
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{r.date}</span>
                  </div>
                  <p className="text-sm mt-2">{r.body}</p>
                  <div className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground">
                    <button className="flex items-center gap-1 hover:text-neon-blue">
                      <ThumbsUp className="size-3" /> Helpful
                    </button>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="inquiry" className="mt-3 space-y-3">
              <p className="text-sm text-muted-foreground">
                Have a question about this product? Ask the vendor directly.
              </p>
              <Textarea
                value={inquiry}
                onChange={(e) => setInquiry(e.target.value)}
                placeholder="e.g. Is the base detachable? Does it come with the original box?"
                rows={3}
                className="bg-surface-2"
              />
              <Button
                onClick={submitInquiry}
                className="bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90"
              >
                <MessageCircle className="size-4 mr-2" /> Send Inquiry
              </Button>
              {!user && (
                <p className="text-xs text-muted-foreground">
                  You'll need to sign in to send an inquiry.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <div className="flex items-center gap-3 mb-4">
            <Package className="size-5 text-neon-orange" />
            <h2 className="text-xl font-black">You might also like</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
