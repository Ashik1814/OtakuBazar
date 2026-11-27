"use client";

import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Search, LogOut, Menu, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth, useNav } from "@/lib/stores";
import { toast } from "sonner";

// =====================================================================
// DashboardShell — shared chrome for the Admin / Vendor / Seller panels.
// A sticky sidebar (grouped nav, role-branded) + a top bar (section title,
// search, storefront link, role badge, user menu) + a content well.
// Mobile: the sidebar collapses into a Sheet.
// =====================================================================

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}
export interface NavGroup {
  label: string;
  items: NavItem[];
}
export interface DashboardBrand {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  gradient: string; // e.g. "from-neon-orange to-neon-violet"
  badge?: string;
}

export function DashboardShell({
  brand,
  navGroups,
  active,
  onNavigate,
  children,
}: {
  brand: DashboardBrand;
  navGroups: NavGroup[];
  active: string;
  onNavigate: (id: string) => void;
  children: ReactNode;
}) {
  const { user, logout } = useAuth();
  const setView = useNav((s) => s.setView);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem = navGroups
    .flatMap((g) => g.items)
    .find((i) => i.id === active);

  const renderNav = (onPick: () => void) => (
    <nav className="flex flex-col gap-5 px-3 py-4">
      {navGroups.map((group) => (
        <div key={group.label}>
          <p className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {group.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const isActive = item.id === active;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    onPick();
                  }}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-gradient-to-r from-neon-orange/15 to-transparent text-foreground font-semibold"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground font-medium",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-7 place-items-center rounded-md transition-colors",
                      isActive
                        ? "bg-gradient-to-br from-neon-orange to-neon-violet text-white"
                        : "bg-surface-2 text-muted-foreground group-hover:text-foreground",
                    )}
                  >
                    <item.icon className="size-3.5" />
                  </span>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                        typeof item.badge === "number" && item.badge > 0
                          ? "bg-neon-orange text-white"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const BrandBlock = (
    <div className="p-4 border-b border-border/60">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "grid size-10 place-items-center rounded-xl bg-gradient-to-br text-white glow-orange",
            brand.gradient,
          )}
        >
          <brand.icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-black truncate">{brand.title}</p>
          <p className="text-[11px] text-muted-foreground truncate">{brand.subtitle}</p>
        </div>
      </div>
      {brand.badge && (
        <Badge className="mt-2 bg-neon-orange text-white border-0 text-[9px]">
          {brand.badge}
        </Badge>
      )}
    </div>
  );

  return (
    <div className="container mx-auto max-w-7xl px-4 py-5">
      <div className="grid lg:grid-cols-[256px_1fr] gap-5">
        {/* Sidebar — desktop */}
        <aside className="hidden lg:block lg:sticky lg:top-[128px] lg:self-start lg:max-h-[calc(100vh-152px)] lg:overflow-y-auto rounded-xl border border-border/60 bg-card">
          {BrandBlock}
          {renderNav(() => {})}
        </aside>

        {/* Main column */}
        <div className="min-w-0">
          {/* Top bar */}
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-border/60 bg-card px-3 py-2.5">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0 bg-card border-border">
                <SheetHeader className="sr-only">
                  <SheetTitle>{brand.title} navigation</SheetTitle>
                </SheetHeader>
                {BrandBlock}
                <div className="overflow-y-auto max-h-[calc(100vh-160px)]">
                  {renderNav(() => setMobileOpen(false))}
                </div>
              </SheetContent>
            </Sheet>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-black">
                {activeItem?.label ?? "Dashboard"}
              </h1>
            </div>

            <div className="relative hidden sm:flex w-44">
              <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search…"
                className="h-8 pl-8 bg-surface-2 border-border/60 text-sm"
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setView("home")}
              className="hidden md:inline-flex"
            >
              <Store className="size-3.5 mr-1.5" /> Storefront
            </Button>

            {user && (
              <div className="flex items-center gap-2">
                <Badge className="bg-neon-orange/15 text-neon-orange border-0 text-[10px]">
                  {user.role}
                </Badge>
                <Avatar className="size-8 border border-border">
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                  <AvatarFallback className="bg-gradient-to-br from-neon-orange to-neon-blue text-white text-xs">
                    {user.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-muted-foreground"
                  onClick={() => {
                    logout();
                    toast.success("Signed out");
                  }}
                >
                  <LogOut className="size-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="space-y-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

// --- Shared helpers ---------------------------------------------------

export function KpiCard({
  icon: Icon,
  label,
  value,
  delta,
  color = "text-neon-orange",
  sub,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  delta?: string;
  color?: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-3 hover-glow">
      <div className="mb-1 flex items-center justify-between">
        <span className={cn("grid size-7 place-items-center rounded-lg bg-surface-2", color)}>
          <Icon className="size-3.5" />
        </span>
        {delta && <span className="text-[10px] font-semibold text-neon-green">{delta}</span>}
      </div>
      <p className="text-lg font-bold">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
      {sub && <p className="mt-0.5 text-[10px] text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function SectionIntro({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-sm font-bold">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

/** Auth gate shown when a user lacks the role for a dashboard. */
export function AccessGate({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  const { openAuth } = useAuth();
  return (
    <div className="container mx-auto max-w-md px-4 py-20 text-center">
      <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-surface-2 border border-border">
        <Icon className="size-8 text-muted-foreground" />
      </div>
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">{description}</p>
      <Button
        onClick={() => openAuth("login")}
        className="bg-gradient-to-r from-neon-orange to-neon-blue text-white"
      >
        Sign in
      </Button>
    </div>
  );
}

/** Trigger a client-side CSV download from a 2D array of cells. */
export function downloadCSV(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
