"use client";

import { motion } from "framer-motion";
import {
  Store, Star, Heart, Share2, ChevronRight, MapPin, Clock,
  Package, ShieldCheck, Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ProductCard } from "@/components/product-card";
import { useNav } from "@/lib/stores";
import { VENDORS, PRODUCTS } from "@/lib/mock-data";
import { toast } from "sonner";

export function VendorShop({ vendorId }: { vendorId: string }) {
  const setView = useNav((s) => s.setView);
  const vendor = VENDORS.find((v) => v.id === vendorId);

  if (!vendor) {
    return (
      <div className="container mx-auto max-w-md px-4 py-20 text-center">
        <p className="font-bold">Vendor not found</p>
        <Button onClick={() => setView("home")} className="mt-3">Back home</Button>
      </div>
    );
  }

  const products = PRODUCTS.filter((p) => p.vendorId === vendorId);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6">
      {/* Breadcrumb */}
      <div className="text-xs text-muted-foreground flex items-center gap-1 mb-4 flex-wrap">
        <button onClick={() => setView("home")} className="hover:text-foreground">Home</button>
        <ChevronRight className="size-3" />
        <span>Vendors</span>
        <ChevronRight className="size-3" />
        <span className="text-foreground">{vendor.shopName}</span>
      </div>

      {/* Vendor banner */}
      <Card className="mb-6 overflow-hidden border-border/60 bg-card">
        <div className="relative h-44 sm:h-56">
          <img src={vendor.bannerUrl} alt="" className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
          <div className="absolute inset-0 halo-spin opacity-20" />
        </div>
        <CardContent className="p-4 -mt-12 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
            <Avatar className="size-20 rounded-xl border-4 border-background">
              <AvatarImage src={vendor.logoUrl} alt={vendor.shopName} />
              <AvatarFallback className="bg-gradient-to-br from-neon-orange to-neon-blue text-white">
                {vendor.shopName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-xl md:text-2xl font-black flex items-center gap-2">
                {vendor.shopName}
                <Badge className="bg-neon-green/20 text-neon-green border-0">
                  <ShieldCheck className="size-2.5 mr-0.5" /> VERIFIED
                </Badge>
              </h1>
              <p className="text-sm text-muted-foreground">{vendor.description}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Star className="size-3 fill-neon-green text-neon-green" />
                  <span className="font-bold text-foreground">{vendor.rating}</span>
                  rating
                </span>
                <span className="flex items-center gap-1">
                  <Package className="size-3" />
                  {vendor.productCount} products
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="size-3" />
                  {vendor.followerCount.toLocaleString()} followers
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3" />
                  since {vendor.joinedAt}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => toast.success("Following vendor!")}>
                <Heart className="size-3.5 mr-1.5" /> Follow
              </Button>
              <Button variant="outline" size="sm" onClick={() => toast.success("Shop link copied!")}>
                <Share2 className="size-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievement badges */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { label: "Top Seller 2025", icon: Award, color: "text-neon-orange" },
          { label: "Fast Shipper",    icon: ShieldCheck, color: "text-neon-blue" },
          { label: "Authentic Only",  icon: Star, color: "text-neon-green" },
          { label: "Trusted Importer", icon: Package, color: "text-neon-violet" },
        ].map((b) => (
          <Badge key={b.label} className="bg-surface-2 border-border text-foreground px-2.5 py-1">
            <b.icon className={`size-3 mr-1 ${b.color}`} />
            {b.label}
          </Badge>
        ))}
      </div>

      {/* Products */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-black flex items-center gap-2">
          <Store className="size-5 text-neon-orange" /> All Products
        </h2>
        <span className="text-sm text-muted-foreground">{products.length} items</span>
      </div>

      <motion.div
        layout
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
      >
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </motion.div>
    </div>
  );
}
