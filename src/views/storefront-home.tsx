"use client";

import { motion } from "framer-motion";
import {
  ArrowRight, Sparkles, TrendingUp, Zap, Clock, Flame,
  Star, ShieldCheck, Truck, Tag, ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ProductCard } from "@/components/product-card";
import { useNav, useFilters } from "@/lib/stores";
import { cn } from "@/lib/utils";
import {
  CATEGORIES, FRANCHISES, VENDORS, PRODUCTS, formatCurrency,
} from "@/lib/mock-data";
import { CountdownTimer } from "@/components/countdown-timer";

export function StorefrontHome() {
  const setView = useNav((s) => s.setView);
  const filters = useFilters();

  const featured = PRODUCTS.filter((p) => p.isFeatured).slice(0, 8);
  const preOrders = PRODUCTS.filter((p) => p.status === "PRE_ORDER");
  const newArrivals = [...PRODUCTS].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 12);
  const topVendors = VENDORS.filter((v) => v.status === "APPROVED").slice(0, 4);

  const heroReleases = [
    { franchise: "Demon Slayer",  color: "#f97a18" },
    { franchise: "Jujutsu Kaisen", color: "#f97a18" },
    { franchise: "Frieren",        color: "#f97a18" },
    { franchise: "One Piece",      color: "#f97a18" },
  ];

  return (
    <div className="space-y-16 md:space-y-24 pb-16">
      {/* ===== Hero ===== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="absolute -top-20 -right-20 size-96 rounded-full bg-neon-orange/20 blur-3xl animate-pulse-neon" />
        <div className="absolute -bottom-32 -left-32 size-96 rounded-full bg-neon-blue/20 blur-3xl" />

        <div className="container mx-auto max-w-7xl px-4 py-12 md:py-20 relative">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left"
            >
              <Badge className="mb-4 bg-neon-orange/20 text-neon-orange border border-neon-orange/40 hover:bg-neon-orange/30">
                <Sparkles className="size-3 mr-1" /> Winter 2026 Drop is LIVE
              </Badge>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight">
                <span className="text-foreground">Your gateway to</span>
                <br />
                <span className="text-neon-gradient">Akihabara</span>
                <span className="text-foreground">.</span>
              </h1>
              <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0">
                The largest multi-vendor marketplace for anime merchandise in South Asia.
                Scale figures, Nendoroids, cosplay, manga, LED lamps, gaming gear, and imported otaku snacks —
                curated by fans, for fans.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 justify-center lg:justify-start">
                <Button
                  size="lg"
                  onClick={() => setView("catalog")}
                  className="bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 glow-orange"
                >
                  Browse Catalog <ArrowRight className="size-4 ml-2" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => { filters.set({ statuses: ["PRE_ORDER"] }); setView("catalog"); }}
                  className="border-neon-blue/60 text-neon-blue hover:bg-neon-blue/10"
                >
                  <Clock className="size-4 mr-2" /> Pre-Orders
                </Button>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3 max-w-md mx-auto lg:mx-0">
                {[
                  { icon: ShieldCheck, label: "Authentic only", color: "text-neon-green" },
                  { icon: Truck,       label: "BD-wide ship",   color: "text-neon-blue" },
                  { icon: Tag,         label: "Best prices",    color: "text-neon-orange" },
                ].map((t) => (
                  <div key={t.label} className="flex flex-col items-center gap-1.5 text-center">
                    <t.icon className={`size-5 ${t.color}`} />
                    <span className="text-[11px] text-muted-foreground">{t.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="relative hidden lg:block"
            >
              <div className="relative aspect-square">
                <div className="absolute inset-0 halo-spin rounded-full opacity-50" />
                <div
                  onClick={() => featured[0] && setView("product", featured[0].id)}
                  onKeyDown={(e) => {
                    if (featured[0] && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      setView("product", featured[0].id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${featured[0]?.title ?? "featured product"}`}
                  className="absolute inset-8 rounded-3xl overflow-hidden border border-border glow-orange bg-card cursor-pointer transition-transform hover:scale-[1.02] hover:border-neon-orange/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-orange"
                >
                  <img
                    src={featured[0]?.imageUrl}
                    alt={featured[0]?.title}
                    className="size-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <p className="text-xs uppercase tracking-widest text-neon-blue font-bold">
                      Featured · {featured[0]?.franchise}
                    </p>
                    <p className="text-lg font-bold leading-tight">{featured[0]?.title}</p>
                    <p className="text-sm text-neon-orange font-bold mt-1">
                      {formatCurrency(featured[0]?.priceMinor ?? 0)}
                    </p>
                  </div>
                </div>
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute top-6 -left-4 rounded-lg border border-neon-blue/40 bg-card/90 backdrop-blur p-2 glow-blue"
                >
                  <p className="text-[10px] uppercase text-muted-foreground">Top seller</p>
                  <p className="text-sm font-bold text-neon-blue">{featured[0]?.soldCount} sold</p>
                </motion.div>
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  className="absolute bottom-12 -right-4 rounded-lg border border-neon-orange/40 bg-card/90 backdrop-blur p-2 glow-orange"
                >
                  <p className="text-[10px] uppercase text-muted-foreground">Rating</p>
                  <p className="text-sm font-bold text-neon-orange flex items-center gap-0.5">
                    <Star className="size-3 fill-current" />
                    {featured[0]?.rating.toFixed(1)}
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </div>

          <div className="mt-12 flex flex-wrap gap-2 justify-center lg:justify-start">
            {heroReleases.map((r) => (
              <button
                key={r.franchise}
                onClick={() => { filters.set({ franchises: [r.franchise] }); setView("catalog"); }}
                className="group flex items-center gap-2 rounded-full border border-border bg-surface-2 px-4 py-1.5 text-sm hover:border-neon-orange/60 transition-colors"
              >
                <span className="size-1.5 rounded-full" style={{ background: r.color }} />
                <span>{r.franchise}</span>
                <ChevronRight className="size-3 text-muted-foreground group-hover:text-neon-orange" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Category Rail ===== */}
      <section className="container mx-auto max-w-7xl px-4">
        <SectionHeader
          title="Shop by Category"
          subtitle="Every category of anime merchandise in existence"
          icon={<Sparkles className="size-5 text-neon-orange" />}
        />
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {CATEGORIES.map((c, i) => (
            <motion.button
              key={c.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03 }}
              onClick={() => { filters.set({ categories: [c.slug] }); setView("catalog"); }}
              className="group relative overflow-hidden rounded-xl border border-border/60 bg-card p-4 hover-glow text-left"
            >
              <div
                className="absolute -top-8 -right-8 size-24 rounded-full opacity-20 blur-2xl group-hover:opacity-40 transition-opacity"
                style={{ background: c.accentColor }}
              />
              <div
                className="mb-2 grid size-10 place-items-center rounded-lg"
                style={{ background: `${c.accentColor}20`, color: c.accentColor }}
              >
                <span className="text-xs font-bold uppercase">{c.name.slice(0, 2)}</span>
              </div>
              <p className="text-sm font-semibold">{c.name}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {c.productCount} products
              </p>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ===== Pre-Order Spotlight ===== */}
      {preOrders.length > 0 && (
        <section className="container mx-auto max-w-7xl px-4">
          <div className="relative overflow-hidden rounded-2xl border border-neon-blue/40 bg-gradient-to-br from-neon-blue/10 via-card to-neon-violet/10 p-6 md:p-8">
            <div className="absolute inset-0 grid-bg opacity-30" />
            <div className="relative">
              <SectionHeader
                title="Pre-Order Spotlight"
                subtitle="Reserve upcoming releases with a deposit — pay the rest on drop"
                icon={<Clock className="size-5 text-neon-blue" />}
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { filters.set({ statuses: ["PRE_ORDER"] }); setView("catalog"); }}
                    className="border-neon-blue/60 text-neon-blue hover:bg-neon-blue/10"
                  >
                    View all <ArrowRight className="size-3.5 ml-1" />
                  </Button>
                }
              />
              <div className="mt-6 grid items-stretch sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 lg:py-3">
                {preOrders.map((p, i) => {
                  const isMid = preOrders.length === 3 && i === 1;
                  // Depth + smooth hover/click. Base state: middle forward, sides receded.
                  // On hover: sides glide forward to neutral, middle lifts a touch higher,
                  // and the elevation shadow grows. On press (active): the card squishes
                  // slightly for tactile click feedback before navigation fires.
                  // box-shadow is set as an arbitrary value because the theme's hover-glow
                  // variable-based shadows neutralise Tailwind's shadow-* utilities.
                  const depth = preOrders.length === 3
                    ? isMid
                      ? "lg:scale-[1.05] lg:-translate-y-3 lg:z-20 lg:[box-shadow:0_22px_48px_-16px_rgba(15,23,42,0.28)] lg:hover:scale-[1.06] lg:hover:-translate-y-4 lg:hover:[box-shadow:0_30px_60px_-16px_rgba(15,23,42,0.36)]"
                      : "lg:scale-[0.96] lg:translate-y-3 lg:opacity-90 lg:z-0 lg:[box-shadow:0_4px_12px_-8px_rgba(15,23,42,0.10)] lg:hover:scale-100 lg:hover:translate-y-0 lg:hover:opacity-100 lg:hover:[box-shadow:0_22px_48px_-16px_rgba(15,23,42,0.28)]"
                    : "";
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className="h-full"
                    >
                      {/* Inner div holds the static depth transform — kept separate from the
                          motion.div so framer-motion's inline transform doesn't override it.
                          h-full continues the stretch chain: grid(stretch) → motion.div → div → Card.
                          active:scale gives the click press; hover:z-30 lifts the hovered card
                          above its siblings so its grown shadow isn't clipped. */}
                      <div
                        className={cn(
                          "relative h-full transition-all duration-300 ease-out hover:z-30 active:scale-[0.97]",
                          depth,
                        )}
                      >
                        <PreOrderCard product={p} featured={isMid} />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===== Featured Products ===== */}
      <section className="container mx-auto max-w-7xl px-4">
        <SectionHeader
          title="Featured Drops"
          subtitle="Hand-picked by our curators"
          icon={<Flame className="size-5 text-neon-orange" />}
          action={
            <Button variant="ghost" size="sm" onClick={() => setView("catalog")}>
              See all <ArrowRight className="size-3.5 ml-1" />
            </Button>
          }
        />
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* ===== Franchise Rail ===== */}
      <section className="container mx-auto max-w-7xl px-4">
        <SectionHeader
          title="Browse by Series"
          subtitle="12 franchises · 50+ characters"
          icon={<Star className="size-5 text-neon-green" />}
        />
        <div className="mt-6 flex flex-wrap gap-2">
          {FRANCHISES.map((f) => (
            <button
              key={f.id}
              onClick={() => { filters.set({ franchises: [f.name] }); setView("catalog"); }}
              className="group flex items-center gap-2 rounded-lg border border-border/60 bg-surface-2 px-3 py-2 text-sm hover:border-neon-orange/60 hover-glow transition-colors"
            >
              <span className="font-medium">{f.name}</span>
              <span className="text-[10px] text-muted-foreground group-hover:text-neon-orange">
                {f.productCount}
              </span>
              <span className="text-[9px] text-muted-foreground/60">{f.studio}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ===== New Arrivals ===== */}
      <section className="container mx-auto max-w-7xl px-4">
        <SectionHeader
          title="New Arrivals"
          subtitle="Fresh from Tokyo"
          icon={<TrendingUp className="size-5 text-neon-blue" />}
        />
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {newArrivals.slice(0, 12).map((p) => (
            <ProductCard key={p.id} product={p} compact />
          ))}
        </div>
      </section>

      {/* ===== Vendors ===== */}
      <section className="container mx-auto max-w-7xl px-4">
        <SectionHeader
          title="Trusted Vendors"
          subtitle="Direct from importers, ateliers, and indie makers"
          icon={<ShieldCheck className="size-5 text-neon-green" />}
          action={
            <button
              onClick={() => setView("vendors")}
              className="flex items-center gap-1 text-sm font-medium text-neon-blue hover:underline"
            >
              View all vendors <ArrowRight className="size-4" />
            </button>
          }
        />
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topVendors.map((v) => (
            <Card
              key={v.id}
              className="group overflow-hidden border-border/60 bg-card hover-glow cursor-pointer"
              onClick={() => setView("vendor-shop", v.id)}
            >
              <div className="relative h-20 bg-gradient-to-r from-neon-orange/30 via-neon-violet/20 to-neon-blue/30">
                <img src={v.bannerUrl} alt="" className="size-full object-cover opacity-60" />
              </div>
              <CardContent className="p-4">
                <div className="-mt-8 mb-2 flex items-end justify-between">
                  <div className="size-12 rounded-lg border-2 border-background bg-surface overflow-hidden">
                    <img src={v.logoUrl} alt={v.shopName} className="size-full object-cover" />
                  </div>
                  <Badge className="bg-neon-green/20 text-neon-green border-0">
                    <Star className="size-2.5 fill-current mr-0.5" /> {v.rating}
                  </Badge>
                </div>
                <p className="font-semibold text-sm">{v.shopName}</p>
                <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                  {v.description}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{v.productCount} products</span>
                  <span>{v.followerCount.toLocaleString()} followers</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ===== Become a vendor CTA ===== */}
      <section className="container mx-auto max-w-7xl px-4">
        <div className="relative overflow-hidden rounded-2xl border border-neon-orange/40 bg-gradient-to-r from-neon-orange/10 via-card to-neon-blue/10 p-8 md:p-12">
          <div className="absolute inset-0 halo-spin opacity-20" />
          <div className="relative grid md:grid-cols-2 gap-6 items-center">
            <div>
              <Badge className="bg-neon-orange text-white border-0 mb-3">
                <Zap className="size-3 mr-1 fill-white" /> VENDOR PROGRAM
              </Badge>
              <h2 className="text-2xl md:text-3xl font-black">
                Sell to <span className="text-neon-gradient">4,800+</span> otaku customers.
              </h2>
              <p className="mt-2 text-sm text-muted-foreground max-w-md">
                List your figures, cosplay, or merch on OtakuBazaar. Low commission,
                analytics dashboard, weekly payouts via bKash/Nagad/bank transfer.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button className="bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 glow-orange">
                  Apply to Sell <ArrowRight className="size-4 ml-2" />
                </Button>
                <Button variant="outline" className="border-border">
                  Vendor Guide
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Commission", value: "7-12%" },
                { label: "Payouts", value: "Weekly" },
                { label: "Audience", value: "4,800+" },
                { label: "Categories", value: "12" },
                { label: "Avg. Rating", value: "4.7★" },
                { label: "Sign-up", value: "Free" },
              ].map((s) => (
                <div key={s.label} className="rounded-lg border border-border bg-surface-2 p-3">
                  <p className="text-base font-bold text-neon-orange">{s.value}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({
  title, subtitle, icon, action,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="flex items-start gap-3">
        {icon && (
          <div className="grid size-10 place-items-center rounded-lg border border-border bg-surface-2">
            {icon}
          </div>
        )}
        <div>
          <h2 className="text-xl md:text-2xl font-black tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

function PreOrderCard({
  product,
  featured = false,
}: {
  product: (typeof PRODUCTS)[number];
  featured?: boolean;
}) {
  const setView = useNav((s) => s.setView);
  const open = () => setView("product", product.id);
  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
      className={cn(
        // h-full stretches every card to the tallest in its row (fixes uneven heights).
        // py-0 gap-0 makes the image flush to the top edge; CardContent owns its own padding.
        "group h-full overflow-hidden border-neon-blue/40 bg-card hover-glow cursor-pointer py-0 gap-0 transition-colors duration-300",
        // focus-visible ring for keyboard users; outline-none removes the default harsh outline.
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        // Middle card gets a brighter border at lg to read as the featured/front card.
        featured ? "lg:border-neon-blue" : "",
      )}
    >
      <div className="relative aspect-video overflow-hidden bg-surface-2">
        {/* Image gently zooms on hover (group-hover) for a smooth, alive feel. */}
        <img
          src={product.imageUrl}
          alt={product.title}
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {/* Soft gradient veil that fades in on hover, lifting the badge/text off the image. */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <Badge className="absolute top-2 left-2 bg-neon-blue text-black border-0">
          <Clock className="size-2.5 mr-0.5" /> PRE-ORDER
        </Badge>
      </div>
      {/* flex-1 + flex-col so the price row can be pinned to the bottom with mt-auto,
          keeping all cards' top and bottom edges aligned regardless of title length. */}
      <CardContent className="flex flex-1 flex-col p-4">
        <p className="text-[10px] uppercase tracking-widest font-bold text-neon-blue">
          {product.franchise}
        </p>
        {/* min-h-10 reserves two lines so 1-line and 2-line titles occupy the same space.
            The title color deepens slightly toward the brand on hover for affordance. */}
        <h4 className="font-semibold text-sm leading-snug line-clamp-2 min-h-10 mt-1 transition-colors duration-300 group-hover:text-brand">
          {product.title}
        </h4>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <p className="text-[10px] text-muted-foreground">Deposit from</p>
            <p className="text-sm font-bold text-neon-orange">
              {formatCurrency(product.depositMinor ?? product.priceMinor)}
            </p>
          </div>
          {product.releaseDate && <CountdownTimer target={product.releaseDate} compact />}
        </div>
      </CardContent>
    </Card>
  );
}
