"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Search, Star, Store, Users, Package, TrendingUp,
  ShieldCheck, ArrowRight, BadgeCheck, Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNav } from "@/lib/stores";
import { VENDORS, formatCurrency, formatNumber, type MockVendor } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type SortKey = "popular" | "rating" | "products" | "newest";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "popular", label: "Popular" },
  { key: "rating", label: "Top rated" },
  { key: "products", label: "Most products" },
  { key: "newest", label: "Newest" },
];

export function VendorsView() {
  const { setView } = useNav();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("popular");

  const approved = useMemo(() => VENDORS.filter((v) => v.status === "APPROVED"), []);
  const pending = useMemo(() => VENDORS.filter((v) => v.status === "PENDING"), []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = approved.filter(
      (v) =>
        !query ||
        v.shopName.toLowerCase().includes(query) ||
        v.description.toLowerCase().includes(query),
    );
    return [...list].sort((a, b) => {
      switch (sort) {
        case "rating":   return b.rating - a.rating;
        case "products": return b.productCount - a.productCount;
        case "newest":   return new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime();
        default:         return b.followerCount - a.followerCount; // popular
      }
    });
  }, [approved, q, sort]);

  const totalProducts = approved.reduce((s, v) => s + v.productCount, 0);
  const totalFollowers = approved.reduce((s, v) => s + v.followerCount, 0);
  const avgRating = approved.length
    ? approved.reduce((s, v) => s + v.rating, 0) / approved.length
    : 0;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6">
      {/* Breadcrumb */}
      <div className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
        <button onClick={() => setView("home")} className="hover:text-foreground">Home</button>
        <span>/</span>
        <span className="text-foreground">Vendors</span>
      </div>

      {/* Heading */}
      <div className="flex items-center gap-3 mb-5">
        <span className="grid size-10 place-items-center rounded-lg bg-gradient-to-br from-neon-orange to-neon-violet glow-orange">
          <Store className="size-5 text-white" />
        </span>
        <div>
          <h1 className="text-2xl font-black tracking-tight">Trusted Vendors</h1>
          <p className="text-sm text-muted-foreground">
            Direct from importers, ateliers, and indie makers across Bangladesh.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatTile icon={<Store className="size-4" />} label="Active vendors" value={formatNumber(approved.length)} />
        <StatTile icon={<Package className="size-4" />} label="Products listed" value={formatNumber(totalProducts)} />
        <StatTile icon={<Star className="size-4" />} label="Avg. rating" value={avgRating.toFixed(1)} />
        <StatTile icon={<Users className="size-4" />} label="Followers" value={formatNumber(totalFollowers)} />
      </div>

      {/* Search + sort */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search vendors by name or specialty..."
            className="pl-9 bg-surface-2 border-border/60 focus-visible:border-neon-orange search-glow"
          />
        </div>
        <div className="flex items-center gap-1 rounded-md border border-border/60 bg-surface-2 p-1 overflow-x-auto">
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className={cn(
                "relative px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap",
                sort === s.key ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {s.label}
              {sort === s.key && (
                <motion.span
                  layoutId="vendors-sort-pill"
                  className="absolute inset-0 rounded bg-muted -z-10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Vendor grid */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border/60 py-16 text-center">
          <Store className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No vendors match “{q}”.</p>
          <p className="text-xs text-muted-foreground">Try a different name or specialty.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((v, i) => (
            <VendorCard key={v.id} vendor={v} index={i} onOpen={() => setView("vendor-shop", v.id)} />
          ))}
        </div>
      )}

      {/* Coming soon (pending vendors) */}
      {pending.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="size-4 text-neon-orange" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Coming soon
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {pending.map((v) => (
              <div
                key={v.id}
                className="rounded-lg border border-dashed border-border/60 bg-surface/40 p-4 opacity-80"
              >
                <div className="flex items-center gap-2">
                  <div className="size-9 rounded-lg overflow-hidden bg-muted">
                    <img src={v.logoUrl} alt={v.shopName} className="size-full object-cover grayscale" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{v.shopName}</p>
                    <Badge className="mt-0.5 bg-neon-orange/15 text-neon-orange border-0 text-[9px] px-1.5 py-0">
                      Pending approval
                    </Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mt-2">{v.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Become a vendor CTA */}
      <section className="mt-10 overflow-hidden rounded-xl border border-border/60 bg-gradient-to-r from-neon-violet/15 via-neon-orange/10 to-neon-blue/15">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-gradient-to-br from-neon-orange to-neon-blue glow-orange">
              <ShieldCheck className="size-5 text-white" />
            </span>
            <div>
              <h2 className="text-base font-bold">Become a vendor</h2>
              <p className="text-sm text-muted-foreground">
                Importers, ateliers, and indie makers — list your catalog and reach the otaku community.
              </p>
            </div>
          </div>
          <Button
            onClick={() => toast.info("Vendor applications open Q1 2027 — stay tuned!")}
            className="bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 glow-orange"
          >
            Apply to sell <ArrowRight className="size-4 ml-1" />
          </Button>
        </div>
      </section>
    </div>
  );
}

function StatTile({
  icon, label, value,
}: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/60 bg-surface/60 p-3">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[11px] font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-1 text-lg font-black tabular-nums">{value}</p>
    </div>
  );
}

function VendorCard({
  vendor: v, index, onOpen,
}: { vendor: MockVendor; index: number; onOpen: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.24) }}
    >
      <Card
        onClick={onOpen}
        className="group h-full overflow-hidden border-border/60 bg-card hover-glow cursor-pointer transition-transform hover:-translate-y-0.5"
      >
        {/* Banner */}
        <div className="relative h-24 bg-gradient-to-r from-neon-orange/30 via-neon-violet/20 to-neon-blue/30">
          <img src={v.bannerUrl} alt="" className="size-full object-cover opacity-70" />
        </div>
        <CardContent className="p-4">
          {/* Logo + rating */}
          <div className="-mt-10 mb-2 flex items-end justify-between">
            <div className="size-14 rounded-xl border-2 border-background bg-surface overflow-hidden shadow-sm">
              <img src={v.logoUrl} alt={v.shopName} className="size-full object-cover" />
            </div>
            <Badge className="bg-neon-green/20 text-neon-green border-0">
              <Star className="size-2.5 fill-current mr-0.5" /> {v.rating.toFixed(1)}
            </Badge>
          </div>

          {/* Name */}
          <div className="flex items-center gap-1.5">
            <p className="font-semibold text-sm truncate">{v.shopName}</p>
            <BadgeCheck className="size-4 shrink-0 text-neon-blue" />
          </div>

          {/* Description */}
          <p className="text-xs text-muted-foreground line-clamp-2 mt-1 min-h-[2.5rem]">
            {v.description}
          </p>

          {/* Stats */}
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Stat icon={<Package className="size-3" />} value={formatNumber(v.productCount)} label="items" />
            <Stat icon={<Users className="size-3" />} value={formatNumber(v.followerCount)} label="fans" />
            <Stat icon={<TrendingUp className="size-3" />} value={formatCurrency(v.totalSalesMinor)} label="sales" />
          </div>

          {/* CTA */}
          <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3">
            <span className="text-[11px] text-muted-foreground">
              Joined {new Date(v.joinedAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
            </span>
            <span className="text-xs font-semibold text-neon-orange group-hover:underline">
              Visit store <ArrowRight className="inline size-3 ml-0.5" />
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-md bg-surface/70 py-1.5">
      <div className="flex items-center justify-center gap-1 text-foreground">
        <span className="text-muted-foreground">{icon}</span>
        <span className="text-xs font-bold tabular-nums">{value}</span>
      </div>
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}
