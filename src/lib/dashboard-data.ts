// =====================================================================
// OtakuBazaar — Dashboard data layer
// Extended mock records that power the Admin / Vendor / Seller dashboards.
// Complements src/lib/mock-data.ts (PRODUCTS, VENDORS, CATEGORIES,
// FRANCHISES, COUPONS, MOCK_ORDERS, PLATFORM_METRICS, SELLER_SALES_30D...).
// In production these are Prisma models; here they are typed fixtures so
// every dashboard screen renders with realistic, populated content.
// =====================================================================

import { VENDORS, PRODUCTS, formatCurrency } from "@/lib/mock-data";

// ---------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------

export const pct = (n: number, digits = 0) => `${(n * 100).toFixed(digits)}%`;

/** 14-day performance series for a single vendor (revenue + orders + units). */
export const VENDOR_PERF_14D = Array.from({ length: 14 }, (_, i) => {
  const day = new Date(2026, 10, 14 - 13 + i);
  const base = 42000 + Math.sin(i / 2.2) * 16000 + (i % 7 === 5 ? 22000 : 0);
  const noise = (Math.sin(i * 5.7) + 1) * 3200;
  const revenue = Math.round(base + noise);
  return {
    date: day.toISOString().slice(0, 10),
    revenue,
    orders: Math.max(1, Math.round(revenue / 6200)),
    units: Math.max(1, Math.round(revenue / 4800)),
    cancellations: Math.max(0, Math.round(Math.sin(i * 2.1) * 1.4 + 0.6)),
  };
});

// =====================================================================
// VENDOR DASHBOARD — org / brand owner level
// =====================================================================

export type StaffRole =
  | "OWNER"
  | "MANAGER"
  | "FINANCE"
  | "INVENTORY"
  | "CUSTOMER_SERVICE";
export type StaffStatus = "ACTIVE" | "INVITED" | "SUSPENDED";

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  permissions: string[];
  status: StaffStatus;
  lastActive: string;
  avatarUrl?: string;
}

export const STAFF_PERMISSIONS = [
  "catalog.manage",
  "orders.fulfill",
  "inventory.edit",
  "finance.view",
  "payouts.request",
  "chats.reply",
  "staff.manage",
] as const;

export const VENDOR_STAFF: StaffMember[] = [
  { id: "s-1", name: "Akihabara Direct", email: "shop@akihabara-direct.com", role: "OWNER", permissions: [...STAFF_PERMISSIONS], status: "ACTIVE", lastActive: "now", avatarUrl: VENDORS[0].logoUrl },
  { id: "s-2", name: "Yuki Tanaka", email: "yuki@akihabara-direct.com", role: "MANAGER", permissions: ["catalog.manage", "orders.fulfill", "inventory.edit", "chats.reply"], status: "ACTIVE", lastActive: "2h ago" },
  { id: "s-3", name: "Rina Ahmed", email: "rina@akihabara-direct.com", role: "FINANCE", permissions: ["finance.view", "payouts.request"], status: "ACTIVE", lastActive: "1d ago" },
  { id: "s-4", name: "Imran Khan", email: "imran@akihabara-direct.com", role: "INVENTORY", permissions: ["inventory.edit", "orders.fulfill"], status: "ACTIVE", lastActive: "5h ago" },
  { id: "s-5", name: "Sadia Islam", email: "sadia@akihabara-direct.com", role: "CUSTOMER_SERVICE", permissions: ["chats.reply", "orders.fulfill"], status: "INVITED", lastActive: "—" },
];

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  skuCount: number;
  capacity: number;
  pendingShip: number;
}

export const WAREHOUSES: Warehouse[] = [
  { id: "w-dhk", name: "Dhaka Fulfillment Hub", location: "Dhaka, BD", skuCount: 1840, capacity: 2400, pendingShip: 18 },
  { id: "w-cht", name: "Chattogram Transit Store", location: "Chattogram, BD", skuCount: 620, capacity: 1000, pendingShip: 6 },
  { id: "w-tyo", name: "Tokyo Import Staging", location: "Akihabara, JP", skuCount: 340, capacity: 500, pendingShip: 2 },
];

/** Stock allocation per warehouse for the active vendor's top SKUs. */
export const WAREHOUSE_STOCK = [
  { sku: "AKI-DS-NZK-17", name: "Nezuko 1/7 Scale", dhk: 6, cht: 2, tyo: 0, total: 8 },
  { sku: "AKI-JJK-GJ-18", name: "Gojo Hollow Purple", dhk: 0, cht: 0, tyo: 0, total: 0 },
  { sku: "AKI-AOT-LV-17", name: "Levi ODM Slash", dhk: 2, cht: 1, tyo: 0, total: 3 },
  { sku: "AKI-DS-TNJ-NEN", name: "Tanjiro Nendoroid", dhk: 18, cht: 6, tyo: 0, total: 24 },
  { sku: "AKI-SXF-ANY-NEN", name: "Anya Nendoroid", dhk: 11, cht: 5, tyo: 0, total: 16 },
  { sku: "AKI-TTR-PL50", name: "Totoro Jumbo Plush", dhk: 8, cht: 2, tyo: 0, total: 10 },
];

// Vendor payout accounts + history
export interface PayoutAccount {
  id: string;
  method: "STRIPE" | "BANK" | "BKASH" | "NAGAD" | "PAYPAL";
  label: string;
  detail: string;
  isDefault: boolean;
  verified: boolean;
}

export const VENDOR_PAYOUT_ACCOUNTS: PayoutAccount[] = [
  { id: "pa-1", method: "BKASH", label: "bKash Merchant", detail: "01XX-***-456", isDefault: true, verified: true },
  { id: "pa-2", method: "BANK", label: "City Bank Ltd.", detail: "****-8842", isDefault: false, verified: true },
  { id: "pa-3", method: "STRIPE", label: "Stripe Connect", detail: "acct_1P***oQ", isDefault: false, verified: false },
];

export interface VendorPayout {
  id: string;
  date: string;
  amountMinor: number;
  method: string;
  destination: string;
  status: "PENDING" | "PROCESSING" | "PAID" | "FAILED";
}

export const VENDOR_PAYOUTS: VendorPayout[] = [
  { id: "vp-1", date: "2026-11-08", amountMinor: 184500, method: "BKASH", destination: "01XX-***-456", status: "PAID" },
  { id: "vp-2", date: "2026-11-01", amountMinor: 124000, method: "BANK", destination: "****-8842", status: "PAID" },
  { id: "vp-3", date: "2026-10-22", amountMinor: 92000, method: "NAGAD", destination: "01XX-***-123", status: "PAID" },
  { id: "vp-4", date: "2026-10-15", amountMinor: 64500, method: "BKASH", destination: "01XX-***-456", status: "PAID" },
  { id: "vp-5", date: "2026-10-01", amountMinor: 212000, method: "BANK", destination: "****-8842", status: "FAILED" },
];

// Monthly statements for the reports section
export interface MonthlyStatement {
  month: string;
  grossMinor: number;
  commissionMinor: number;
  taxMinor: number;
  refundsMinor: number;
  netMinor: number;
  orders: number;
}

export const VENDOR_STATEMENTS: MonthlyStatement[] = Array.from({ length: 6 }, (_, i) => {
  const d = new Date(2026, 10 - i, 1);
  const gross = 1200000 + Math.round(Math.sin(i) * 240000) + i * 60000;
  const commission = Math.round(gross * 0.10);
  const tax = Math.round(gross * 0.075);
  const refunds = Math.round(gross * 0.02);
  return {
    month: d.toLocaleString("en-US", { month: "short", year: "numeric" }),
    grossMinor: gross,
    commissionMinor: commission,
    taxMinor: tax,
    refundsMinor: refunds,
    netMinor: gross - commission - refunds,
    orders: Math.round(gross / 6200),
  };
});

// =====================================================================
// ADMIN DASHBOARD — platform level
// =====================================================================

// --- User accounts (extends the inline table in the old admin panel) ---
export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "SELLER" | "ADMIN";
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  orders: number;
  spentMinor: number;
  joined: string;
  avatarUrl?: string;
}

export const PLATFORM_USERS: PlatformUser[] = [
  { id: "u-1", name: "Otaku Demo", email: "otaku@demo.com", role: "CUSTOMER", status: "ACTIVE", orders: 12, spentMinor: 2840000, joined: "2024-03" },
  { id: "u-2", name: "Akihabara Direct", email: "shop@akihabara-direct.com", role: "SELLER", status: "ACTIVE", orders: 0, spentMinor: 0, joined: "2024-03", avatarUrl: VENDORS[0].logoUrl },
  { id: "u-3", name: "Rahim Karim", email: "rahim@example.com", role: "CUSTOMER", status: "ACTIVE", orders: 8, spentMinor: 1840000, joined: "2024-05" },
  { id: "u-4", name: "Sadia Akter", email: "sadia@example.com", role: "CUSTOMER", status: "ACTIVE", orders: 15, spentMinor: 4120000, joined: "2024-04" },
  { id: "u-5", name: "Tanvir Hasan", email: "tanvir@example.com", role: "CUSTOMER", status: "SUSPENDED", orders: 3, spentMinor: 580000, joined: "2024-08" },
  { id: "u-6", name: "Neon Otaku", email: "ops@neon-otaku.com", role: "SELLER", status: "ACTIVE", orders: 0, spentMinor: 0, joined: "2024-05", avatarUrl: VENDORS[2].logoUrl },
  { id: "u-7", name: "Manga Vault", email: "store@manga-vault.com", role: "SELLER", status: "ACTIVE", orders: 0, spentMinor: 0, joined: "2024-09", avatarUrl: VENDORS[3].logoUrl },
  { id: "u-8", name: "Snack Arc", email: "hello@snackarc.com", role: "SELLER", status: "SUSPENDED", orders: 0, spentMinor: 0, joined: "2026-11", avatarUrl: VENDORS[4].logoUrl },
  { id: "u-9", name: "Maya Rahman", email: "maya@example.com", role: "CUSTOMER", status: "BANNED", orders: 22, spentMinor: 6200000, joined: "2023-11" },
  { id: "u-10", name: "Finance Bot", email: "finance@otakubazaar.com", role: "ADMIN", status: "ACTIVE", orders: 0, spentMinor: 0, joined: "2024-01" },
];

// --- RBAC admin roles with granular permission toggles ---
export interface AdminRole {
  id: string;
  name: string;
  description: string;
  members: number;
  color: string;
  permissions: Record<string, boolean>;
}

export const ADMIN_PERMISSION_KEYS = [
  "users.view", "users.ban", "vendors.approve", "vendors.suspend",
  "finance.commission", "finance.payouts", "finance.ledger",
  "moderation.review", "moderation.remove", "taxonomy.edit",
  "marketing.vouchers", "marketing.broadcast", "system.settings",
  "audit.view",
] as const;

export const ADMIN_ROLES: AdminRole[] = [
  {
    id: "r-super", name: "Super Admin", description: "Full platform control", members: 2, color: "#f97a18",
    permissions: Object.fromEntries(ADMIN_PERMISSION_KEYS.map((k) => [k, true])),
  },
  {
    id: "r-finance", name: "Finance Manager", description: "Commission, payouts, ledger", members: 3, color: "#34d399",
    permissions: Object.fromEntries(ADMIN_PERMISSION_KEYS.map((k) => [k, ["finance.commission", "finance.payouts", "finance.ledger", "users.view"].includes(k)])),
  },
  {
    id: "r-mod", name: "Content Moderator", description: "Review & remove listings", members: 5, color: "#a78bfa",
    permissions: Object.fromEntries(ADMIN_PERMISSION_KEYS.map((k) => [k, ["moderation.review", "moderation.remove", "taxonomy.edit", "users.view"].includes(k)])),
  },
  {
    id: "r-support", name: "Support Agent", description: "Disputes, user lookups", members: 8, color: "#38bdf8",
    permissions: Object.fromEntries(ADMIN_PERMISSION_KEYS.map((k) => [k, ["users.view", "vendors.approve"].includes(k)])),
  },
];

// --- Vendor verification applications ---
export interface VendorApplication {
  id: string;
  shopName: string;
  ownerName: string;
  email: string;
  country: string;
  docType: string;
  docRef: string;
  appliedAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CHANGES_REQUESTED";
  logoUrl: string;
}

export const VENDOR_APPLICATIONS: VendorApplication[] = [
  { id: "a-1", shopName: "Snack Arc", ownerName: "Arif Chowdhury", email: "hello@snackarc.com", country: "Bangladesh", docType: "Trade License", docRef: "TL-DHK-22-8841", appliedAt: "2026-11-05", status: "PENDING", logoUrl: VENDORS[4].logoUrl },
  { id: "a-2", shopName: "Mochi Plush Co.", ownerName: "Nadia Hossain", email: "ops@mochiplush.com", country: "Bangladesh", docType: "Trade License", docRef: "TL-DHK-21-4410", appliedAt: "2024-08-10", status: "APPROVED", logoUrl: VENDORS[5].logoUrl },
  { id: "a-3", shopName: "KyoAni Prints", ownerName: "Mei Lin", email: "mei@kyoaniprints.com", country: "Singapore", docType: "Business Reg", docRef: "SG-2019-55123", appliedAt: "2026-11-09", status: "CHANGES_REQUESTED", logoUrl: "/images/5897b6572415.jpg" },
  { id: "a-4", shopName: "OtakuByte", ownerName: "Fahim Reza", email: "fahim@otakubyte.com", country: "Bangladesh", docType: "NID + Trade License", docRef: "NID-99-1234 / TL-CTG-23-112", appliedAt: "2026-11-11", status: "PENDING", logoUrl: "/images/81110a22495b.jpg" },
];

// --- Commission engine rules (global / category / vendor overrides) ---
export interface CommissionRule {
  id: string;
  scope: "GLOBAL" | "CATEGORY" | "VENDOR";
  target: string;
  rate: number; // 0..1
}

export const COMMISSION_RULES: CommissionRule[] = [
  { id: "c-global", scope: "GLOBAL", target: "All categories & vendors", rate: 0.10 },
  { id: "c-fig", scope: "CATEGORY", target: "Scale Figures", rate: 0.12 },
  { id: "c-snk", scope: "CATEGORY", target: "Otaku Snacks", rate: 0.06 },
  { id: "c-man", scope: "CATEGORY", target: "Manga & Novels", rate: 0.07 },
  { id: "c-aki", scope: "VENDOR", target: "Akihabara Direct", rate: 0.10 },
  { id: "c-neo", scope: "VENDOR", target: "Neon Otaku Collective", rate: 0.12 },
  { id: "c-ghb", scope: "VENDOR", target: "GeekHaven BD", rate: 0.08 },
];

// --- Payout requests from vendors pending admin review ---
export interface PayoutRequest {
  id: string;
  vendorId: string;
  vendorName: string;
  amountMinor: number;
  method: "STRIPE" | "BANK" | "BKASH" | "NAGAD";
  destination: string;
  requestedAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "PAID";
}

export const PAYOUT_REQUESTS: PayoutRequest[] = [
  { id: "pr-1", vendorId: "v-aki", vendorName: "Akihabara Direct", amountMinor: 184500, method: "BKASH", destination: "01XX-***-456", requestedAt: "2026-11-12", status: "PENDING" },
  { id: "pr-2", vendorId: "v-neo", vendorName: "Neon Otaku Collective", amountMinor: 92400, method: "STRIPE", destination: "acct_1P***oQ", requestedAt: "2026-11-12", status: "PENDING" },
  { id: "pr-3", vendorId: "v-ghb", vendorName: "GeekHaven BD", amountMinor: 62300, method: "NAGAD", destination: "01XX-***-123", requestedAt: "2026-11-10", status: "PENDING" },
  { id: "pr-4", vendorId: "v-mng", vendorName: "Manga Vault", amountMinor: 41800, method: "BANK", destination: "****-8842", requestedAt: "2026-11-09", status: "APPROVED" },
  { id: "pr-5", vendorId: "v-gam", vendorName: "GlitchGear", amountMinor: 73900, method: "BKASH", destination: "01XX-***-789", requestedAt: "2026-11-08", status: "PAID" },
  { id: "pr-6", vendorId: "v-plu", vendorName: "Mochi Plush Co.", amountMinor: 88100, method: "BANK", destination: "****-2200", requestedAt: "2026-11-06", status: "REJECTED" },
];

// --- Financial ledger (30d) ---
export const FINANCIAL_LEDGER_30D = Array.from({ length: 30 }, (_, i) => {
  const day = new Date(2026, 10, 14 - 29 + i);
  const gmv = 480000 + Math.sin(i / 4) * 220000 + (i % 7 === 5 ? 280000 : 0) + Math.sin(i * 11.7) * 60000;
  return {
    date: day.toISOString().slice(0, 10),
    gmv: Math.round(gmv),
    commission: Math.round(gmv * 0.10),
    tax: Math.round(gmv * 0.075),
    refunds: Math.round(gmv * 0.018),
    fees: Math.round(gmv * 0.012),
  };
});

export const FINANCIAL_SUMMARY = (() => {
  const sum = (k: "gmv" | "commission" | "tax" | "refunds" | "fees") =>
    FINANCIAL_LEDGER_30D.reduce((s, d) => s + d[k], 0);
  return {
    gmv: sum("gmv"),
    commission: sum("commission"),
    tax: sum("tax"),
    refunds: sum("refunds"),
    fees: sum("fees"),
    net: sum("commission") - sum("refunds") + sum("fees"),
  };
})();

// --- Disputes & refund arbitration ---
export interface Dispute {
  id: string;
  orderCode: string;
  buyer: string;
  vendorName: string;
  amountMinor: number;
  reason: string;
  status: "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "REFUNDED";
  openedAt: string;
}

export const DISPUTES: Dispute[] = [
  { id: "dp-1", orderCode: "OTK-7F3K9", buyer: "Rahim K.", vendorName: "Akihabara Direct", amountMinor: 294000, reason: "Item arrived damaged", status: "OPEN", openedAt: "2026-11-12" },
  { id: "dp-2", orderCode: "OTK-92H1L", buyer: "Sadia A.", vendorName: "Neon Otaku Collective", amountMinor: 245000, reason: "Wrong size shipped", status: "UNDER_REVIEW", openedAt: "2026-11-11" },
  { id: "dp-3", orderCode: "OTK-LN5MR", buyer: "Tanvir H.", vendorName: "Manga Vault", amountMinor: 733000, reason: "Non-delivery", status: "OPEN", openedAt: "2026-11-10" },
  { id: "dp-4", orderCode: "OTK-44AB1", buyer: "Maya R.", vendorName: "GeekHaven BD", amountMinor: 549000, reason: "Bootleg suspected", status: "RESOLVED", openedAt: "2026-11-06" },
  { id: "dp-5", orderCode: "OTK-88C2D", buyer: "Imran S.", vendorName: "Akihabara Direct", amountMinor: 168000, reason: "Chargeback — item not as described", status: "REFUNDED", openedAt: "2026-11-02" },
];

// --- Content moderation queue ---
export interface ModerationItem {
  id: string;
  type: "PRODUCT" | "REVIEW" | "VENDOR";
  target: string;
  vendorName?: string;
  reason: string;
  reportedAt: string;
  status: "OPEN" | "RESOLVED" | "REMOVED";
}

export const MODERATION_QUEUE: ModerationItem[] = [
  { id: "m-1", type: "PRODUCT", target: "Akira Mechanical Keyboard", vendorName: "Neon Otaku Collective", reason: "Price manipulation", reportedAt: "2026-11-12", status: "OPEN" },
  { id: "m-2", type: "REVIEW", target: "on Nezuko Scale Figure", reason: "Spam content", reportedAt: "2026-11-11", status: "OPEN" },
  { id: "m-3", type: "VENDOR", target: "Snack Arc", reason: "Unverified seller / no license", reportedAt: "2026-11-10", status: "OPEN" },
  { id: "m-4", type: "PRODUCT", target: "Berserk Deluxe Vol. 1", vendorName: "Manga Vault", reason: "Copyright concern (bootleg scan)", reportedAt: "2026-11-09", status: "RESOLVED" },
  { id: "m-5", type: "PRODUCT", target: "Evangelion Signed Print", vendorName: "Akihabara Direct", reason: "Authenticity of signature disputed", reportedAt: "2026-11-08", status: "OPEN" },
  { id: "m-6", type: "REVIEW", target: "on Gojo Nendoroid", reason: "Harassment in comment", reportedAt: "2026-11-07", status: "REMOVED" },
];

// --- Homepage / promotional banners ---
export interface Banner {
  id: string;
  slot: "HERO" | "FLASH" | "SEASONAL" | "FEATURED_VENDOR";
  title: string;
  subtitle: string;
  status: "LIVE" | "SCHEDULED" | "DRAFT";
  clicks: number;
  startsAt: string;
  endsAt: string;
}

export const BANNERS: Banner[] = [
  { id: "b-1", slot: "HERO", title: "Winter 2026 Anime Season Drop", subtitle: "Frieren · Solo Leveling S2 · Bleach TYBW", status: "LIVE", clicks: 18420, startsAt: "2026-11-01", endsAt: "2026-12-15" },
  { id: "b-2", slot: "FLASH", title: "11.11 Figure Flash Sale", subtitle: "Up to 40% off scale figures", status: "LIVE", clicks: 9210, startsAt: "2026-11-11", endsAt: "2026-11-13" },
  { id: "b-3", slot: "SEASONAL", title: "Christmas Otaku Specials", subtitle: "Gift bundles & limited collabs", status: "SCHEDULED", clicks: 0, startsAt: "2026-12-01", endsAt: "2026-12-25" },
  { id: "b-4", slot: "FEATURED_VENDOR", title: "Spotlight: Akihabara Direct", subtitle: "Authentic importer of the month", status: "LIVE", clicks: 4180, startsAt: "2026-11-05", endsAt: "2026-11-30" },
];

// --- Voucher / coupon campaigns ---
export interface VoucherCampaign {
  id: string;
  code: string;
  type: "PERCENT" | "FLAT";
  value: number;
  scope: "SITE" | "CATEGORY" | "VENDOR" | "PREORDER";
  minOrderMinor: number;
  used: number;
  limit: number;
  startsAt: string;
  endsAt: string;
  status: "ACTIVE" | "SCHEDULED" | "EXPIRED";
}

export const VOUCHER_CAMPAIGNS: VoucherCampaign[] = [
  { id: "v-1", code: "OTAKU10", type: "PERCENT", value: 10, scope: "SITE", minOrderMinor: 50000, used: 1842, limit: 5000, startsAt: "2026-11-01", endsAt: "2026-12-31", status: "ACTIVE" },
  { id: "v-2", code: "NEON25", type: "PERCENT", value: 25, scope: "PREORDER", minOrderMinor: 500000, used: 312, limit: 1000, startsAt: "2026-11-01", endsAt: "2026-12-31", status: "ACTIVE" },
  { id: "v-3", code: "WEEB500", type: "FLAT", value: 50000, scope: "SITE", minOrderMinor: 200000, used: 640, limit: 2000, startsAt: "2026-11-01", endsAt: "2026-12-31", status: "ACTIVE" },
  { id: "v-4", code: "FIGURE15", type: "PERCENT", value: 15, scope: "CATEGORY", minOrderMinor: 100000, used: 220, limit: 800, startsAt: "2026-11-11", endsAt: "2026-11-13", status: "EXPIRED" },
  { id: "v-5", code: "XMASGIFT", type: "FLAT", value: 30000, scope: "SITE", minOrderMinor: 150000, used: 0, limit: 3000, startsAt: "2026-12-01", endsAt: "2026-12-25", status: "SCHEDULED" },
];

// --- Broadcasts / push notifications ---
export interface Broadcast {
  id: string;
  channel: "EMAIL" | "PUSH" | "INAPP";
  audience: string;
  subject: string;
  sentAt: string;
  reach: number;
  openRate: number;
  status: "SENT" | "SCHEDULED" | "DRAFT";
}

export const BROADCASTS: Broadcast[] = [
  { id: "bc-1", channel: "EMAIL", audience: "All customers", subject: "Winter 2026 anime season is here 🎉", sentAt: "2026-11-01", reach: 4821, openRate: 0.38, status: "SENT" },
  { id: "bc-2", channel: "PUSH", audience: "Wishlist holders", subject: "Gojo Hollow Purple is back in stock", sentAt: "2026-11-10", reach: 1284, openRate: 0.52, status: "SENT" },
  { id: "bc-3", channel: "INAPP", audience: "All vendors", subject: "11.11 flash sale: opt in by Nov 10", sentAt: "2026-11-08", reach: 8, openRate: 1.0, status: "SENT" },
  { id: "bc-4", channel: "EMAIL", audience: "Pre-order customers", subject: "Your deposit is confirmed — ETA Feb 2027", sentAt: "2026-11-12", reach: 312, openRate: 0.61, status: "SENT" },
  { id: "bc-5", channel: "PUSH", audience: "All customers", subject: "Christmas otaku specials launching Dec 1", sentAt: "2026-12-01", reach: 0, openRate: 0, status: "SCHEDULED" },
];

// --- Audit logs & security monitoring ---
export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
  ip: string;
  severity: "INFO" | "WARN" | "CRITICAL";
}

export const AUDIT_LOGS: AuditLog[] = [
  { id: "al-1", actor: "admin@otakubazaar.com", action: "Approved vendor payout", target: "pr-4 (Manga Vault)", time: "2026-11-12 14:22", ip: "103.21.0.4", severity: "INFO" },
  { id: "al-2", actor: "finance@otakubazaar.com", action: "Updated commission rate", target: "Scale Figures → 12%", time: "2026-11-12 11:05", ip: "103.21.0.9", severity: "INFO" },
  { id: "al-3", actor: "mod@otakubazaar.com", action: "Removed product", target: "Berserk bootleg scan", time: "2026-11-11 18:40", ip: "103.21.0.12", severity: "WARN" },
  { id: "al-4", actor: "unknown", action: "Failed login x12", target: "admin@otakubazaar.com", time: "2026-11-11 03:12", ip: "45.137.21.8", severity: "CRITICAL" },
  { id: "al-5", actor: "admin@otakubazaar.com", action: "Suspended user", target: "u-5 (Tanvir Hasan)", time: "2026-11-10 09:18", ip: "103.21.0.4", severity: "WARN" },
  { id: "al-6", actor: "system", action: "Rate-limit triggered", target: "/api/products (1.2k req/min)", time: "2026-11-09 22:01", ip: "—", severity: "WARN" },
];

// --- Localization & currency ---
export const CURRENCIES = [
  { code: "BDT", name: "Bangladeshi Taka", symbol: "৳", rate: 1, default: true },
  { code: "USD", name: "US Dollar", symbol: "$", rate: 0.0091, default: false },
  { code: "INR", name: "Indian Rupee", symbol: "₹", rate: 0.76, default: false },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", rate: 1.42, default: false },
];

export const REGION_TAX_RATES = [
  { region: "Bangladesh", vat: 0.075, active: true },
  { region: "India (GST)", vat: 0.18, active: true },
  { region: "Singapore (GST)", vat: 0.09, active: true },
  { region: "Japan (JCT)", vat: 0.10, active: false },
];

export const LANGUAGES = [
  { code: "en", name: "English", coverage: 1.0, active: true },
  { code: "bn", name: "Bengali", coverage: 0.92, active: true },
  { code: "hi", name: "Hindi", coverage: 0.64, active: false },
  { code: "ja", name: "Japanese", coverage: 0.31, active: false },
];

// --- Platform analytics (traffic / conversion / top series) ---
export const TRAFFIC_SOURCES = [
  { source: "Organic Search", value: 42, color: "#f97a18" },
  { source: "Direct", value: 24, color: "#fba75a" },
  { source: "Social", value: 18, color: "#a78bfa" },
  { source: "Referral", value: 10, color: "#38bdf8" },
  { source: "Email", value: 6, color: "#34d399" },
];

export const CONVERSION_FUNNEL = [
  { stage: "Visitors", count: 48210 },
  { stage: "Product views", count: 22480 },
  { stage: "Add to cart", count: 6120 },
  { stage: "Checkout", count: 2840 },
  { stage: "Purchase", count: 1842 },
];

export const TOP_SERIES = [
  { name: "Demon Slayer", revenue: 2840000, products: 8 },
  { name: "Jujutsu Kaisen", revenue: 2410000, products: 6 },
  { name: "Attack on Titan", revenue: 1680000, products: 4 },
  { name: "One Piece", revenue: 1520000, products: 5 },
  { name: "Chainsaw Man", revenue: 1240000, products: 4 },
  { name: "Spy x Family", revenue: 980000, products: 3 },
];

// =====================================================================
// SELLER DASHBOARD — daily operations level
// =====================================================================

// --- Product variants / attributes ---
export interface ProductVariant {
  productId: string;
  productTitle: string;
  sku: string;
  options: { name: string; value: string }[];
  stock: number;
  priceMinor: number;
}

export const PRODUCT_VARIANTS: ProductVariant[] = [
  { productId: "p-020", productTitle: "Tanjiro Cosplay Set", sku: "GHB-DS-TNJ-S", options: [{ name: "Size", value: "S" }], stock: 3, priceMinor: 549000 },
  { productId: "p-020", productTitle: "Tanjiro Cosplay Set", sku: "GHB-DS-TNJ-M", options: [{ name: "Size", value: "M" }], stock: 4, priceMinor: 549000 },
  { productId: "p-020", productTitle: "Tanjiro Cosplay Set", sku: "GHB-DS-TNJ-L", options: [{ name: "Size", value: "L" }], stock: 3, priceMinor: 549000 },
  { productId: "p-020", productTitle: "Tanjiro Cosplay Set", sku: "GHB-DS-TNJ-XL", options: [{ name: "Size", value: "XL" }], stock: 2, priceMinor: 549000 },
  { productId: "p-002", productTitle: "Gojo Hollow Purple Fig", sku: "AKI-JJK-GJ-STD", options: [{ name: "Edition", value: "Standard" }], stock: 0, priceMinor: 3120000 },
  { productId: "p-002", productTitle: "Gojo Hollow Purple Fig", sku: "AKI-JJK-GJ-LMT", options: [{ name: "Edition", value: "Limited Exclusive" }], stock: 0, priceMinor: 3680000 },
];

// --- Pre-order batches (fulfillment tracking) ---
export interface PreOrderBatch {
  id: string;
  productId: string;
  productTitle: string;
  manufacturer: string;
  expectedArrival: string;
  depositCount: number;
  units: number;
  status: "AWAITING_STOCK" | "IN_TRANSIT" | "ARRIVED" | "SHIPPING";
}

export const PREORDER_BATCHES: PreOrderBatch[] = [
  { id: "po-1", productId: "p-002", productTitle: "Gojo Hollow Purple 1/8", manufacturer: "Megahouse", expectedArrival: "2027-02-28", depositCount: 96, units: 120, status: "AWAITING_STOCK" },
  { id: "po-2", productId: "p-005", productTitle: "Luffy Gear 5 1/8", manufacturer: "Bandai", expectedArrival: "2027-04-15", depositCount: 32, units: 50, status: "AWAITING_STOCK" },
  { id: "po-3", productId: "p-007", productTitle: "Denji Chainsaw Hybrid 1/7", manufacturer: "Good Smile", expectedArrival: "2027-03-20", depositCount: 58, units: 60, status: "AWAITING_STOCK" },
];

// --- Seller orders (richer than the inline demo) ---
export interface SellerOrder {
  code: string;
  customer: string;
  items: number;
  totalMinor: number;
  status: "PENDING" | "PROCESSING" | "READY_TO_SHIP" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  date: string;
  carrier?: string;
  tracking?: string;
  channel: "ONLINE" | "PREORDER";
}

export const SELLER_ORDERS: SellerOrder[] = [
  { code: "OTK-X1A2", customer: "Rahim K.", items: 2, totalMinor: 294000, status: "PENDING", date: "2026-11-12", channel: "ONLINE" },
  { code: "OTK-B3C4", customer: "Sadia A.", items: 1, totalMinor: 245000, status: "PROCESSING", date: "2026-11-11", channel: "ONLINE" },
  { code: "OTK-D5E6", customer: "Tanvir H.", items: 3, totalMinor: 712000, status: "READY_TO_SHIP", date: "2026-11-10", channel: "ONLINE" },
  { code: "OTK-F7G8", customer: "Maya R.", items: 1, totalMinor: 385000, status: "SHIPPED", date: "2026-11-08", carrier: "Pathao", tracking: "PATHAO-OX-21848", channel: "ONLINE" },
  { code: "OTK-H9I0", customer: "Imran S.", items: 2, totalMinor: 168000, status: "DELIVERED", date: "2026-11-05", carrier: "BD Express", tracking: "BD-EXPRESS-8K29L", channel: "ONLINE" },
  { code: "OTK-PRE9Q", customer: "Nadia H.", items: 1, totalMinor: 800000, status: "PROCESSING", date: "2026-11-12", channel: "PREORDER" },
  { code: "OTK-J2K3", customer: "Arif C.", items: 1, totalMinor: 98000, status: "CANCELLED", date: "2026-11-09", channel: "ONLINE" },
];

// --- Customer support: live chat threads ---
export interface ChatMessage { from: "buyer" | "seller"; text: string; time: string }
export interface ChatThread {
  id: string;
  customer: string;
  product: string;
  unread: number;
  status: "OPEN" | "ANSWERED";
  updatedAt: string;
  messages: ChatMessage[];
}

export const CHAT_THREADS: ChatThread[] = [
  {
    id: "ct-1", customer: "Rahim K.", product: "Nezuko Scale Figure", unread: 2, status: "OPEN", updatedAt: "2026-11-12 13:40",
    messages: [
      { from: "buyer", text: "Is the base magnetic? Will it hold the figure securely?", time: "13:36" },
      { from: "seller", text: "Yes — magnetic base with a locking pin. Holds up to 1.5kg.", time: "13:38" },
      { from: "buyer", text: "Perfect. And shipping to Chattogram?", time: "13:40" },
    ],
  },
  {
    id: "ct-2", customer: "Maya R.", product: "Gojo Nendoroid", unread: 0, status: "ANSWERED", updatedAt: "2026-11-11 10:12",
    messages: [
      { from: "buyer", text: "When does it ship?", time: "10:08" },
      { from: "seller", text: "Ships next business day via Pathao. 2-3 days nationwide.", time: "10:12" },
    ],
  },
  {
    id: "ct-3", customer: "Tanvir H.", product: "Akira Keyboard", unread: 1, status: "OPEN", updatedAt: "2026-11-10 18:55",
    messages: [
      { from: "buyer", text: "Are the switches hot-swap? Can I put silent reds?", time: "18:55" },
    ],
  },
];

// --- Return / exchange requests ---
export interface ReturnRequest {
  id: string;
  orderCode: string;
  buyer: string;
  product: string;
  reason: string;
  type: "REFUND" | "EXCHANGE";
  status: "REQUESTED" | "APPROVED" | "DENIED" | "COMPLETED";
  date: string;
}

export const RETURN_REQUESTS: ReturnRequest[] = [
  { id: "rr-1", orderCode: "OTK-7F3K9", buyer: "Rahim K.", product: "Nezuko Scale Figure", reason: "Box crushed in transit", type: "EXCHANGE", status: "REQUESTED", date: "2026-11-12" },
  { id: "rr-2", orderCode: "OTK-92H1L", buyer: "Sadia A.", product: "Gojo Hoodie", reason: "Wrong size (ordered M, got L)", type: "EXCHANGE", status: "APPROVED", date: "2026-11-11" },
  { id: "rr-3", orderCode: "OTK-44AB1", buyer: "Maya R.", product: "Tanjiro Cosplay Set", reason: "Doesn't fit", type: "REFUND", status: "DENIED", date: "2026-11-09" },
  { id: "rr-4", orderCode: "OTK-H9I0", buyer: "Imran S.", product: "Berserk Deluxe Vol. 1", reason: "Duplicate gift", type: "REFUND", status: "COMPLETED", date: "2026-11-06" },
];

// --- Product reviews & ratings ---
export interface ProductReview {
  id: string;
  productId: string;
  productTitle: string;
  rating: number;
  buyer: string;
  comment: string;
  date: string;
  status: "PUBLISHED" | "FLAGGED";
  vendorReply?: string;
}

export const PRODUCT_REVIEWS: ProductReview[] = [
  { id: "rv-1", productId: "p-001", productTitle: "Nezuko Scale Figure", rating: 5, buyer: "Sadia A.", comment: "Absolutely stunning. Paint app is flawless, magnetic base is genius.", date: "2026-11-10", status: "PUBLISHED", vendorReply: "Thank you! Glad you love it 🧡" },
  { id: "rv-2", productId: "p-001", productTitle: "Nezuko Scale Figure", rating: 4, buyer: "Tanvir H.", comment: "Beautiful but the box had a dented corner.", date: "2026-11-08", status: "PUBLISHED" },
  { id: "rv-3", productId: "p-011", productTitle: "Anya Nendoroid", rating: 5, buyer: "Maya R.", comment: "The smug face plate alone is worth it. 10/10.", date: "2026-11-09", status: "PUBLISHED" },
  { id: "rv-4", productId: "p-040", productTitle: "Berserk Deluxe Vol. 1", rating: 1, buyer: "Imran S.", comment: "THIS IS A BOOTLEG SCAN — REPORTING", date: "2026-11-07", status: "FLAGGED" },
];

// --- Seller performance metrics ---
export const SELLER_PERF_14D = VENDOR_PERF_14D; // same underlying series

export const SELLER_METRICS = {
  revenue30d: SELLER_PERF_14D.reduce((s, d) => s + d.revenue, 0) * 2.1,
  orders30d: SELLER_PERF_14D.reduce((s, d) => s + d.orders, 0) * 2.1,
  units30d: SELLER_PERF_14D.reduce((s, d) => s + d.units, 0) * 2.1,
  cancellationRate: 0.034,
  fulfillmentSpeedHrs: 18.4,
  repeatCustomerRate: 0.28,
};

export const FULFILLMENT_STAGES = [
  { stage: "New Orders", key: "PENDING", count: 8, color: "#f97a18" },
  { stage: "Processing", key: "PROCESSING", count: 12, color: "#fba75a" },
  { stage: "Ready to Ship", key: "READY_TO_SHIP", count: 5, color: "#a78bfa" },
  { stage: "Shipped", key: "SHIPPED", count: 24, color: "#38bdf8" },
  { stage: "Delivered", key: "DELIVERED", count: 142, color: "#34d399" },
];

// =====================================================================
// Small re-exports so dashboards import from one place
// =====================================================================
export { formatCurrency, VENDORS, PRODUCTS };
