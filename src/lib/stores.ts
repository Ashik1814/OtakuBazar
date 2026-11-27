"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { MockProduct, MockCoupon } from "@/lib/mock-data";
import { COUPONS, SAMPLE_WISHLIST_IDS } from "@/lib/mock-data";

// =====================================================================
// Navigation store — SPA view router (only `/` route is exposed).
// Switches between storefront / catalog / product / cart / checkout /
// dashboards by setting `view` and (optionally) a `param` (product id,
// dashboard tab, etc.).
// =====================================================================

export type ViewKey =
  | "home"
  | "catalog"
  | "vendors"
  | "product"
  | "checkout"
  | "user-dashboard"
  | "seller-dashboard"
  | "vendor-dashboard"
  | "admin-panel"
  | "vendor-shop";

interface NavState {
  view: ViewKey;
  param?: string; // productId / vendorId / dashboardTab
  filters?: CatalogFilters; // carry catalog state when navigating
  setView: (v: ViewKey, param?: string) => void;
}

export const useNav = create<NavState>((set) => ({
  view: "home",
  param: undefined,
  filters: undefined,
  setView: (view, param) => {
    set({ view, param });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  },
}));

// =====================================================================
// Auth — mock only. Real implementation uses NextAuth + JWT (see /api/auth).
// =====================================================================

export type Role = "CUSTOMER" | "SELLER" | "ADMIN";

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatarUrl?: string;
  vendorId?: string; // present if role includes SELLER
}

interface AuthState {
  user: AuthUser | null;
  authModalOpen: boolean;
  authMode: "login" | "register";
  openAuth: (mode?: "login" | "register") => void;
  closeAuth: () => void;
  login: (role?: Role) => void; // demo: quick-login any role
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  authModalOpen: false,
  authMode: "login",
  openAuth: (mode = "login") => set({ authModalOpen: true, authMode: mode }),
  closeAuth: () => set({ authModalOpen: false }),
  // Demo login: pre-seeded accounts for each role.
  login: (role = "CUSTOMER") => {
    const presets: Record<Role, AuthUser> = {
      CUSTOMER: {
        id: "u-cust-demo",
        email: "otaku@demo.com",
        name: "Otaku Demo",
        role: "CUSTOMER",
        avatarUrl: "/images/55c5f661d2e2.svg",
      },
      SELLER: {
        id: "u-seller-1",
        email: "shop@akihabara-direct.com",
        name: "Akihabara Direct",
        role: "SELLER",
        vendorId: "v-aki",
        avatarUrl: "/images/ee93d5710a96.jpg",
      },
      ADMIN: {
        id: "u-admin",
        email: "admin@otakubazaar.com",
        name: "Platform Admin",
        role: "ADMIN",
        avatarUrl: "/images/b423caf99310.svg",
      },
    };
    set({ user: presets[role], authModalOpen: false });
    // For the demo CUSTOMER account, pre-seed the wishlist with sample items
    // so the Wishlist tab has content on first login. Real users start empty.
    if (role === "CUSTOMER") {
      const currentWishlist = useWishlist.getState().ids;
      if (currentWishlist.length === 0) {
        useWishlist.setState({ ids: SAMPLE_WISHLIST_IDS });
      }
    }
  },
  logout: () => set({ user: null }),
}));

// =====================================================================
// Cart store — persisted to localStorage. Handles deposit / full-pay
// reservation types and coupon application.
// =====================================================================

export interface CartLine {
  product: MockProduct;
  quantity: number;
  reservationType: "FULL" | "DEPOSIT";
}

interface CartState {
  lines: CartLine[];
  coupon?: MockCoupon;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  add: (product: MockProduct, qty?: number, reservationType?: "FULL" | "DEPOSIT") => void;
  remove: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  setReservationType: (productId: string, type: "FULL" | "DEPOSIT") => void;
  clear: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
}

const lineKey = (l: CartLine) => `${l.product.id}-${l.reservationType}`;

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      coupon: undefined,
      cartOpen: false,
      openCart: () => set({ cartOpen: true }),
      closeCart: () => set({ cartOpen: false }),
      toggleCart: () => set((s) => ({ cartOpen: !s.cartOpen })),

      add: (product, qty = 1, reservationType = "FULL") => {
        const lines = [...get().lines];
        const idx = lines.findIndex(
          (l) => l.product.id === product.id && l.reservationType === reservationType
        );
        if (idx >= 0) {
          lines[idx] = { ...lines[idx], quantity: lines[idx].quantity + qty };
        } else {
          lines.push({ product, quantity: qty, reservationType });
        }
        set({ lines, cartOpen: true });
      },

      remove: (productId) =>
        set((s) => ({ lines: s.lines.filter((l) => l.product.id !== productId) })),

      setQty: (productId, qty) =>
        set((s) => ({
          lines: s.lines
            .map((l) =>
              l.product.id === productId ? { ...l, quantity: Math.max(1, qty) } : l
            )
            .filter((l) => l.quantity > 0),
        })),

      setReservationType: (productId, type) =>
        set((s) => ({
          lines: s.lines.map((l) =>
            l.product.id === productId ? { ...l, reservationType: type } : l
          ),
        })),

      clear: () => set({ lines: [], coupon: undefined }),

      applyCoupon: (code) => {
        const found = COUPONS.find((c) => c.code.toLowerCase() === code.trim().toLowerCase());
        if (!found) return { ok: false, message: "Invalid coupon code." };
        const subtotal = get().lines.reduce(
          (s, l) =>
            s +
            (l.reservationType === "DEPOSIT"
              ? l.product.depositMinor ?? l.product.priceMinor
              : l.product.salePriceMinor ?? l.product.priceMinor) *
              l.quantity,
          0
        );
        if (subtotal < found.minOrderMinor) {
          return {
            ok: false,
            message: `Minimum order \u09F3${(found.minOrderMinor / 100).toLocaleString()} required for this coupon.`,
          };
        }
        set({ coupon: found });
        return { ok: true, message: `Coupon ${found.code} applied!` };
      },

      removeCoupon: () => set({ coupon: undefined }),
    }),
    {
      name: "otakubazaar-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines, coupon: s.coupon }) as CartState,
    }
  )
);

// =====================================================================
// Wishlist — persisted
// =====================================================================

interface WishlistState {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
  clear: () => void;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) =>
        set((s) => ({
          ids: s.ids.includes(id)
            ? s.ids.filter((x) => x !== id)
            : [...s.ids, id],
        })),
      has: (id) => get().ids.includes(id),
      clear: () => set({ ids: [] }),
    }),
    { name: "otakubazaar-wishlist", storage: createJSONStorage(() => localStorage) }
  )
);

// =====================================================================
// Catalog filters — drives the catalog view sidebar & search header.
// =====================================================================

export interface CatalogFilters {
  q?: string;
  categories: string[];      // category slugs
  franchises: string[];      // franchise names
  characters: string[];
  statuses: string[];        // IN_STOCK | PRE_ORDER | BACKORDER
  onSale: boolean;           // products with a salePriceMinor (the "Deals" tab)
  priceMin: number;          // minor units
  priceMax: number;
  ratingMin: number;         // 0..5
  sort: "popular" | "price-asc" | "price-desc" | "newest" | "rating";
}

export const defaultFilters: CatalogFilters = {
  q: "",
  categories: [],
  franchises: [],
  characters: [],
  statuses: [],
  onSale: false,
  priceMin: 0,
  priceMax: 10_000_000,
  ratingMin: 0,
  sort: "popular",
};

interface FilterState extends CatalogFilters {
  set: (patch: Partial<CatalogFilters>) => void;
  toggleArray: (key: "categories" | "franchises" | "characters" | "statuses", value: string) => void;
  reset: () => void;
}

export const useFilters = create<FilterState>((set) => ({
  ...defaultFilters,
  set: (patch) => set((s) => ({ ...s, ...patch })),
  toggleArray: (key, value) =>
    set((s) => ({
      [key]: s[key].includes(value)
        ? s[key].filter((x) => x !== value)
        : [...s[key], value],
    } as Partial<FilterState>)),
  reset: () => set({ ...defaultFilters }),
}));

// =====================================================================
// Quick-view modal — opens with a product preview.
// =====================================================================

interface QuickViewState {
  product?: MockProduct;
  open: (p: MockProduct) => void;
  close: () => void;
}

export const useQuickView = create<QuickViewState>((set) => ({
  product: undefined,
  open: (p) => set({ product: p }),
  close: () => set({ product: undefined }),
}));
