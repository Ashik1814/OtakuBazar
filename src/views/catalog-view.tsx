"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, SlidersHorizontal, X, Star, ChevronDown, Grid3x3, LayoutGrid,
  PackageSearch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { ProductCard } from "@/components/product-card";
import { useFilters, useNav } from "@/lib/stores";
import { CATEGORIES, FRANCHISES, PRODUCTS } from "@/lib/mock-data";

const PRICE_MAX_MINOR = 10_000_000;

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  IN_STOCK:   { label: "In Stock",   color: "bg-neon-green" },
  PRE_ORDER:  { label: "Pre-Order",  color: "bg-neon-blue" },
  BACKORDER:  { label: "Backorder",  color: "bg-neon-violet" },
};

export function CatalogView() {
  const filters = useFilters();
  const setView = useNav((s) => s.setView);
  const [density, setDensity] = useState<"comfy" | "compact">("comfy");

  // Derive character list from products matching selected franchises
  const characters = useMemo(() => {
    const set = new Set<string>();
    for (const p of PRODUCTS) {
      if (p.character && (filters.franchises.length === 0 || filters.franchises.includes(p.franchise ?? ""))) {
        set.add(p.character);
      }
    }
    return Array.from(set).sort();
  }, [filters.franchises]);

  const filtered = useMemo(() => {
    let list = [...PRODUCTS];
    const q = (filters.q ?? "").trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        p.franchise?.toLowerCase().includes(q) ||
        p.character?.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (filters.categories.length) {
      list = list.filter((p) => filters.categories.includes(p.category));
    }
    if (filters.franchises.length) {
      list = list.filter((p) => p.franchise && filters.franchises.includes(p.franchise));
    }
    if (filters.characters.length) {
      list = list.filter((p) => p.character && filters.characters.includes(p.character));
    }
    if (filters.statuses.length) {
      list = list.filter((p) => filters.statuses.includes(p.status));
    }
    if (filters.onSale) {
      list = list.filter((p) => p.salePriceMinor != null);
    }
    list = list.filter((p) => {
      const price = p.salePriceMinor ?? p.priceMinor;
      return price >= filters.priceMin && price <= filters.priceMax;
    });
    if (filters.ratingMin > 0) {
      list = list.filter((p) => p.rating >= filters.ratingMin);
    }
    switch (filters.sort) {
      case "price-asc":  list.sort((a, b) => (a.salePriceMinor ?? a.priceMinor) - (b.salePriceMinor ?? b.priceMinor)); break;
      case "price-desc": list.sort((a, b) => (b.salePriceMinor ?? b.priceMinor) - (a.salePriceMinor ?? a.priceMinor)); break;
      case "rating":     list.sort((a, b) => b.rating - a.rating); break;
      case "newest":     list.sort((a, b) => b.id.localeCompare(a.id)); break;
      default:           list.sort((a, b) => b.soldCount - a.soldCount);
    }
    return list;
  }, [filters]);

  const activeCount =
    filters.categories.length +
    filters.franchises.length +
    filters.characters.length +
    filters.statuses.length +
    (filters.onSale ? 1 : 0) +
    (filters.ratingMin > 0 ? 1 : 0) +
    (filters.priceMin > 0 || filters.priceMax < 10_000_000 ? 1 : 0) +
    (filters.q ? 1 : 0);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6">
      {/* Breadcrumb + heading */}
      <div className="flex flex-col gap-2 mb-4">
        <div className="text-xs text-muted-foreground flex items-center gap-1">
          <button onClick={() => setView("home")} className="hover:text-foreground">Home</button>
          <span>/</span>
          <span className="text-foreground">Catalog</span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-black">
              {filters.q ? (
                <>Results for "<span className="text-neon-orange">{filters.q}</span>"</>
              ) : filters.categories.length === 1 ? (
                CATEGORIES.find((c) => c.slug === filters.categories[0])?.name
              ) : filters.franchises.length === 1 ? (
                filters.franchises[0]
              ) : filters.statuses.includes("PRE_ORDER") ? (
                "Pre-Orders"
              ) : (
                "All Products"
              )}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {filtered.length} of {PRODUCTS.length} products
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Search inline */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={filters.q ?? ""}
                onChange={(e) => filters.set({ q: e.target.value })}
                placeholder="Search within results..."
                className="pl-9 w-48 md:w-64 bg-surface-2"
              />
            </div>

            {/* Sort */}
            <Select value={filters.sort} onValueChange={(v) => filters.set({ sort: v as typeof filters.sort })}>
              <SelectTrigger className="w-36 md:w-44 bg-surface-2">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">Most Popular</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-asc">Price: Low → High</SelectItem>
                <SelectItem value="price-desc">Price: High → Low</SelectItem>
                <SelectItem value="rating">Top Rated</SelectItem>
              </SelectContent>
            </Select>

            {/* Density */}
            <div className="hidden md:flex border border-border rounded-md overflow-hidden">
              <Button
                variant="ghost" size="sm"
                className={`rounded-none ${density === "comfy" ? "bg-muted" : ""}`}
                onClick={() => setDensity("comfy")}
              >
                <Grid3x3 className="size-4" />
              </Button>
              <Button
                variant="ghost" size="sm"
                className={`rounded-none ${density === "compact" ? "bg-muted" : ""}`}
                onClick={() => setDensity("compact")}
              >
                <LayoutGrid className="size-4" />
              </Button>
            </div>

            {/* Mobile filter trigger */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="lg:hidden">
                  <SlidersHorizontal className="size-4 mr-1.5" />
                  Filters
                  {activeCount > 0 && (
                    <Badge className="ml-1.5 bg-neon-orange text-white border-0 text-[9px] px-1">
                      {activeCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 bg-background">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div data-lenis-prevent className="px-4 pb-6 flex-1 min-h-0 overflow-y-auto overscroll-contain">
                  <FilterPanel characters={characters} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          <span className="text-xs text-muted-foreground">Active:</span>
          {filters.q && (
            <Chip onClear={() => filters.set({ q: "" })}>"{filters.q}"</Chip>
          )}
          {filters.categories.map((c) => {
            const cat = CATEGORIES.find((x) => x.slug === c);
            return <Chip key={c} onClear={() => filters.toggleArray("categories", c)}>{cat?.name ?? c}</Chip>;
          })}
          {filters.franchises.map((f) => (
            <Chip key={f} onClear={() => filters.toggleArray("franchises", f)}>{f}</Chip>
          ))}
          {filters.characters.map((c) => (
            <Chip key={c} onClear={() => filters.toggleArray("characters", c)}>{c}</Chip>
          ))}
          {filters.statuses.map((s) => (
            <Chip key={s} onClear={() => filters.toggleArray("statuses", s)}>{STATUS_LABELS[s]?.label ?? s}</Chip>
          ))}
          {filters.ratingMin > 0 && (
            <Chip onClear={() => filters.set({ ratingMin: 0 })}>{filters.ratingMin}★ & up</Chip>
          )}
          <Button
            variant="ghost" size="sm"
            className="text-xs h-6 text-muted-foreground"
            onClick={() => filters.reset()}
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Layout */}
      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        {/* Sidebar filters — desktop */}
        <aside data-lenis-prevent className="hidden lg:block sticky top-28 self-start max-h-[calc(100vh-8rem)] overflow-y-auto overscroll-contain pr-1">
          <FilterPanel characters={characters} />
        </aside>

        {/* Grid */}
        <div>
          {filtered.length === 0 ? (
            <div className="grid place-items-center text-center py-20">
              <div>
                <PackageSearch className="size-12 text-muted-foreground mb-3 mx-auto" />
                <p className="font-bold text-lg">No products match your filters</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Try clearing some filters or searching for a different term.
                </p>
                <Button onClick={() => filters.reset()} variant="outline">
                  Reset Filters
                </Button>
              </div>
            </div>
          ) : (
            <motion.div
              layout
              className={`grid gap-3 ${
                density === "compact"
                  ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5"
                  : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4"
              }`}
            >
              <AnimatePresence mode="popLayout">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} compact={density === "compact"} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- Filter panel ----------

function FilterPanel({ characters }: { characters: string[] }) {
  const filters = useFilters();
  const [open, setOpen] = useState<Record<string, boolean>>({
    cat: true, fr: true, ch: characters.length > 0, st: true, price: true, rating: true,
  });

  const toggle = (key: string) => setOpen((s) => ({ ...s, [key]: !s[key] }));

  const [priceDraft, setPriceDraft] = useState<{ min: string; max: string } | null>(null);
  const [priceFocus, setPriceFocus] = useState<"min" | "max" | null>(null);

  const setPrice = (field: "priceMin" | "priceMax", raw: string) => {
    setPriceDraft((current) => ({
      min: field === "priceMin" ? raw : current?.min ?? String(filters.priceMin / 100),
      max: field === "priceMax" ? raw : current?.max ?? String(filters.priceMax / 100),
    }));

    if (raw.trim() === "") return;
    const value = Number(raw);
    if (!Number.isFinite(value)) return;

    const minor = Math.min(
      PRICE_MAX_MINOR,
      Math.max(0, Math.round(value * 100)),
    );
    if (field === "priceMin") {
      filters.set({ priceMin: Math.min(minor, filters.priceMax) });
    } else {
      filters.set({ priceMax: Math.max(minor, filters.priceMin) });
    }
  };

  const minPriceValue =
    priceFocus === "min" && priceDraft
      ? priceDraft.min
      : String(filters.priceMin / 100);
  const maxPriceValue =
    priceFocus === "max" && priceDraft
      ? priceDraft.max
      : String(filters.priceMax / 100);

  return (
    <div className="space-y-4">
      <FilterSection title="Category" open={open.cat} onToggle={() => toggle("cat")}>
        <div data-lenis-prevent className="space-y-1.5 max-h-56 overflow-y-auto overscroll-contain pr-1">
          {CATEGORIES.map((c) => (
            <div key={c.id} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  id={`cat-${c.slug}`}
                  checked={filters.categories.includes(c.slug)}
                  onCheckedChange={() => filters.toggleArray("categories", c.slug)}
                />
                <Label htmlFor={`cat-${c.slug}`} className="text-sm cursor-pointer flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full" style={{ background: c.accentColor }} />
                  {c.name}
                </Label>
              </div>
              <span className="text-[10px] text-muted-foreground">{c.productCount}</span>
            </div>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Anime Series" open={open.fr} onToggle={() => toggle("fr")}>
        <div data-lenis-prevent className="space-y-1.5 max-h-56 overflow-y-auto overscroll-contain pr-1">
          {FRANCHISES.map((f) => (
            <div key={f.id} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  id={`fr-${f.slug}`}
                  checked={filters.franchises.includes(f.name)}
                  onCheckedChange={() => filters.toggleArray("franchises", f.name)}
                />
                <Label htmlFor={`fr-${f.slug}`} className="text-sm cursor-pointer">
                  {f.name}
                </Label>
              </div>
              <span className="text-[10px] text-muted-foreground">{f.productCount}</span>
            </div>
          ))}
        </div>
      </FilterSection>

      {characters.length > 0 && (
        <FilterSection title="Character" open={open.ch} onToggle={() => toggle("ch")}>
          <div data-lenis-prevent className="space-y-1.5 max-h-40 overflow-y-auto overscroll-contain pr-1">
            {characters.map((c) => (
              <div key={c} className="flex items-center gap-2">
                <Checkbox
                  id={`ch-${c}`}
                  checked={filters.characters.includes(c)}
                  onCheckedChange={() => filters.toggleArray("characters", c)}
                />
                <Label htmlFor={`ch-${c}`} className="text-sm cursor-pointer">{c}</Label>
              </div>
            ))}
          </div>
        </FilterSection>
      )}

      <FilterSection title="Availability" open={open.st} onToggle={() => toggle("st")}>
        <div className="space-y-1.5">
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <div key={k} className="flex items-center gap-2">
              <Checkbox
                id={`st-${k}`}
                checked={filters.statuses.includes(k)}
                onCheckedChange={() => filters.toggleArray("statuses", k)}
              />
              <Label htmlFor={`st-${k}`} className="text-sm cursor-pointer flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${v.color}`} />
                {v.label}
              </Label>
            </div>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Price Range" open={open.price} onToggle={() => toggle("price")}>
        <div className="space-y-2">
          <Slider
            min={0}
            max={PRICE_MAX_MINOR}
            step={50000}
            value={[filters.priceMin, filters.priceMax]}
            onValueChange={(v) => filters.set({ priceMin: v[0], priceMax: v[1] })}
            className="[&_[role=slider]]:bg-neon-orange"
          />
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                ৳
              </span>
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                max={PRICE_MAX_MINOR / 100}
                step={1}
                value={minPriceValue}
                onChange={(e) => setPrice("priceMin", e.target.value)}
                onFocus={() => setPriceFocus("min")}
                onBlur={() => setPriceFocus(null)}
                aria-label="Minimum price in BDT"
                className="h-8 pl-6 text-xs"
              />
            </div>
            <span className="text-xs text-muted-foreground">to</span>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                ৳
              </span>
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                max={PRICE_MAX_MINOR / 100}
                step={1}
                value={maxPriceValue}
                onChange={(e) => setPrice("priceMax", e.target.value)}
                onFocus={() => setPriceFocus("max")}
                onBlur={() => setPriceFocus(null)}
                aria-label="Maximum price in BDT"
                className="h-8 pl-6 text-xs"
              />
            </div>
          </div>
        </div>
      </FilterSection>

      <FilterSection title="Rating" open={open.rating} onToggle={() => toggle("rating")}>
        <div className="space-y-1.5">
          {[4, 4.5, 4.8].map((r) => (
            <button
              key={r}
              onClick={() => filters.set({ ratingMin: filters.ratingMin === r ? 0 : r })}
              className={`flex items-center gap-1.5 w-full rounded-md px-2 py-1 text-sm transition-colors ${
                filters.ratingMin === r ? "bg-neon-orange/10 text-neon-orange" : "hover:bg-muted"
              }`}
            >
              <Star className={`size-3.5 ${filters.ratingMin === r ? "fill-current text-neon-orange" : "fill-neon-orange/40 text-neon-orange/40"}`} />
              {r}★ & up
            </button>
          ))}
        </div>
      </FilterSection>

      <Button variant="outline" size="sm" className="w-full" onClick={() => filters.reset()}>
        Reset all filters
      </Button>
    </div>
  );
}

function FilterSection({
  title, open, onToggle, children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border/60 bg-surface-2">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between p-3 text-sm font-semibold"
      >
        {title}
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-3 pb-3">{children}</div>}
    </div>
  );
}

function Chip({ children, onClear }: { children: React.ReactNode; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-neon-orange/40 bg-neon-orange/10 px-2 py-0.5 text-xs text-neon-orange">
      {children}
      <button onClick={onClear} aria-label="Remove filter">
        <X className="size-3" />
      </button>
    </span>
  );
}
