"use client";

import { motion } from "framer-motion";
import { Heart, Star, Zap, Clock, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card, CardContent, CardFooter,
} from "@/components/ui/card";
import { useCart, useWishlist, useQuickView, useNav } from "@/lib/stores";
import { formatCurrency, type MockProduct } from "@/lib/mock-data";
import { toast } from "sonner";

interface ProductCardProps {
  product: MockProduct;
  compact?: boolean;
}

export function ProductCard({ product, compact }: ProductCardProps) {
  const add = useCart((s) => s.add);
  const wishlist = useWishlist();
  const quickView = useQuickView();
  const setView = useNav((s) => s.setView);

  const onSale = product.salePriceMinor !== undefined;
  const finalPrice = onSale ? product.salePriceMinor! : product.priceMinor;
  const isWishlisted = wishlist.ids.includes(product.id);
  const isPreOrder = product.status === "PRE_ORDER";

  const openProduct = () => setView("product", product.id);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="h-full"
    >
      <Card
        className={`group relative h-full overflow-hidden border-border/60 bg-card backdrop-blur-sm hover-glow cursor-pointer ${
          product.isLimited ? "ring-1 ring-neon-orange/40" : ""
        }`}
        onClick={openProduct}
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-surface-2">
          <img
            src={product.imageUrl}
            alt={product.title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          {/* gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-surface/90 via-transparent to-transparent opacity-60 group-hover:opacity-90 transition-opacity" />

          {/* badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isLimited && (
              <Badge className="bg-neon-orange text-white border-0 text-[10px] px-2 py-0.5 animate-pulse-neon">
                <Zap className="size-2.5 mr-0.5 fill-white" /> LIMITED
              </Badge>
            )}
            {isPreOrder && (
              <Badge className="bg-neon-blue text-black border-0 text-[10px] px-2 py-0.5">
                <Clock className="size-2.5 mr-0.5" /> PRE-ORDER
              </Badge>
            )}
            {onSale && (
              <Badge className="bg-neon-green text-black border-0 text-[10px] px-2 py-0.5">
                SALE
              </Badge>
            )}
          </div>

          {/* wishlist */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              wishlist.toggle(product.id);
              toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
            }}
            className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-background/60 backdrop-blur-sm border border-border/80 hover:bg-background transition-colors"
            aria-label="Toggle wishlist"
          >
            <Heart
              className={`size-3.5 transition-all ${
                isWishlisted ? "fill-neon-orange text-neon-orange" : "text-muted-foreground"
              }`}
            />
          </button>

          {/* quick view */}
          <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 p-2">
            <Button
              size="sm"
              variant="secondary"
              className="w-full bg-background/90 backdrop-blur hover:bg-background border border-border"
              onClick={(e) => {
                e.stopPropagation();
                quickView.open(product);
              }}
            >
              <Eye className="size-3.5 mr-1.5" /> Quick View
            </Button>
          </div>
        </div>

        <CardContent className={compact ? "p-2.5" : "p-3"}>
          {/* franchise / category */}
          <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
            <span className="uppercase tracking-wider font-semibold text-neon-blue">
              {product.franchise ?? product.categoryName}
            </span>
            <span className="flex items-center gap-0.5 text-neon-green">
              <Star className="size-2.5 fill-current" />
              {product.rating.toFixed(1)}
              <span className="text-muted-foreground">({product.ratingCount})</span>
            </span>
          </div>

          <h3 className="font-semibold text-sm leading-tight line-clamp-2 group-hover:text-neon-orange transition-colors">
            {product.title}
          </h3>

          {!compact && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
              by <span className="text-foreground/80">{product.vendorName}</span>
            </p>
          )}

          <div className="mt-2 flex items-center gap-1.5">
            {onSale && (
              <span className="text-[11px] line-through text-muted-foreground">
                {formatCurrency(product.priceMinor, product.currency)}
              </span>
            )}
            <span className={`text-base font-bold ${onSale ? "text-neon-orange" : "text-foreground"}`}>
              {formatCurrency(finalPrice, product.currency)}
            </span>
          </div>

          {isPreOrder && product.depositMinor && (
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              or deposit {formatCurrency(product.depositMinor, product.currency)}
            </p>
          )}

          {product.status === "IN_STOCK" && product.stock <= 10 && (
            <p className="mt-0.5 text-[10px] text-neon-green">
              Only {product.stock} left
            </p>
          )}
        </CardContent>

        <CardFooter className={`${compact ? "p-2.5 pt-0" : "p-3 pt-0"}`}>
          <Button
            size="sm"
            className="w-full bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 border-0"
            disabled={product.status === "DISCONTINUED"}
            onClick={(e) => {
              e.stopPropagation();
              add(product, 1, isPreOrder ? "DEPOSIT" : "FULL");
              toast.success(
                isPreOrder
                  ? "Deposit added — checkout to reserve your pre-order"
                  : "Added to cart",
                { duration: 2500 }
              );
            }}
          >
            {isPreOrder ? (
              <>
                <Zap className="size-3.5 mr-1.5" /> Reserve
              </>
            ) : (
              "Add to Cart"
            )}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
