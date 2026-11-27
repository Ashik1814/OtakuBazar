"use client";

import { motion } from "framer-motion";
import {
  Package, Heart, MapPin, Download, Settings, LogOut, Star,
  Truck, CheckCircle2, Clock, XCircle, Eye, RefreshCw, ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useAuth, useNav, useWishlist, useCart } from "@/lib/stores";
import { MOCK_ORDERS, MOCK_DOWNLOADS, PRODUCTS, formatCurrency, type MockOrder } from "@/lib/mock-data";
import { ProductCard } from "@/components/product-card";
import { toast } from "sonner";

const STATUS_META: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  PENDING:     { label: "Pending",     icon: Clock,         color: "text-neon-blue" },
  PROCESSING:  { label: "Processing",  icon: RefreshCw,     color: "text-neon-violet" },
  SHIPPED:     { label: "Shipped",     icon: Truck,         color: "text-neon-blue" },
  DELIVERED:   { label: "Delivered",   icon: CheckCircle2,  color: "text-neon-green" },
  CANCELLED:   { label: "Cancelled",   icon: XCircle,       color: "text-destructive" },
  REFUNDED:    { label: "Refunded",    icon: RefreshCw,     color: "text-muted-foreground" },
};

export function UserDashboard({ initialTab = "orders" }: { initialTab?: string }) {
  const { user, logout, openAuth } = useAuth();
  const setView = useNav((s) => s.setView);
  const wishlist = useWishlist();
  const addToCart = useCart((s) => s.add);

  if (!user) {
    return (
      <div className="container mx-auto max-w-md px-4 py-20 text-center">
        <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-surface-2 border border-border">
          <Heart className="size-8 text-muted-foreground" />
        </div>
        <p className="text-lg font-bold">Sign in to view your dashboard</p>
        <p className="text-sm text-muted-foreground mt-1 mb-4">
          Track orders, manage your wishlist, and view digital downloads.
        </p>
        <Button onClick={() => openAuth("login")} className="bg-gradient-to-r from-neon-orange to-neon-blue text-white">
          Sign In
        </Button>
      </div>
    );
  }

  const wishlistProducts = PRODUCTS.filter((p) => wishlist.ids.includes(p.id));

  const stats = [
    { label: "Total Orders",     value: MOCK_ORDERS.length, icon: Package, color: "text-neon-orange" },
    { label: "In Transit",       value: MOCK_ORDERS.filter((o) => o.status === "SHIPPED" || o.status === "PROCESSING").length, icon: Truck, color: "text-neon-blue" },
    { label: "Wishlist Items",   value: wishlist.ids.length, icon: Heart, color: "text-neon-green" },
    { label: "Reward Points",    value: "1,240", icon: Star, color: "text-neon-violet" },
  ];

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6">
      {/* Profile header */}
      <Card className="mb-6 overflow-hidden border-border/60 bg-card backdrop-blur">
        <div className="relative h-32 bg-gradient-to-r from-neon-orange/30 via-neon-violet/30 to-neon-blue/30 grid-bg">
          <div className="absolute inset-0 halo-spin opacity-30" />
        </div>
        <CardContent className="p-4 -mt-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
            <Avatar className="size-20 border-4 border-background">
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback className="bg-gradient-to-br from-neon-orange to-neon-blue text-white">
                {user.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-xl font-black">{user.name}</h1>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <div className="mt-1 flex items-center gap-2">
                <Badge className="bg-neon-orange/20 text-neon-orange border-0">
                  {user.role}
                </Badge>
                <Badge variant="outline" className="text-[10px]">
                  Member since 2024
                </Badge>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => { logout(); toast.success("Signed out"); }}>
              <LogOut className="size-3.5 mr-1.5" /> Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {stats.map((s) => (
          <Card key={s.label} className="border-border/60 bg-card hover-glow">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-lg bg-surface-2">
                <s.icon className={`size-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue={initialTab} className="space-y-4">
        <TabsList className="bg-surface-2 grid w-full grid-cols-2 sm:grid-cols-5 h-auto">
          <TabsTrigger value="orders" className="py-2"><Package className="size-3.5 mr-1.5" /> Orders</TabsTrigger>
          <TabsTrigger value="wishlist" className="py-2"><Heart className="size-3.5 mr-1.5" /> Wishlist</TabsTrigger>
          <TabsTrigger value="addresses" className="py-2"><MapPin className="size-3.5 mr-1.5" /> Addresses</TabsTrigger>
          <TabsTrigger value="downloads" className="py-2"><Download className="size-3.5 mr-1.5" /> Downloads</TabsTrigger>
          <TabsTrigger value="settings" className="py-2"><Settings className="size-3.5 mr-1.5" /> Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-3">
          {MOCK_ORDERS.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </TabsContent>

        <TabsContent value="wishlist">
          {wishlistProducts.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="Your wishlist is empty"
              subtitle="Tap the heart icon on any product to save it here."
              action={() => setView("catalog")}
              actionLabel="Browse Products"
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {wishlistProducts.map((p) => (
                <ProductCard key={p.id} product={p} compact />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="addresses" className="space-y-3">
          {[
            { label: "Home", line1: "House 12, Road 5", line2: "Dhanmondi", city: "Dhaka", phone: "+880 1711-123456", isDefault: true },
            { label: "Office", line1: "Level 6, BDB Bhaban", line2: "Banani", city: "Dhaka", phone: "+880 1711-654321", isDefault: false },
          ].map((a) => (
            <Card key={a.label} className="border-border/60 bg-card">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2">
                    <MapPin className="size-4 mt-0.5 text-neon-orange" />
                    <div>
                      <p className="font-semibold flex items-center gap-2">
                        {a.label}
                        {a.isDefault && <Badge className="bg-neon-green/20 text-neon-green border-0 text-[9px]">DEFAULT</Badge>}
                      </p>
                      <p className="text-sm text-muted-foreground">{a.line1}, {a.line2}</p>
                      <p className="text-sm text-muted-foreground">{a.city}</p>
                      <p className="text-xs text-muted-foreground mt-1">{a.phone}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => toast.info("Edit address (demo)")}>Edit</Button>
                    {!a.isDefault && (
                      <Button variant="ghost" size="sm" onClick={() => toast.success("Set as default")}>Default</Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          <Button variant="outline" onClick={() => toast.info("Add address (demo)")} className="w-full border-dashed">
            + Add new address
          </Button>
        </TabsContent>

        <TabsContent value="downloads" className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {MOCK_DOWNLOADS.length} digital items · click to download
            </p>
          </div>
          {MOCK_DOWNLOADS.map((dl) => (
            <Card key={dl.id} className="border-border/60 bg-card hover-glow">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="size-16 shrink-0 overflow-hidden rounded-md bg-surface-2">
                    <img src={dl.coverUrl} alt={dl.title} className="size-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm line-clamp-1">{dl.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          by {dl.vendorName} · purchased {dl.purchasedAt}
                        </p>
                      </div>
                      <Badge className="bg-brand/20 text-brand border-0 text-[10px]">
                        {dl.format}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{dl.sizeMb} MB</span>
                      <span>·</span>
                      <span>
                        Downloads: {dl.downloadCount}/{dl.maxDownloads}
                      </span>
                      <span>·</span>
                      <span className={dl.downloadCount >= dl.maxDownloads - 1 ? "text-destructive" : ""}>
                        {dl.maxDownloads - dl.downloadCount} left
                      </span>
                    </div>
                    <div className="mt-2 flex gap-1.5">
                      <Button
                        size="sm"
                        className="bg-brand text-white hover:bg-brand-deep"
                        onClick={() => toast.success(`Downloading ${dl.title}...`)}
                        disabled={dl.downloadCount >= dl.maxDownloads}
                      >
                        <Download className="size-3.5 mr-1.5" />
                        {dl.downloadCount >= dl.maxDownloads ? "Limit reached" : "Download"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toast.info("License details (demo)")}
                      >
                        License
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="settings">
          <Card className="border-border/60 bg-card">
            <CardHeader>
              <CardTitle className="text-base">Account Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">Display Name</label>
                  <input className="mt-1 w-full rounded-md bg-surface-2 border border-border px-3 py-2 text-sm" defaultValue={user.name} />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Email</label>
                  <input className="mt-1 w-full rounded-md bg-surface-2 border border-border px-3 py-2 text-sm" defaultValue={user.email} />
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notifications</p>
                {["Pre-order release alerts", "Weekly drops newsletter", "Order status updates", "Vendor inquiry responses"].map((n) => (
                  <label key={n} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" defaultChecked className="accent-neon-orange" />
                    {n}
                  </label>
                ))}
              </div>
              <Button onClick={() => toast.success("Settings saved")} className="bg-gradient-to-r from-neon-orange to-neon-blue text-white">
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OrderCard({ order }: { order: MockOrder }) {
  const meta = STATUS_META[order.status];
  const StatusIcon = meta.icon;
  const placedAt = new Date(order.placedAt);
  const steps: MockOrder["status"][] = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED"];
  const currentStep = steps.indexOf(order.status);

  return (
    <Card className="border-border/60 bg-card hover-glow">
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <p className="font-mono font-bold text-neon-orange">{order.code}</p>
            <p className="text-[10px] text-muted-foreground">
              Placed {placedAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · {order.vendorName}
            </p>
          </div>
          <Badge className={`bg-${meta.color.replace("text-", "")}/20 ${meta.color} border-0`}>
            <StatusIcon className="size-3 mr-1" /> {meta.label}
          </Badge>
        </div>

        {/* Items */}
        <div className="space-y-2 mb-3">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <img src={item.imageUrl} alt="" className="size-12 rounded-md object-cover" />
              <div className="flex-1">
                <p className="text-sm font-medium line-clamp-1">{item.title}</p>
                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <span className="text-sm font-semibold">{formatCurrency(item.priceMinor * item.quantity)}</span>
            </div>
          ))}
        </div>

        {/* Tracking progress */}
        {order.status !== "CANCELLED" && order.status !== "REFUNDED" && (
          <div className="mb-3">
            <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
              <span>Order Tracking</span>
              {order.trackingNumber && (
                <span className="font-mono">
                  {order.carrier}: {order.trackingNumber}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {steps.map((s, i) => (
                <div key={s} className="flex items-center flex-1 last:flex-none">
                  <div className={`grid size-5 place-items-center rounded-full text-[9px] font-bold ${
                    i <= currentStep
                      ? "bg-neon-green text-black"
                      : "bg-surface-2 text-muted-foreground border border-border"
                  }`}>
                    {i < currentStep ? <CheckCircle2 className="size-3" /> : i + 1}
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`flex-1 h-px ${i < currentStep ? "bg-neon-green/40" : "bg-border"}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="text-xs">
            <span className="text-muted-foreground">Total: </span>
            <span className="font-bold text-neon-orange">{formatCurrency(order.totalMinor)}</span>
            <span className="text-muted-foreground ml-2">· {order.paymentMethod}</span>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={() => toast.info("Invoice download (demo)")}>
              Invoice
            </Button>
            {order.trackingNumber && (
              <Button variant="ghost" size="sm" onClick={() => toast.info("Tracking detail (demo)")}>
                <Eye className="size-3.5 mr-1" /> Track
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({
  icon: Icon, title, subtitle, action, actionLabel,
}: {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  action: () => void;
  actionLabel: string;
}) {
  return (
    <div className="grid place-items-center text-center py-16">
      <div>
        <div className="mx-auto mb-3 grid size-16 place-items-center rounded-full bg-surface-2 border border-border">
          <Icon className="size-8 text-muted-foreground" />
        </div>
        <p className="font-bold">{title}</p>
        <p className="text-sm text-muted-foreground mt-1 mb-4">{subtitle}</p>
        <Button onClick={action} className="bg-gradient-to-r from-neon-orange to-neon-blue text-white">
          {actionLabel} <ArrowRight className="size-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
