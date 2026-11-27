"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ShoppingCart, Heart, User, Menu, X, Sparkles,
  Building2, Store, ShieldCheck, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useNav, useCart, useAuth, useWishlist, useFilters, type ViewKey, type CatalogFilters } from "@/lib/stores";
import { CATEGORIES } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function Header() {
  const { view, setView } = useNav();
  const { lines, openCart } = useCart();
  const { user, openAuth, logout } = useAuth();
  const wishlist = useWishlist();
  const filters = useFilters();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [q, setQ] = useState(filters.q ?? "");

  const cartCount = useMemo(
    () => lines.reduce((s, l) => s + l.quantity, 0),
    [lines]
  );

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    filters.set({ q });
    setView("catalog");
    setMobileOpen(false);
  };

  const navItems: {
    label: string;
    icon?: React.ReactNode;
    isActive: (v: ViewKey, f: CatalogFilters) => boolean;
    onClick: () => void;
  }[] = [
    {
      label: "Home",
      icon: <Sparkles className="size-4" />,
      isActive: (v) => v === "home",
      onClick: () => setView("home"),
    },
    {
      label: "Catalog",
      isActive: (v, f) =>
        v === "catalog" && f.statuses.length === 0 && !f.onSale,
      onClick: () => {
        filters.set({ statuses: [], onSale: false, categories: [], franchises: [], characters: [], q: "" });
        setView("catalog");
      },
    },
    {
      label: "Pre-Orders",
      isActive: (v, f) => v === "catalog" && f.statuses.includes("PRE_ORDER"),
      onClick: () => {
        filters.set({ statuses: ["PRE_ORDER"], onSale: false });
        setView("catalog");
      },
    },
    {
      label: "Vendors",
      isActive: (v) => v === "vendors" || v === "vendor-shop",
      onClick: () => setView("vendors"),
    },
    {
      label: "Deals",
      isActive: (v, f) => v === "catalog" && f.onSale,
      onClick: () => {
        filters.set({ onSale: true, statuses: [] });
        setView("catalog");
      },
    },
  ];

  // First matching item wins so exactly one underline shows (prevents two
  // tabs lighting up if filter states ever overlap).
  const activeNavIndex = navItems.findIndex((it) => it.isActive(view, filters));

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      {/* Top utility bar */}
      <div className="hidden md:block border-b border-border/80 bg-surface/60">
        <div className="container mx-auto flex h-8 max-w-7xl items-center justify-between text-[11px] text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="inline-block size-1.5 animate-pulse rounded-full bg-neon-green" />
            Free shipping over <span className="text-neon-green">৳1,000</span> · Pre-order deposits from 20%
          </span>
          <div className="flex items-center gap-4">
            <span>Bangladesh (BDT ৳)</span>
            <span className="text-neon-orange">EN</span>
            <span>·</span>
            <span>Bengali</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        {/* Logo */}
        <button
          onClick={() => setView("home")}
          className="group flex items-center gap-2.5"
          aria-label="OtakuBazaar home"
        >
          <img
            src="/logo.svg"
            alt="OtakuBazaar logo"
            className="size-9 rounded-lg object-cover ring-1 ring-border/60 transition group-hover:ring-neon-orange/60"
          />
          <div className="hidden sm:flex flex-col leading-none">
            <span className="text-base font-black tracking-tight">
              <span className="text-neon-gradient">OTAKU</span>
              <span className="text-foreground">BAZAAR</span>
            </span>
            <span className="text-[10px] font-medium text-muted-foreground tracking-widest">
              ANIME MARKETPLACE
            </span>
          </div>
        </button>

        {/* Category nav — desktop */}
        <nav className="hidden lg:flex items-center gap-1 ml-2">
          {navItems.map((item, i) => {
            const active = i === activeNavIndex;
            return (
              <button
                key={item.label}
                onClick={item.onClick}
                className={cn(
                  "relative px-3 py-2 text-sm rounded-md transition-colors flex items-center gap-1.5",
                  active
                    ? "text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground font-medium",
                )}
              >
                {item.icon}
                {item.label}
                {/* Sliding active indicator — a shared layoutId makes this
                    underline glide between tabs as the active page changes. */}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-brand"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="px-3 py-2 text-sm font-medium rounded-md text-muted-foreground hover:text-foreground flex items-center gap-1">
                Categories <ChevronDown className="size-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="w-64 bg-popover/95 backdrop-blur-xl border-border"
            >
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                All Categories
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {CATEGORIES.map((c) => (
                <DropdownMenuItem
                  key={c.id}
                  onClick={() => {
                    filters.set({ categories: [c.slug], q: "" });
                    setView("catalog");
                  }}
                  className="cursor-pointer flex items-center justify-between group"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="size-2 rounded-full"
                      style={{ background: c.accentColor }}
                    />
                    {c.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground group-hover:text-neon-blue">
                    {c.productCount}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Search */}
        <form onSubmit={submitSearch} className="ml-auto hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search figures, manga, cosplay, characters..."
              className="pl-9 bg-surface-2 border-border/60 focus-visible:border-neon-orange search-glow"
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
              ↵
            </kbd>
          </div>
        </form>

        {/* Actions */}
        <div className="ml-auto md:ml-2 flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="relative text-muted-foreground hover:text-neon-orange"
            onClick={() => {
              if (!user) {
                openAuth("login");
                toast.info("Sign in to view your wishlist");
              } else setView("user-dashboard", "wishlist");
            }}
            aria-label="Wishlist"
          >
            <Heart className="size-5" />
            {user && wishlist.ids.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-neon-orange text-[9px] font-bold text-white">
                {wishlist.ids.length}
              </span>
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="relative text-muted-foreground hover:text-neon-blue"
            onClick={openCart}
            aria-label={`Cart with ${cartCount} items`}
          >
            <ShoppingCart className="size-5" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-neon-blue text-[9px] font-bold text-black"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="ml-1 flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-muted/60">
                  <Avatar className="size-7 border border-border">
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback className="bg-gradient-to-br from-neon-orange to-neon-blue text-white text-xs">
                      {user.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="size-3 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-popover/95 backdrop-blur-xl">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{user.name}</span>
                    <span className="text-xs text-muted-foreground">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setView("user-dashboard", "orders")}>
                  <User className="size-4 mr-2" /> User Dashboard
                </DropdownMenuItem>
                {user.role === "SELLER" && (
                  <>
                    <DropdownMenuItem onClick={() => setView("vendor-dashboard", "overview")}>
                      <Building2 className="size-4 mr-2" /> Vendor Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setView("seller-dashboard", "overview")}>
                      <Store className="size-4 mr-2" /> Seller Dashboard
                    </DropdownMenuItem>
                  </>
                )}
                {user.role === "ADMIN" && (
                  <DropdownMenuItem onClick={() => setView("admin-panel", "overview")}>
                    <ShieldCheck className="size-4 mr-2" /> Admin Panel
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => { logout(); toast.success("Signed out"); }}
                  className="text-destructive"
                >
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              onClick={() => openAuth("login")}
              size="sm"
              className="ml-1 bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 glow-orange"
            >
              Sign In
            </Button>
          )}

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[86vw] max-w-[18rem] bg-background/95 border-border sm:w-80 sm:max-w-sm">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <img src="/logo.svg" alt="OtakuBazaar logo" className="size-7 rounded ring-1 ring-border/60 object-cover" />
                  OtakuBazaar
                </SheetTitle>
              </SheetHeader>
              <div data-lenis-prevent className="px-4 pb-6 flex-1 min-h-0 overflow-y-auto overscroll-contain">
                <form onSubmit={submitSearch} className="relative mt-4">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search..."
                    className="pl-9 search-glow"
                  />
                </form>
                <nav className="mt-4 flex flex-col gap-1">
                  {navItems.map((item, i) => {
                    const active = i === activeNavIndex;
                    return (
                      <button
                        key={item.label}
                        onClick={() => {
                          item.onClick();
                          setMobileOpen(false);
                        }}
                        className={cn(
                          "text-left px-3 py-2.5 rounded-md text-sm flex items-center gap-2 border-l-2 transition-colors",
                          active
                            ? "bg-muted text-foreground font-semibold border-brand"
                            : "hover:bg-muted text-muted-foreground font-medium border-transparent",
                        )}
                      >
                        {item.icon} {item.label}
                      </button>
                    );
                  })}
                </nav>
                <div className="mt-4 border-t border-border pt-4">
                  <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Categories
                  </p>
                  <div className="mt-2 flex flex-col gap-1">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          filters.set({ categories: [c.slug], q: "" });
                          setView("catalog");
                          setMobileOpen(false);
                        }}
                        className="text-left px-3 py-2 rounded-md hover:bg-muted text-sm flex items-center justify-between"
                      >
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full" style={{ background: c.accentColor }} />
                          {c.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{c.productCount}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Hero strip for seasonal banner */}
      <SeasonalBanner />
    </header>
  );
}

function SeasonalBanner() {
  return (
    <div className="relative overflow-hidden border-b border-border/80 bg-gradient-to-r from-neon-violet/15 via-neon-orange/10 to-neon-blue/15">
      <div className="container mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-1.5 text-center text-[11px] font-medium">
        <Badge className="bg-neon-orange text-white border-0 text-[9px] px-1.5 py-0">NEW</Badge>
        <span className="text-muted-foreground">
          Winter 2026 Anime Season Drop —
        </span>
        <span className="text-foreground">
          <span className="text-neon-orange">Frieren, Solo Leveling S2, Bleach TYBW</span> merch inbound
        </span>
        <button
          onClick={() => useNav.getState().setView("catalog")}
          className="hidden sm:inline text-neon-blue hover:underline"
        >
          Browse →
        </button>
      </div>
    </div>
  );
}
