"use client";

import { useState } from "react";
import {
  ShieldCheck, TrendingUp, Users, Store, DollarSign, Package, Megaphone, Settings,
} from "lucide-react";
import { useAuth } from "@/lib/stores";
import { PAYOUT_REQUESTS, VENDOR_APPLICATIONS, MODERATION_QUEUE } from "@/lib/dashboard-data";
import {
  DashboardShell, AccessGate, type NavGroup,
} from "@/components/dashboard/dashboard-shell";
import {
  AdminOverview, AdminUsers, AdminVendors, AdminFinance, AdminCatalog, AdminMarketing, AdminSystem,
} from "@/components/dashboard/admin-sections";

const adminNav: NavGroup[] = [
  {
    label: "Platform",
    items: [
      { id: "overview", label: "Overview", icon: TrendingUp },
      { id: "users", label: "Users & Roles", icon: Users, badge: "RBAC" },
      { id: "vendors", label: "Vendor Verification", icon: Store, badge: VENDOR_APPLICATIONS.filter((a) => a.status === "PENDING" || a.status === "CHANGES_REQUESTED").length },
      { id: "finance", label: "Finance & Payouts", icon: DollarSign, badge: PAYOUT_REQUESTS.filter((p) => p.status === "PENDING").length },
    ],
  },
  {
    label: "Content & Growth",
    items: [
      { id: "catalog", label: "Catalog & Moderation", icon: Package, badge: MODERATION_QUEUE.filter((m) => m.status === "OPEN").length },
      { id: "marketing", label: "Marketing", icon: Megaphone },
      { id: "system", label: "System & Analytics", icon: Settings },
    ],
  },
];

export function AdminPanel({ initialTab = "overview" }: { initialTab?: string }) {
  const { user } = useAuth();
  const [active, setActive] = useState(initialTab || "overview");

  if (!user || user.role !== "ADMIN") {
    return (
      <AccessGate
        icon={ShieldCheck}
        title="Admin access required"
        description="Sign in as an admin to access the platform control panel."
      />
    );
  }

  return (
    <DashboardShell
      brand={{
        title: "Platform Admin",
        subtitle: "OtakuBazaar control panel",
        icon: ShieldCheck,
        gradient: "from-neon-orange to-neon-blue",
        badge: "SUPER USER",
      }}
      navGroups={adminNav}
      active={active}
      onNavigate={setActive}
    >
      {active === "overview" && <AdminOverview />}
      {active === "users" && <AdminUsers />}
      {active === "vendors" && <AdminVendors />}
      {active === "finance" && <AdminFinance />}
      {active === "catalog" && <AdminCatalog />}
      {active === "marketing" && <AdminMarketing />}
      {active === "system" && <AdminSystem />}
    </DashboardShell>
  );
}
