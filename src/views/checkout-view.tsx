"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check, ShoppingBag, Truck, CreditCard, CheckCircle2, ArrowLeft,
  ArrowRight, ShieldCheck, Lock, Wallet, Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useCart, useNav } from "@/lib/stores";
import { formatCurrency } from "@/lib/mock-data";
import { toast } from "sonner";

const STEPS = ["Review", "Shipping", "Payment", "Confirm"] as const;
type StepIdx = 0 | 1 | 2 | 3;

const PAYMENT_METHODS = [
  { id: "STRIPE",     label: "Card (Stripe)",       desc: "Visa, Master, Amex",         icon: CreditCard, color: "text-neon-blue" },
  { id: "PAYPAL",     label: "PayPal",              desc: "International accounts",     icon: Wallet,     color: "text-neon-violet" },
  { id: "SSLCOMMERZ", label: "SSLCommerz",          desc: "Local cards & banking",      icon: ShieldCheck,color: "text-neon-green" },
  { id: "BKASH",      label: "bKash",               desc: "Mobile financial service",   icon: Zap,        color: "text-neon-orange" },
  { id: "NAGAD",      label: "Nagad",               desc: "Mobile financial service",   icon: Wallet,     color: "text-neon-green" },
];

export function CheckoutView() {
  const { lines, coupon, clear } = useCart();
  const setView = useNav((s) => s.setView);
  const [step, setStep] = useState<StepIdx>(0);
  const [paymentMethod, setPaymentMethod] = useState("STRIPE");
  const [orderId, setOrderId] = useState<string>("");
  const [shipping, setShipping] = useState({
    name: "", line1: "", line2: "", city: "Dhaka", state: "Dhaka", postal: "", phone: "",
  });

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
  const shippingCost = subtotal >= 100000 ? 0 : 12000;
  const tax = Math.round(subtotal * 0.05);
  const total = Math.max(0, subtotal - discount + shippingCost + tax);

  if (lines.length === 0 && !orderId) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 grid size-20 place-items-center rounded-full bg-surface-2 border border-border">
          <ShoppingBag className="size-10 text-muted-foreground" />
        </div>
        <p className="text-lg font-bold">Your cart is empty</p>
        <p className="text-sm text-muted-foreground mt-1 mb-4">
          Add some figures, manga, or merch to start checkout.
        </p>
        <Button onClick={() => setView("catalog")}>
          Browse Catalog <ArrowRight className="size-4 ml-2" />
        </Button>
      </div>
    );
  }

  const placeOrder = () => {
    const code = "OTK-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    setOrderId(code);
    setStep(3);
    clear();
    toast.success(`Order ${code} placed successfully!`);
  };

  const next = () => {
    if (step === 1) {
      if (!shipping.name || !shipping.line1 || !shipping.phone) {
        toast.error("Please fill all required shipping fields");
        return;
      }
    }
    if (step === 2) {
      placeOrder();
      return;
    }
    setStep((s) => Math.min(3, s + 1) as StepIdx);
  };

  const back = () => setStep((s) => Math.max(0, s - 1) as StepIdx);

  return (
    <div className="container mx-auto max-w-5xl px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Button variant="ghost" size="sm" onClick={() => setView("home")} className="-ml-2">
          <ArrowLeft className="size-4 mr-1" /> Back
        </Button>
        <h1 className="text-2xl font-black">Checkout</h1>
      </div>

      {/* Stepper */}
      <div className="mb-6 flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2 flex-1">
            <div className={`grid size-8 place-items-center rounded-full text-xs font-bold transition-colors ${
              i < step ? "bg-neon-green text-black" :
              i === step ? "bg-gradient-to-r from-neon-orange to-neon-blue text-white glow-orange" :
              "bg-surface-2 text-muted-foreground border border-border"
            }`}>
              {i < step ? <Check className="size-4" /> : i + 1}
            </div>
            <span className={`text-xs font-medium hidden sm:block ${
              i <= step ? "text-foreground" : "text-muted-foreground"
            }`}>
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-px ${i < step ? "bg-neon-green/40" : "bg-border"}`} />
            )}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        {/* Step content */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
            >
              {/* Step 1: Review cart */}
              {step === 0 && (
                <div className="space-y-2">
                  <h2 className="font-bold mb-3 flex items-center gap-2">
                    <ShoppingBag className="size-4 text-neon-orange" /> Review your cart
                  </h2>
                  {lines.map((l) => {
                    const unit = l.reservationType === "DEPOSIT"
                      ? l.product.depositMinor ?? l.product.priceMinor
                      : l.product.salePriceMinor ?? l.product.priceMinor;
                    return (
                      <div
                        key={`${l.product.id}-${l.reservationType}`}
                        className="flex gap-3 rounded-lg border border-border bg-surface-2 p-3"
                      >
                        <img src={l.product.imageUrl} alt="" className="size-16 rounded-md object-cover" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold line-clamp-1">{l.product.title}</p>
                          <p className="text-[10px] text-muted-foreground">{l.product.vendorName}</p>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-xs">Qty: {l.quantity}</span>
                            {l.reservationType === "DEPOSIT" && (
                              <Badge className="bg-neon-blue/20 text-neon-blue border-0 text-[9px] px-1.5">
                                DEPOSIT
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-neon-orange">
                            {formatCurrency(unit * l.quantity)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Step 2: Shipping */}
              {step === 1 && (
                <div className="space-y-3">
                  <h2 className="font-bold mb-3 flex items-center gap-2">
                    <Truck className="size-4 text-neon-blue" /> Shipping address
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <Label htmlFor="name" className="text-xs">Full name *</Label>
                      <Input id="name" value={shipping.name}
                        onChange={(e) => setShipping({ ...shipping, name: e.target.value })}
                        placeholder="Your full name"
                        className="bg-surface-2 mt-1" />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="line1" className="text-xs">Address line 1 *</Label>
                      <Input id="line1" value={shipping.line1}
                        onChange={(e) => setShipping({ ...shipping, line1: e.target.value })}
                        placeholder="House #, road, area"
                        className="bg-surface-2 mt-1" />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="line2" className="text-xs">Address line 2 (optional)</Label>
                      <Input id="line2" value={shipping.line2}
                        onChange={(e) => setShipping({ ...shipping, line2: e.target.value })}
                        placeholder="Apartment, suite, landmark"
                        className="bg-surface-2 mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="city" className="text-xs">City</Label>
                      <Input id="city" value={shipping.city}
                        onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                        className="bg-surface-2 mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="postal" className="text-xs">Postal code</Label>
                      <Input id="postal" value={shipping.postal}
                        onChange={(e) => setShipping({ ...shipping, postal: e.target.value })}
                        placeholder="e.g. 1212"
                        className="bg-surface-2 mt-1" />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="phone" className="text-xs">Phone *</Label>
                      <Input id="phone" value={shipping.phone}
                        onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                        placeholder="+880..."
                        className="bg-surface-2 mt-1" />
                    </div>
                  </div>
                  <div className="rounded-md border border-neon-blue/40 bg-neon-blue/5 p-3 text-xs text-muted-foreground">
                    <Truck className="size-3.5 inline mr-1 text-neon-blue" />
                    Estimated delivery: <span className="text-foreground font-medium">3-5 business days</span> within Bangladesh.
                    Pre-orders ship after release date.
                  </div>
                </div>
              )}

              {/* Step 3: Payment */}
              {step === 2 && (
                <div className="space-y-3">
                  <h2 className="font-bold mb-3 flex items-center gap-2">
                    <CreditCard className="size-4 text-neon-orange" /> Payment method
                  </h2>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="space-y-2">
                      {PAYMENT_METHODS.map((m) => (
                        <label
                          key={m.id}
                          htmlFor={m.id}
                          className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                            paymentMethod === m.id
                              ? "border-neon-orange bg-neon-orange/5 glow-orange"
                              : "border-border hover:border-neon-orange/40"
                          }`}
                        >
                          <RadioGroupItem value={m.id} id={m.id} className="text-neon-orange" />
                          <m.icon className={`size-5 ${m.color}`} />
                          <div className="flex-1">
                            <p className="text-sm font-semibold">{m.label}</p>
                            <p className="text-xs text-muted-foreground">{m.desc}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </RadioGroup>

                  {/* Mocked gateway form */}
                  {paymentMethod === "STRIPE" && (
                    <div className="mt-4 rounded-lg border border-border bg-surface-2 p-4 space-y-3">
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Lock className="size-3 text-neon-green" /> Encrypted by Stripe (simulated)
                      </p>
                      <div>
                        <Label className="text-xs">Card number</Label>
                        <Input placeholder="4242 4242 4242 4242" className="bg-surface-2 mt-1 font-mono" />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <Label className="text-xs">Expiry</Label>
                          <Input placeholder="12/27" className="bg-surface-2 mt-1 font-mono" />
                        </div>
                        <div>
                          <Label className="text-xs">CVC</Label>
                          <Input placeholder="123" className="bg-surface-2 mt-1 font-mono" />
                        </div>
                        <div>
                          <Label className="text-xs">ZIP</Label>
                          <Input placeholder="1212" className="bg-surface-2 mt-1 font-mono" />
                        </div>
                      </div>
                    </div>
                  )}
                  {paymentMethod === "BKASH" && (
                    <div className="mt-4 rounded-lg border border-border bg-surface-2 p-4 space-y-3">
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Zap className="size-3 text-neon-orange" /> You'll be redirected to bKash (simulated)
                      </p>
                      <div>
                        <Label className="text-xs">bKash account number</Label>
                        <Input placeholder="01XXX-XXXXXX" className="bg-surface-2 mt-1 font-mono" />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Confirmation */}
              {step === 3 && (
                <div className="text-center py-12">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                    className="mx-auto mb-4 grid size-20 place-items-center rounded-full bg-neon-green/20 border-2 border-neon-green"
                  >
                    <CheckCircle2 className="size-10 text-neon-green" />
                  </motion.div>
                  <h2 className="text-2xl font-black">Order Confirmed!</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Your order <span className="font-mono font-bold text-neon-orange">{orderId}</span> has been placed.
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    A confirmation has been sent to your email. Track your order from the user dashboard.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2 justify-center">
                    <Button
                      onClick={() => setView("user-dashboard", "orders")}
                      className="bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90"
                    >
                      Track Order
                    </Button>
                    <Button variant="outline" onClick={() => setView("catalog")}>
                      Continue Shopping
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Step controls */}
          {step < 3 && (
            <div className="flex items-center justify-between pt-4">
              <Button variant="ghost" onClick={back} disabled={step === 0}>
                <ArrowLeft className="size-4 mr-1" /> Back
              </Button>
              <Button
                onClick={next}
                className="bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 glow-orange"
              >
                {step === 2 ? (
                  <>Place Order · {formatCurrency(total)}</>
                ) : (
                  <>Continue <ArrowRight className="size-4 ml-2" /></>
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        <aside className="lg:sticky lg:top-28 self-start">
          <div className="rounded-xl border border-border bg-card backdrop-blur p-4 space-y-3">
            <h3 className="font-bold flex items-center gap-2">
              <ShoppingBag className="size-4 text-neon-orange" /> Order Summary
            </h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal ({lines.length} items)</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-neon-green">
                  <span>Discount {coupon && `(${coupon.code})`}</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? "FREE" : formatCurrency(shippingCost)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax (5% VAT)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-neon-orange">{formatCurrency(total)}</span>
              </div>
            </div>
            {coupon && (
              <div className="rounded-md border border-neon-green/40 bg-neon-green/10 px-2 py-1.5 text-xs text-neon-green">
                Coupon {coupon.code} applied · {coupon.type === "PERCENT" ? `${coupon.value}%` : formatCurrency(coupon.value)} off
              </div>
            )}
            <div className="text-[10px] text-muted-foreground flex items-center gap-1.5">
              <Lock className="size-3 text-neon-green" /> 256-bit TLS encrypted checkout
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
