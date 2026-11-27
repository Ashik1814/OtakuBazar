"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Zap, Clock, Heart, ShoppingCart, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useQuickView, useCart, useWishlist, useNav } from "@/lib/stores";
import { formatCurrency } from "@/lib/mock-data";
import { toast } from "sonner";
import { useState } from "react";

export function QuickViewModal() {
  const { product, close } = useQuickView();
  const add = useCart((s) => s.add);
  const wishlist = useWishlist();
  const setView = useNav((s) => s.setView);
  const [reservation, setReservation] = useState<"FULL" | "DEPOSIT">("DEPOSIT");

  if (!product) return null;
  const isPreOrder = product.status === "PRE_ORDER";
  const finalPrice = product.salePriceMinor ?? product.priceMinor;
  const isWishlisted = wishlist.ids.includes(product.id);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-sm p-4"
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card/95 backdrop-blur-xl"
          >
            <button
              onClick={close}
              className="absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-full bg-background/80 backdrop-blur hover:bg-background"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>

            <div className="grid md:grid-cols-2 max-h-[85vh] overflow-y-auto">
              {/* Image */}
              <div className="relative aspect-square md:aspect-auto bg-surface-2 grid-bg">
                <img
                  src={product.imageUrl}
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
                </div>
              </div>

              {/* Details */}
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-widest font-bold text-neon-blue">
                    {product.franchise ?? product.categoryName}
                  </span>
                  <span className="flex items-center gap-1 text-neon-green">
                    <Star className="size-3 fill-current" />
                    {product.rating.toFixed(1)} ({product.ratingCount})
                  </span>
                </div>

                <h2 className="text-xl font-bold leading-tight">{product.title}</h2>

                <p className="text-xs text-muted-foreground">
                  by <button className="text-neon-orange hover:underline">{product.vendorName}</button>
                  {product.character && <> · Character: <span className="text-foreground">{product.character}</span></>}
                </p>

                <p className="text-sm text-muted-foreground line-clamp-3">
                  {product.description}
                </p>

                <Separator />

                {/* Reservation type selector for pre-orders */}
                {isPreOrder ? (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-2">
                      Reservation Type
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setReservation("DEPOSIT")}
                        className={`rounded-lg border p-3 text-left transition-colors ${
                          reservation === "DEPOSIT"
                            ? "border-neon-blue bg-neon-blue/10 glow-blue"
                            : "border-border bg-surface-2 hover:border-neon-blue/50"
                        }`}
                      >
                        <p className="text-xs font-bold text-neon-blue">DEPOSIT</p>
                        <p className="text-base font-bold">
                          {formatCurrency(product.depositMinor ?? product.priceMinor)}
                        </p>
                        <p className="text-[10px] text-muted-foreground">Reserve now, pay rest on release</p>
                      </button>
                      <button
                        onClick={() => setReservation("FULL")}
                        className={`rounded-lg border p-3 text-left transition-colors ${
                          reservation === "FULL"
                            ? "border-neon-orange bg-neon-orange/10 glow-orange"
                            : "border-border bg-surface-2 hover:border-neon-orange/50"
                        }`}
                      >
                        <p className="text-xs font-bold text-neon-orange">FULL PAY</p>
                        <p className="text-base font-bold">{formatCurrency(finalPrice)}</p>
                        <p className="text-[10px] text-muted-foreground">Pay now, locked-in price</p>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-2">
                    {product.salePriceMinor && (
                      <span className="text-sm line-through text-muted-foreground">
                        {formatCurrency(product.priceMinor)}
                      </span>
                    )}
                    <span className="text-2xl font-bold text-neon-orange">
                      {formatCurrency(finalPrice)}
                    </span>
                  </div>
                )}

                {/* Pre-order countdown */}
                {isPreOrder && product.releaseDate && (
                  <CountdownPill target={product.releaseDate} />
                )}

                {/* Stock */}
                {product.status === "IN_STOCK" && (
                  <p className="text-xs text-neon-green flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-neon-green animate-pulse" />
                    In stock · {product.stock} units available
                  </p>
                )}
                {product.status === "BACKORDER" && (
                  <p className="text-xs text-neon-blue flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-neon-blue" />
                    On backorder — ships in 7-14 days
                  </p>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={() => {
                      add(product, 1, isPreOrder ? reservation : "FULL");
                      toast.success(
                        isPreOrder
                          ? (reservation === "DEPOSIT" ? "Deposit added to cart" : "Full payment added")
                          : "Added to cart"
                      );
                      close();
                    }}
                    className="flex-1 bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 glow-orange"
                  >
                    <ShoppingCart className="size-4 mr-2" />
                    {isPreOrder ? "Add to Cart" : "Add to Cart"}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      wishlist.toggle(product.id);
                      toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
                    }}
                    className="border-border hover:border-neon-orange"
                  >
                    <Heart className={`size-4 ${isWishlisted ? "fill-neon-orange text-neon-orange" : ""}`} />
                  </Button>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => { close(); setView("product", product.id); }}
                >
                  <Eye className="size-3.5 mr-1.5" /> View full details
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CountdownPill({ target }: { target: string }) {
  const release = new Date(target).getTime();
  const now = Date.now();
  const diff = Math.max(0, release - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);

  return (
    <div className="rounded-lg border border-neon-blue/40 bg-neon-blue/5 p-3">
      <p className="text-[10px] uppercase tracking-widest text-neon-blue font-bold flex items-center gap-1.5 mb-1">
        <Clock className="size-3" /> Releases In
      </p>
      <div className="flex gap-2 text-center">
        {[
          { label: "Days", value: days },
          { label: "Hours", value: hours },
          { label: "Mins", value: mins },
        ].map((u) => (
          <div key={u.label} className="flex-1 rounded bg-surface-2 py-1.5">
            <p className="text-lg font-bold text-neon-blue tabular-nums">
              {String(u.value).padStart(2, "0")}
            </p>
            <p className="text-[9px] uppercase text-muted-foreground">{u.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
