"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart, X, Trash2, Plus, Minus, Tag, ArrowRight,
  Zap, Clock, ShieldCheck, Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useCart, useNav, useAuth } from "@/lib/stores";
import { formatCurrency } from "@/lib/mock-data";
import { useState } from "react";
import { toast } from "sonner";

export function CartDrawer() {
  const { cartOpen, closeCart, lines, setQty, remove, coupon, applyCoupon, removeCoupon, clear } = useCart();
  const setView = useNav((s) => s.setView);
  const { user, openAuth } = useAuth();
  const [promoCode, setPromoCode] = useState("");

  const subtotal = lines.reduce(
    (s, l) =>
      s +
      (l.reservationType === "DEPOSIT"
        ? l.product.depositMinor ?? l.product.priceMinor
        : l.product.salePriceMinor ?? l.product.priceMinor) *
        l.quantity,
    0
  );

  const discount = coupon
    ? coupon.type === "PERCENT"
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value
    : 0;

  const shipping = subtotal >= 100000 ? 0 : 12000;
  const total = Math.max(0, subtotal - discount + shipping);

  const handleCheckout = () => {
    if (!user) {
      closeCart();
      openAuth("login");
      toast.info("Please sign in to checkout");
      return;
    }
    closeCart();
    setView("checkout");
  };

  const handleApplyPromo = () => {
    if (!promoCode.trim()) return;
    const res = applyCoupon(promoCode);
    if (res.ok) {
      toast.success(res.message);
      setPromoCode("");
    } else {
      toast.error(res.message);
    }
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            onClick={closeCart}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md border-l border-border bg-card/95 backdrop-blur-xl flex flex-col"
            role="dialog"
            aria-label="Shopping cart"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border p-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="size-5 text-neon-orange" />
                <h2 className="font-bold">Your Cart</h2>
                <Badge variant="secondary" className="bg-neon-orange/20 text-neon-orange border-0">
                  {lines.reduce((s, l) => s + l.quantity, 0)} items
                </Badge>
              </div>
              <Button variant="ghost" size="icon" onClick={closeCart} className="size-8">
                <X className="size-4" />
              </Button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[calc(100vh-280px)]">
              {lines.length === 0 ? (
                <div className="grid place-items-center h-full text-center p-8">
                  <div>
                    <div className="mx-auto mb-4 grid size-20 place-items-center rounded-full bg-surface-2 border border-border">
                      <ShoppingCart className="size-10 text-muted-foreground" />
                    </div>
                    <p className="font-semibold text-lg">Your cart is empty</p>
                    <p className="text-sm text-muted-foreground mt-1 mb-4">
                      Time to fill it with some figures and manga!
                    </p>
                    <Button
                      onClick={() => { closeCart(); setView("catalog"); }}
                      className="bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90"
                    >
                      Browse Catalog <ArrowRight className="size-4 ml-2" />
                    </Button>
                  </div>
                </div>
              ) : (
                lines.map((line) => {
                  const p = line.product;
                  const unit = line.reservationType === "DEPOSIT"
                    ? p.depositMinor ?? p.priceMinor
                    : p.salePriceMinor ?? p.priceMinor;
                  return (
                    <motion.div
                      key={`${p.id}-${line.reservationType}`}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="group flex gap-3 rounded-lg border border-border/60 bg-surface-2 p-3 hover:border-neon-orange/40 transition-colors"
                    >
                      <div className="size-20 shrink-0 overflow-hidden rounded-md bg-surface">
                        <img src={p.imageUrl} alt={p.title} className="size-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-neon-blue font-semibold">
                          {p.franchise}
                        </p>
                        <h4 className="text-sm font-semibold line-clamp-2">{p.title}</h4>
                        <div className="mt-1 flex items-center gap-1.5">
                          {line.reservationType === "DEPOSIT" && (
                            <Badge className="bg-neon-blue/20 text-neon-blue border-0 text-[9px] px-1.5 py-0">
                              <Clock className="size-2.5 mr-0.5" /> DEPOSIT
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {p.vendorName}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-1 rounded-md border border-border bg-background">
                            <button
                              onClick={() => setQty(p.id, line.quantity - 1)}
                              className="grid size-7 place-items-center hover:bg-muted rounded-l-md"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="size-3" />
                            </button>
                            <span className="w-7 text-center text-sm font-medium">{line.quantity}</span>
                            <button
                              onClick={() => setQty(p.id, line.quantity + 1)}
                              className="grid size-7 place-items-center hover:bg-muted rounded-r-md"
                              aria-label="Increase quantity"
                            >
                              <Plus className="size-3" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-neon-orange">
                              {formatCurrency(unit * line.quantity, p.currency)}
                            </span>
                            <button
                              onClick={() => { remove(p.id); toast.success("Removed from cart"); }}
                              className="text-muted-foreground hover:text-destructive transition-colors"
                              aria-label="Remove item"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {lines.length > 0 && (
              <div className="border-t border-border bg-surface-2 p-4 space-y-3">
                {/* Promo */}
                {coupon ? (
                  <div className="flex items-center justify-between rounded-md border border-neon-green/40 bg-neon-green/10 px-3 py-2 text-xs">
                    <span className="flex items-center gap-1.5 text-neon-green">
                      <Tag className="size-3.5" /> {coupon.code} applied
                    </span>
                    <button onClick={removeCoupon} className="text-muted-foreground hover:text-destructive">
                      <X className="size-3" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Promo code (try OTAKU10)"
                      className="bg-background text-sm h-9"
                    />
                    <Button size="sm" variant="outline" onClick={handleApplyPromo} className="h-9">
                      Apply
                    </Button>
                  </div>
                )}

                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-neon-green">
                      <span>Discount</span>
                      <span>-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? "FREE" : formatCurrency(shipping)}</span>
                  </div>
                  <Separator className="my-1.5" />
                  <div className="flex justify-between text-base font-bold">
                    <span>Total</span>
                    <span className="text-neon-orange">{formatCurrency(total)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[9px] text-muted-foreground">
                  <div className="flex flex-col items-center gap-0.5">
                    <ShieldCheck className="size-3.5 text-neon-green" /> Secure
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <Truck className="size-3.5 text-neon-blue" /> Fast Ship
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <Zap className="size-3.5 text-neon-orange" /> Instant
                  </div>
                </div>

                <Button
                  onClick={handleCheckout}
                  className="w-full bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 glow-orange h-11"
                >
                  Proceed to Checkout <ArrowRight className="size-4 ml-2" />
                </Button>
                <button
                  onClick={() => { clear(); toast.success("Cart cleared"); }}
                  className="w-full text-xs text-muted-foreground hover:text-destructive"
                >
                  Clear cart
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
