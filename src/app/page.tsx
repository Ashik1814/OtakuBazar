"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParticleBackground } from "@/components/particle-background";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CartDrawer } from "@/components/cart-drawer";
import { AuthModal } from "@/components/auth-modal";
import { QuickViewModal } from "@/components/quick-view-modal";
import { StorefrontHome } from "@/views/storefront-home";
import { CatalogView } from "@/views/catalog-view";
import { ProductDetail } from "@/views/product-detail";
import { CheckoutView } from "@/views/checkout-view";
import { UserDashboard } from "@/views/user-dashboard";
import { SellerDashboard } from "@/views/seller-dashboard";
import { AdminPanel } from "@/views/admin-panel";
import { VendorDashboard } from "@/views/vendor-dashboard";
import { VendorShop } from "@/views/vendor-shop";
import { VendorsView } from "@/views/vendors-view";
import { useNav } from "@/lib/stores";

export default function Home() {
  const { view, param } = useNav();
  // Skip the first hash-sync so the read-hash effect below can honor an
  // incoming deep link (e.g. refreshing on #product/p-001) before we
  // overwrite the URL with the default view's hash.
  const skipSync = useRef(true);

  // Sync hash to view for shareable URLs (within single `/` route)
  useEffect(() => {
    if (skipSync.current) {
      skipSync.current = false;
      return;
    }
    if (typeof window !== "undefined") {
      const hash = `#${view}${param ? `/${param}` : ""}`;
      if (window.location.hash !== hash) {
        window.history.replaceState(null, "", hash);
      }
    }
  }, [view, param]);

  // Read initial hash on first mount (e.g. user refreshes on #product/p-001)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const [v, p] = hash.split("/");
    const validViews = ["home", "catalog", "vendors", "product", "checkout", "user-dashboard", "seller-dashboard", "vendor-dashboard", "admin-panel", "vendor-shop"];
    if (validViews.includes(v)) {
      useNav.getState().setView(v as typeof view, p);
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <ParticleBackground />

      <Header />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${view}-${param ?? ""}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {view === "home" && <StorefrontHome />}
            {view === "catalog" && <CatalogView />}
            {view === "vendors" && <VendorsView />}
            {view === "product" && param && <ProductDetail productId={param} />}
            {view === "checkout" && <CheckoutView />}
            {view === "user-dashboard" && <UserDashboard initialTab={param} />}
            {view === "seller-dashboard" && <SellerDashboard initialTab={param} />}
            {view === "vendor-dashboard" && <VendorDashboard initialTab={param} />}
            {view === "admin-panel" && <AdminPanel initialTab={param} />}
            {view === "vendor-shop" && param && <VendorShop vendorId={param} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />

      {/* Overlays */}
      <CartDrawer />
      <AuthModal />
      <QuickViewModal />
    </div>
  );
}
