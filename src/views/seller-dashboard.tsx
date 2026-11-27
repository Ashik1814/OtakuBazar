"use client";

import { useState } from "react";
import {
  Store, TrendingUp, Package, ShoppingCart, MessageCircle, BarChart3,
} from "lucide-react";
import { useAuth } from "@/lib/stores";
import { VENDORS, PRODUCTS } from "@/lib/mock-data";
import { CHAT_THREADS, RETURN_REQUESTS } from "@/lib/dashboard-data";
import {
  DashboardShell, AccessGate, type NavGroup,
} from "@/components/dashboard/dashboard-shell";
import {
  SellerOverview, SellerProducts, SellerOrders, SellerSupport, SellerPerformance,
} from "@/components/dashboard/seller-sections";

const sellerNav: NavGroup[] = [
  {
    label: "Daily Ops",
    items: [
      { id: "overview", label: "Overview", icon: TrendingUp },
      { id: "products", label: "Products & Catalog", icon: Package },
      { id: "orders", label: "Orders & Fulfillment", icon: ShoppingCart },
      { id: "support", label: "Customer Support", icon: MessageCircle, badge: CHAT_THREADS.filter((t) => t.unread > 0).length + RETURN_REQUESTS.filter((r) => r.status === "REQUESTED").length },
      { id: "performance", label: "Performance", icon: BarChart3 },
    ],
  },
];

export function SellerDashboard({ initialTab = "overview" }: { initialTab?: string }) {
  const { user } = useAuth();
  const [active, setActive] = useState(initialTab || "overview");

  if (!user || user.role !== "SELLER") {
    return (
      <AccessGate
        icon={Store}
        title="Seller access required"
        description="Sign in as a seller to manage catalog, orders, fulfillment and customer chats."
      />
    );
  }

  const vendor = VENDORS.find((v) => v.id === user.vendorId) ?? VENDORS[0];
  const products = PRODUCTS.filter((p) => p.vendorId === vendor.id);

  return (
    <DashboardShell
      brand={{
        title: vendor.shopName,
        subtitle: "Seller Operations Desk",
        icon: Store,
        gradient: "from-neon-blue to-neon-violet",
        badge: "OPERATOR",
      }}
      navGroups={sellerNav}
      active={active}
      onNavigate={setActive}
    >
      {active === "overview" && <SellerOverview vendor={vendor} products={products} />}
      {active === "products" && <SellerProducts products={products} />}
      {active === "orders" && <SellerOrders />}
      {active === "support" && <SellerSupport />}
      {active === "performance" && <SellerPerformance vendor={vendor} />}
    </DashboardShell>
  );
}
