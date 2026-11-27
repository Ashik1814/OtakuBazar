// =====================================================================
// OtakuBazaar — Mock catalog data
// Drives the SPA storefront, catalog, dashboards, and seller analytics.
// In production these records are seeded into Prisma via /scripts/seed.ts.
// =====================================================================

export type ProductStatus = "IN_STOCK" | "PRE_ORDER" | "BACKORDER" | "DISCONTINUED";
export type ReservationType = "FULL" | "DEPOSIT";

export interface MockProduct {
  id: string;
  slug: string;
  title: string;
  description: string;
  vendorId: string;
  vendorName: string;
  category: string;        // top-level category slug
  categoryName: string;
  subCategory?: string;
  franchise?: string;
  character?: string;
  priceMinor: number;
  salePriceMinor?: number;
  currency: string;
  stock: number;
  sku: string;
  status: ProductStatus;
  releaseDate?: string;    // ISO for pre-orders
  depositMinor?: number;
  rating: number;
  ratingCount: number;
  tags: string[];
  imageUrl: string;
  gallery?: string[];
  isFeatured: boolean;
  isLimited: boolean;
  soldCount: number;
  viewCount: number;
}

export interface MockVendor {
  id: string;
  slug: string;
  shopName: string;
  ownerId: string;
  logoUrl: string;
  bannerUrl: string;
  description: string;
  status: "PENDING" | "APPROVED" | "SUSPENDED";
  commissionRate: number;
  rating: number;
  totalSalesMinor: number;
  balanceMinor: number;
  productCount: number;
  followerCount: number;
  joinedAt: string;
}

export interface MockCategory {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  icon: string;
  accentColor: string;
  productCount: number;
  displayOrder: number;
}

export interface MockFranchise {
  id: string;
  name: string;
  slug: string;
  studio: string;
  productCount: number;
}

// ---------------------------------------------------------------------
// Categories — multi-level hierarchy
// ---------------------------------------------------------------------

export const CATEGORIES: MockCategory[] = [
  { id: "c-fig",  name: "Scale Figures",     slug: "figures",     icon: "Figure",     accentColor: "#f97a18", productCount: 0, displayOrder: 1 },
  { id: "c-nen",  name: "Nendoroids",        slug: "nendoroids",  icon: "Smile",      accentColor: "#f97a18", productCount: 0, displayOrder: 2 },
  { id: "c-cos",  name: "Cosplay",           slug: "cosplay",     icon: "Shirt",      accentColor: "#f97a18", productCount: 0, displayOrder: 3 },
  { id: "c-app",  name: "Apparel",           slug: "apparel",     icon: "Shirt",      accentColor: "#f97a18", productCount: 0, displayOrder: 4 },
  { id: "c-man",  name: "Manga & Novels",    slug: "manga",       icon: "BookOpen",   accentColor: "#f97a18", productCount: 0, displayOrder: 5 },
  { id: "c-plu",  name: "Plushies",          slug: "plushies",    icon: "Heart",      accentColor: "#f97a18", productCount: 0, displayOrder: 6 },
  { id: "c-lam",  name: "LED Lamps",         slug: "led-lamps",   icon: "Lightbulb",  accentColor: "#f97a18", productCount: 0, displayOrder: 7 },
  { id: "c-key",  name: "Keychains",         slug: "keychains",   icon: "Key",        accentColor: "#f97a18", productCount: 0, displayOrder: 8 },
  { id: "c-pos",  name: "Posters & Art",     slug: "posters",     icon: "Image",      accentColor: "#f97a18", productCount: 0, displayOrder: 9 },
  { id: "c-gam",  name: "Gaming Gear",       slug: "gaming-gear", icon: "Gamepad2",   accentColor: "#f97a18", productCount: 0, displayOrder: 10 },
  { id: "c-col",  name: "Collectibles",      slug: "collectibles",icon: "Gem",        accentColor: "#f97a18", productCount: 0, displayOrder: 11 },
  { id: "c-sna",  name: "Otaku Snacks",      slug: "snacks",      icon: "Candy",      accentColor: "#f97a18", productCount: 0, displayOrder: 12 },
];

// ---------------------------------------------------------------------
// Franchises (Anime Series)
// ---------------------------------------------------------------------

export const FRANCHISES: MockFranchise[] = [
  { id: "f-ds",   name: "Demon Slayer",      slug: "demon-slayer",      studio: "Ufotable",   productCount: 0 },
  { id: "f-jjk",  name: "Jujutsu Kaisen",    slug: "jujutsu-kaisen",    studio: "MAPPA",      productCount: 0 },
  { id: "f-aot",  name: "Attack on Titan",   slug: "attack-on-titan",   studio: "WIT/MAPPA",  productCount: 0 },
  { id: "f-mha",  name: "My Hero Academia",  slug: "my-hero-academia",  studio: "Bones",      productCount: 0 },
  { id: "f-op",   name: "One Piece",         slug: "one-piece",         studio: "Toei",       productCount: 0 },
  { id: "f-m",    name: "Naruto",            slug: "naruto",            studio: "Pierrot",    productCount: 0 },
  { id: "f-csm",  name: "Chainsaw Man",      slug: "chainsaw-man",      studio: "MAPPA",      productCount: 0 },
  { id: "f-spy",  name: "Spy x Family",      slug: "spy-x-family",      studio: "WIT/Clover", productCount: 0 },
  { id: "f-fb",   name: "Frieren",           slug: "frieren",           studio: "Madhouse",   productCount: 0 },
  { id: "f-vb",   name: "Vinland Saga",      slug: "vinland-saga",      studio: "WIT/MAPPA",  productCount: 0 },
  { id: "f-bl",   name: "Bleach",            slug: "bleach",            studio: "Pierrot",    productCount: 0 },
  { id: "f-opm",  name: "One Punch Man",     slug: "one-punch-man",     studio: "Madhouse",   productCount: 0 },
];

// ---------------------------------------------------------------------
// Vendors
// ---------------------------------------------------------------------

export const VENDORS: MockVendor[] = [
  {
    id: "v-aki",
    slug: "akihabara-direct",
    shopName: "Akihabara Direct",
    ownerId: "u-seller-1",
    logoUrl: "/images/ee93d5710a96.jpg",
    bannerUrl: "/images/1c67ff9bd6b5.jpg",
    description: "Direct importer of authentic scale figures and limited-edition collectibles from Tokyo.",
    status: "APPROVED",
    commissionRate: 0.10,
    rating: 4.8,
    totalSalesMinor: 4823000,
    balanceMinor: 184500,
    productCount: 0,
    followerCount: 12840,
    joinedAt: "2024-03-12",
  },
  {
    id: "v-ghb",
    slug: "geek-haven-bd",
    shopName: "GeekHaven BD",
    ownerId: "u-seller-2",
    logoUrl: "/images/f5b8fd469273.jpg",
    bannerUrl: "/images/cb07233e5d9e.jpg",
    description: "Local cosplay atelier crafting custom-tailored costumes and props for the Bangladeshi otaku community.",
    status: "APPROVED",
    commissionRate: 0.08,
    rating: 4.6,
    totalSalesMinor: 1940000,
    balanceMinor: 62300,
    productCount: 0,
    followerCount: 5210,
    joinedAt: "2024-07-22",
  },
  {
    id: "v-neo",
    slug: "neon-otaku-collective",
    shopName: "Neon Otaku Collective",
    ownerId: "u-seller-3",
    logoUrl: "/images/0c8508be7c80.jpg",
    bannerUrl: "/images/468d585e8cfc.jpg",
    description: "Designer LED lamps, neon signage, and custom gaming gear for the cyberpunk-weeb crossover.",
    status: "APPROVED",
    commissionRate: 0.12,
    rating: 4.9,
    totalSalesMinor: 3118000,
    balanceMinor: 92400,
    productCount: 0,
    followerCount: 8950,
    joinedAt: "2024-05-09",
  },
  {
    id: "v-mng",
    slug: "manga-vault",
    shopName: "Manga Vault",
    ownerId: "u-seller-4",
    logoUrl: "/images/f8e679a1304f.jpg",
    bannerUrl: "/images/d78c99c513a0.jpg",
    description: "Largest collection of imported manga volumes, light novels, and art books in South Asia.",
    status: "APPROVED",
    commissionRate: 0.07,
    rating: 4.7,
    totalSalesMinor: 1562000,
    balanceMinor: 41800,
    productCount: 0,
    followerCount: 6420,
    joinedAt: "2024-09-01",
  },
  {
    id: "v-snk",
    slug: "snack-arc",
    shopName: "Snack Arc",
    ownerId: "u-seller-5",
    logoUrl: "/images/c95d645be44e.svg",
    bannerUrl: "/images/fdd08b9aa11b.svg",
    description: "Imported Japanese snacks, KitKat seasonal flavors, ramen bundles, and limited-run collab drinks.",
    status: "PENDING",
    commissionRate: 0.10,
    rating: 0,
    totalSalesMinor: 0,
    balanceMinor: 0,
    productCount: 0,
    followerCount: 0,
    joinedAt: "2026-11-05",
  },
  {
    id: "v-plu",
    slug: "mochi-plush-co",
    shopName: "Mochi Plush Co.",
    ownerId: "u-seller-6",
    logoUrl: "/images/5897b6572415.jpg",
    bannerUrl: "/images/4fcf90e4260c.jpg",
    description: "Hand-stitched plushies and cushions — chibi mascots, dakimakura, and squishy keychain plush made in Dhaka.",
    status: "APPROVED",
    commissionRate: 0.09,
    rating: 4.8,
    totalSalesMinor: 2210000,
    balanceMinor: 88100,
    productCount: 0,
    followerCount: 7340,
    joinedAt: "2024-08-14",
  },
  {
    id: "v-key",
    slug: "keycraft-bd",
    shopName: "KeyCraft BD",
    ownerId: "u-seller-7",
    logoUrl: "/images/6adf0f001586.jpg",
    bannerUrl: "/images/616f4058dad0.svg",
    description: "Laser-engraved acrylic keychains, rubber straps, and ita-bag inserts featuring seasonal anime drops.",
    status: "APPROVED",
    commissionRate: 0.08,
    rating: 4.5,
    totalSalesMinor: 980000,
    balanceMinor: 31200,
    productCount: 0,
    followerCount: 3120,
    joinedAt: "2025-01-30",
  },
  {
    id: "v-pos",
    slug: "pixel-prints-studio",
    shopName: "Pixel Prints Studio",
    ownerId: "u-seller-8",
    logoUrl: "/images/76be04845f2c.jpg",
    bannerUrl: "/images/757e30e4ce3b.jpg",
    description: "Gallery-grade posters, washi tape, and framed art prints from independent South Asian illustrators.",
    status: "APPROVED",
    commissionRate: 0.10,
    rating: 4.7,
    totalSalesMinor: 1340000,
    balanceMinor: 47600,
    productCount: 0,
    followerCount: 4870,
    joinedAt: "2024-11-19",
  },
  {
    id: "v-gam",
    slug: "glitchgear",
    shopName: "GlitchGear",
    ownerId: "u-seller-9",
    logoUrl: "/images/81110a22495b.jpg",
    bannerUrl: "/images/79f192618a58.jpg",
    description: "Custom mechanical keyboards, anime mousepads, and RGB desk gear for the cyberpunk-weeb crossover.",
    status: "APPROVED",
    commissionRate: 0.11,
    rating: 4.6,
    totalSalesMinor: 2680000,
    balanceMinor: 73900,
    productCount: 0,
    followerCount: 9210,
    joinedAt: "2024-06-03",
  },
];

// ---------------------------------------------------------------------
// Products — 48 across all categories
// ---------------------------------------------------------------------

// Real image URLs are now injected per-product from the fetched OSS library.
const img = (slug: string) => slug;

export const PRODUCTS: MockProduct[] = [
  // ===== Scale Figures =====
  {
    id: "p-001", slug: "nezuko-scale-fig-1-7",
    title: "Nezuko Kamado — Bamboo Breath 1/7 Scale Figure",
    description: "Premium 1/7 scale PVC figure of Nezuko from Demon Slayer. Blood Demon Art bamboo effect parts, translucent demon flames, magnetic base. Approximately 24cm tall. Officially licensed.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "figures", categoryName: "Scale Figures", subCategory: "1/7 Scale",
    franchise: "Demon Slayer", character: "Nezuko Kamado",
    priceMinor: 2850000, salePriceMinor: 2390000, currency: "BDT", stock: 8, sku: "AKI-DS-NZK-17",
    status: "IN_STOCK", rating: 4.9, ratingCount: 214,
    tags: ["premium", "official", "magnet-base", "transparent"],
    imageUrl: "/images/7488797150a4.webp",
    isFeatured: true, isLimited: false, soldCount: 412, viewCount: 8421,
  },
  {
    id: "p-002", slug: "gojo-satoru-scale-fig",
    title: "Gojo Satoru — Hollow Purple 1/8 Scale Figure",
    description: "Gojo Satoru unleashing Hollow Purple. Detailed energy effect parts, premium paint application, sculpted by Kenzo. Official Megahouse distribution.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "figures", categoryName: "Scale Figures", subCategory: "1/8 Scale",
    franchise: "Jujutsu Kaisen", character: "Gojo Satoru",
    priceMinor: 3120000, currency: "BDT", stock: 0, sku: "AKI-JJK-GJ-18",
    status: "PRE_ORDER", releaseDate: "2027-02-28T00:00:00Z", depositMinor: 800000,
    rating: 5.0, ratingCount: 38, tags: ["pre-order", "effect-parts", "premium"],
    imageUrl: "/images/0c052e3fb874.jpg",
    isFeatured: true, isLimited: true, soldCount: 96, viewCount: 5210,
  },
  {
    id: "p-003", slug: "levi-ackerman-scale-fig",
    title: "Levi Ackerman — ODM Slash 1/7 Scale Figure",
    description: "Captain Levi mid-ODM-gear slash with detachable cloak and detailed gas blades. Limited production run of 1500 units worldwide.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "figures", categoryName: "Scale Figures",
    franchise: "Attack on Titan", character: "Levi Ackerman",
    priceMinor: 3480000, salePriceMinor: 2890000, currency: "BDT", stock: 3, sku: "AKI-AOT-LV-17",
    status: "IN_STOCK", rating: 4.8, ratingCount: 89,
    tags: ["limited", "effect-parts", "magnet-base"],
    imageUrl: "/images/c26b2d57249f.svg",
    isFeatured: false, isLimited: true, soldCount: 142, viewCount: 3120,
  },
  {
    id: "p-004", slug: "frieren-scale-fig",
    title: "Frieren — Magic Circle 1/7 Scale Figure",
    description: "Frieren the Slayer casting her signature spell with translucent magical effect parts. Premium paint work and dual display faceplate.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "figures", categoryName: "Scale Figures",
    franchise: "Frieren", character: "Frieren",
    priceMinor: 2980000, salePriceMinor: 2490000, currency: "BDT", stock: 5, sku: "AKI-FR-FRN-17",
    status: "IN_STOCK", rating: 4.9, ratingCount: 47,
    tags: ["premium", "effect-parts", "magic"],
    imageUrl: "/images/81110a22495b.jpg",
    isFeatured: true, isLimited: false, soldCount: 88, viewCount: 1980,
  },

  // ===== Nendoroids =====
  {
    id: "p-010", slug: "tanjiro-nendoroid",
    title: "Tanjiro Kamado Nendoroid #1598",
    description: "Good Smile Company Nendoroid of Tanjiro with Water Breathing effect, two face plates, and interchangeable hands.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "nendoroids", categoryName: "Nendoroids",
    franchise: "Demon Slayer", character: "Tanjiro Kamado",
    priceMinor: 245000, salePriceMinor: 199000, currency: "BDT", stock: 24, sku: "AKI-DS-TNJ-NEN",
    status: "IN_STOCK", rating: 4.7, ratingCount: 312,
    tags: ["gsc", "effect-parts", "face-plates"],
    imageUrl: "/images/b84786c532b5.jpg",
    isFeatured: false, isLimited: false, soldCount: 890, viewCount: 4210,
  },
  {
    id: "p-011", slug: "anyanforger-nendoroid",
    title: "Anya Forger Nendoroid #2233",
    description: "Anya from Spy x Family with smug face, peanuts accessory, and Chimera plush. Three face plates included.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "nendoroids", categoryName: "Nendoroids",
    franchise: "Spy x Family", character: "Anya Forger",
    priceMinor: 218000, salePriceMinor: 179000, currency: "BDT", stock: 16, sku: "AKI-SXF-ANY-NEN",
    status: "IN_STOCK", rating: 4.9, ratingCount: 428,
    tags: ["gsc", "smug", "peanuts"],
    imageUrl: "/images/c922c1bad1ee.jpg",
    isFeatured: true, isLimited: false, soldCount: 1284, viewCount: 9821,
  },
  {
    id: "p-012", slug: "makima-nendoroid",
    title: "Makima Nendoroid #1901",
    description: "Makima from Chainsaw Man with gesture hands and pointing face plate. Subtle blood splatter detail variant included.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "nendoroids", categoryName: "Nendoroids",
    franchise: "Chainsaw Man", character: "Makima",
    priceMinor: 232000, currency: "BDT", stock: 0, sku: "AKI-CSM-MKM-NEN",
    status: "BACKORDER", rating: 4.6, ratingCount: 178,
    tags: ["gsc", "pointing"],
    imageUrl: "/images/9b0d650a0fd1.jpg",
    isFeatured: false, isLimited: false, soldCount: 612, viewCount: 3210,
  },

  // ===== Cosplay =====
  {
    id: "p-020", slug: "demonslayer-tanjiro-cosplay",
    title: "Tanjiro Kamado Full Cosplay Set — Checker Haori",
    description: "Tailored cosplay set: checker-pattern haori, black inner shirt, earrings, belt, and shinobi-style pants. Handcrafted in Dhaka. Adult sizes S-XXL.",
    vendorId: "v-ghb", vendorName: "GeekHaven BD",
    category: "cosplay", categoryName: "Cosplay", subCategory: "Costumes",
    franchise: "Demon Slayer", character: "Tanjiro Kamado",
    priceMinor: 685000, salePriceMinor: 549000, currency: "BDT", stock: 12, sku: "GHB-DS-TNJ-CST",
    status: "IN_STOCK", rating: 4.7, ratingCount: 64,
    tags: ["handcrafted", "tailored", "complete-set"],
    imageUrl: "/images/a89841f8d410.jpg",
    isFeatured: true, isLimited: false, soldCount: 218, viewCount: 3920,
  },
  {
    id: "p-021", slug: "gojo-jjk-cosplay",
    title: "Gojo Satoru Jujutsu High Cosplay Uniform",
    description: "Jujutsu High uniform with blindfold, gloves, and detailed jacket. Custom tailoring available. Premium fabric, machine washable.",
    vendorId: "v-ghb", vendorName: "GeekHaven BD",
    category: "cosplay", categoryName: "Cosplay", subCategory: "Costumes",
    franchise: "Jujutsu Kaisen", character: "Gojo Satoru",
    priceMinor: 745000, salePriceMinor: 599000, currency: "BDT", stock: 8, sku: "GHB-JJK-GJ-CST",
    status: "IN_STOCK", rating: 4.8, ratingCount: 41,
    tags: ["handcrafted", "tailored", "uniform"],
    imageUrl: "/images/f474912a0401.jpg",
    isFeatured: false, isLimited: false, soldCount: 124, viewCount: 2980,
  },
  {
    id: "p-022", slug: "levi-cosplay-odm",
    title: "Levi Ackerman ODM Gear Prop Set",
    description: "EVA foam ODM gear prop with harness, blades, and gas canisters. Con-safe. Battle-damaged paint option.",
    vendorId: "v-ghb", vendorName: "GeekHaven BD",
    category: "cosplay", categoryName: "Cosplay", subCategory: "Props",
    franchise: "Attack on Titan", character: "Levi Ackerman",
    priceMinor: 1240000, salePriceMinor: 999000, currency: "BDT", stock: 4, sku: "GHB-AOT-LV-PROP",
    status: "IN_STOCK", rating: 4.9, ratingCount: 22,
    tags: ["eva-foam", "con-safe", "battle-damaged"],
    imageUrl: "/images/4fcf90e4260c.jpg",
    isFeatured: true, isLimited: true, soldCount: 38, viewCount: 1640,
  },

  // ===== Apparel =====
  {
    id: "p-030", slug: "demon-slayer-graphic-tee",
    title: "Demon Slayer Hashira Graphic Tee — Black",
    description: "Premium 240gsm cotton t-shirt with screen-printed Hashira symbols. Pre-shrunk, unisex sizing. Designed in collaboration with indie artist @kuro.ink.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "apparel", categoryName: "Apparel", subCategory: "T-Shirts",
    franchise: "Demon Slayer",
    priceMinor: 98000, currency: "BDT", stock: 80, sku: "NEO-DS-TEE-BLK",
    status: "IN_STOCK", rating: 4.5, ratingCount: 312,
    tags: ["240gsm", "screen-printed", "unisex"],
    imageUrl: "/images/616f4058dad0.svg",
    isFeatured: false, isLimited: false, soldCount: 1240, viewCount: 6210,
  },
  {
    id: "p-031", slug: "jjk-hoodie-gojo",
    title: "Gojo Satoru Infinity Hoodie — Oversized",
    description: "Heavyweight 480gsm fleece hoodie with hidden infinity symbol embroidery on the chest and sleeve. Drop shoulder, oversized fit.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "apparel", categoryName: "Apparel", subCategory: "Hoodies",
    franchise: "Jujutsu Kaisen", character: "Gojo Satoru",
    priceMinor: 245000, currency: "BDT", stock: 32, sku: "NEO-JJK-HOOD-GJ",
    status: "IN_STOCK", rating: 4.8, ratingCount: 156,
    tags: ["480gsm", "embroidered", "oversized"],
    imageUrl: "/images/8a8fc0ceab22.jpg",
    isFeatured: true, isLimited: false, soldCount: 620, viewCount: 4890,
  },
  {
    id: "p-032", slug: "one-piece-skull-bomber",
    title: "One Piece Jolly Roger Bomber Jacket",
    description: "Satin bomber jacket with embroidered Straw Hat Jolly Roger on the back. Ribbed cuffs, two side pockets, full zip closure.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "apparel", categoryName: "Apparel", subCategory: "Jackets",
    franchise: "One Piece",
    priceMinor: 412000, currency: "BDT", stock: 14, sku: "NEO-OP-BMBR",
    status: "IN_STOCK", rating: 4.6, ratingCount: 78,
    tags: ["satin", "embroidered", "ribbed"],
    imageUrl: "/images/32f40accc133.jpg",
    isFeatured: false, isLimited: false, soldCount: 184, viewCount: 2120,
  },

  // ===== Manga =====
  {
    id: "p-040", slug: "berserk-deluxe-vol-1",
    title: "Berserk Deluxe Edition Volume 1 (Hardcover)",
    description: "Oversized hardcover deluxe edition collecting Berserk chapters 1-13. Leather-bound cover, 700+ pages, gold foil accents.",
    vendorId: "v-mng", vendorName: "Manga Vault",
    category: "manga", categoryName: "Manga & Novels", subCategory: "Deluxe Editions",
    franchise: "Berserk",
    priceMinor: 385000, currency: "BDT", stock: 18, sku: "MNG-BRSK-DX1",
    status: "IN_STOCK", rating: 5.0, ratingCount: 412,
    tags: ["deluxe", "hardcover", "leather-bound"],
    imageUrl: "/images/1c639d0d926c.jpg",
    isFeatured: true, isLimited: false, soldCount: 520, viewCount: 7210,
  },
  {
    id: "p-041", slug: "csm-manga-vol-12",
    title: "Chainsaw Man Manga Volume 12 (English)",
    description: "Official English translation by Viz Media. Part 2 of Chainsaw Man. Paperback, 192 pages, first print edition.",
    vendorId: "v-mng", vendorName: "Manga Vault",
    category: "manga", categoryName: "Manga & Novels", subCategory: "Volumes",
    franchise: "Chainsaw Man",
    priceMinor: 58000, currency: "BDT", stock: 64, sku: "MNG-CSM-V12",
    status: "IN_STOCK", rating: 4.7, ratingCount: 218,
    tags: ["viz", "english", "first-print"],
    imageUrl: "/images/ac967d0f1529.jpg",
    isFeatured: false, isLimited: false, soldCount: 1820, viewCount: 4120,
  },
  {
    id: "p-042", slug: "frieren-light-novel-vol-1",
    title: "Frieren: Beyond Journey's End Light Novel Vol. 1",
    description: "Official light novel adaptation of Frieren. English translation. First edition with character illustration insert.",
    vendorId: "v-mng", vendorName: "Manga Vault",
    category: "manga", categoryName: "Manga & Novels", subCategory: "Light Novels",
    franchise: "Frieren",
    priceMinor: 72000, currency: "BDT", stock: 28, sku: "MNG-FR-LN1",
    status: "IN_STOCK", rating: 4.9, ratingCount: 86,
    tags: ["light-novel", "english", "first-edition"],
    imageUrl: "/images/5c591d711c1b.jpeg",
    isFeatured: false, isLimited: false, soldCount: 340, viewCount: 1980,
  },

  // ===== Plushies =====
  {
    id: "p-050", slug: "anya-forger-plush",
    title: "Anya Forger Smug Plush — 30cm",
    description: "30cm plush of Anya Forger in her iconic smug expression. Super soft boa fabric, weighted bottom for sitting display.",
    vendorId: "v-ghb", vendorName: "GeekHaven BD",
    category: "plushies", categoryName: "Plushies",
    franchise: "Spy x Family", character: "Anya Forger",
    priceMinor: 145000, currency: "BDT", stock: 42, sku: "GHB-SXF-ANY-PL",
    status: "IN_STOCK", rating: 4.9, ratingCount: 412,
    tags: ["soft", "weighted", "smug"],
    imageUrl: "/images/8cbcbb122d83.jpg",
    isFeatured: true, isLimited: false, soldCount: 980, viewCount: 5210,
  },
  {
    id: "p-051", slug: "totoro-plush-50cm",
    title: "Totoro Jumbo Plush — 50cm Studio Ghibli",
    description: "Officially licensed Studio Ghibli 50cm Totoro plush. Premium long-pile fur, embroidered features, recycled fiber fill.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "plushies", categoryName: "Plushies",
    franchise: "Totoro",
    priceMinor: 485000, currency: "BDT", stock: 10, sku: "AKI-TTR-PL50",
    status: "IN_STOCK", rating: 5.0, ratingCount: 142,
    tags: ["official", "ghibli", "jumbo"],
    imageUrl: "/images/0cd9f0e8f283.jpg",
    isFeatured: false, isLimited: false, soldCount: 220, viewCount: 3120,
  },

  // ===== LED Lamps =====
  {
    id: "p-060", slug: "akira-neon-tokyo-sign",
    title: "Akira Neo Tokyo Neon Wall Sign",
    description: "Custom neon LED wall sign featuring the iconic 'NEO TOKYO' typography from Akira. 60cm wide, remote controlled, 16 color modes.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "led-lamps", categoryName: "LED Lamps", subCategory: "Neon Signs",
    franchise: "Akira",
    priceMinor: 1240000, currency: "BDT", stock: 6, sku: "NEO-AKR-NEO-60",
    status: "IN_STOCK", rating: 4.9, ratingCount: 34,
    tags: ["neon", "remote-controlled", "16-color"],
    imageUrl: "/images/950da6d7f259.jpg",
    isFeatured: true, isLimited: true, soldCount: 28, viewCount: 1840,
  },
  {
    id: "p-061", slug: "ghibli-led-lamp-soot-sprites",
    title: "Studio Ghibli Soot Sprites LED Table Lamp",
    description: "3D-printed LED table lamp with soot sprites (Susuwatari) inside a frosted dome. Touch dimmer, USB-C powered.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "led-lamps", categoryName: "LED Lamps", subCategory: "Table Lamps",
    franchise: "Totoro",
    priceMinor: 168000, currency: "BDT", stock: 22, sku: "NEO-GH-SOOT-LMP",
    status: "IN_STOCK", rating: 4.7, ratingCount: 88,
    tags: ["3d-printed", "touch-dimmer", "usb-c"],
    imageUrl: "/images/0c1d5d1e0eac.svg",
    isFeatured: false, isLimited: false, soldCount: 240, viewCount: 2980,
  },

  // ===== Keychains =====
  {
    id: "p-070", slug: "jjk-keychain-set",
    title: "Jujutsu Kaisen Character Keychain Set (5-Pack)",
    description: "Set of 5 acrylic keychains featuring Gojo, Yuji, Megumi, Nobara, and Sukuna. Double-sided print, epoxy coating.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "keychains", categoryName: "Keychains",
    franchise: "Jujutsu Kaisen",
    priceMinor: 38000, currency: "BDT", stock: 120, sku: "NEO-JJK-KC-5P",
    status: "IN_STOCK", rating: 4.6, ratingCount: 218,
    tags: ["acrylic", "double-sided", "epoxy"],
    imageUrl: "/images/1a39804faaa1.jpeg",
    isFeatured: false, isLimited: false, soldCount: 1840, viewCount: 4120,
  },
  {
    id: "p-071", slug: "naruto-rubber-keychain",
    title: "Naruto Ramen Rubber Keychain",
    description: "Cute rubber keychain of Naruto eating Ichiraku ramen. Soft PVC, scratch-resistant, perfect for backpacks.",
    vendorId: "v-ghb", vendorName: "GeekHaven BD",
    category: "keychains", categoryName: "Keychains",
    franchise: "Naruto", character: "Naruto Uzumaki",
    priceMinor: 18000, currency: "BDT", stock: 240, sku: "GHB-NRT-RMN-KC",
    status: "IN_STOCK", rating: 4.4, ratingCount: 312,
    tags: ["rubber", "cute", "soft-pvc"],
    imageUrl: "/images/1a1838b41073.jpg",
    isFeatured: false, isLimited: false, soldCount: 3120, viewCount: 6210,
  },

  // ===== Posters & Art =====
  {
    id: "p-080", slug: "vinland-saga-poster-set",
    title: "Vinland Saga Canvas Poster Set — Thorfinn Saga",
    description: "Set of 3 high-resolution canvas posters (A2 size) following Thorfinn's saga arc. UV-resistant inks, gallery-grade canvas.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "posters", categoryName: "Posters & Art", subCategory: "Canvas Posters",
    franchise: "Vinland Saga", character: "Thorfinn",
    priceMinor: 285000, currency: "BDT", stock: 18, sku: "NEO-VS-CV-3P",
    status: "IN_STOCK", rating: 4.8, ratingCount: 56,
    tags: ["canvas", "a2", "uv-resistant"],
    imageUrl: "/images/5897b6572415.jpg",
    isFeatured: false, isLimited: false, soldCount: 142, viewCount: 2120,
  },
  {
    id: "p-081", slug: "evangelion-art-print",
    title: "Evangelion Unit-01 Limited Art Print (Signed)",
    description: "Limited edition art print of Unit-01 breaking free, numbered 412/1000, signed by artist @neon.ink. A1 size, archival paper.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "posters", categoryName: "Posters & Art", subCategory: "Art Prints",
    franchise: "Evangelion",
    priceMinor: 612000, currency: "BDT", stock: 5, sku: "AKI-EVA-PR-A1",
    status: "IN_STOCK", rating: 5.0, ratingCount: 18,
    tags: ["signed", "limited", "archival"],
    imageUrl: "/images/0f17b11b4d43.jpg",
    isFeatured: true, isLimited: true, soldCount: 14, viewCount: 1640,
  },

  // ===== Gaming Gear =====
  {
    id: "p-090", slug: "akira-mechanical-keyboard",
    title: "Akira Neo Tokyo Custom Mechanical Keyboard",
    description: "75% custom mechanical keyboard with Akira-themed GMK keycaps, brass weight, gasket mount, and matching coiled cable. Hot-swappable.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "gaming-gear", categoryName: "Gaming Gear", subCategory: "Keyboards",
    franchise: "Akira",
    priceMinor: 8450000, currency: "BDT", stock: 3, sku: "NEO-AKR-KB-75",
    status: "IN_STOCK", rating: 4.9, ratingCount: 22,
    tags: ["custom", "gmk", "gasket-mount", "hot-swap"],
    imageUrl: "/images/76be04845f2c.jpg",
    isFeatured: true, isLimited: true, soldCount: 12, viewCount: 2980,
  },
  {
    id: "p-091", slug: "demon-slayer-mousepad-xl",
    title: "Demon Slayer Hashira XL Mousepad — 80x30cm",
    description: "XL desk mat with all Hashira symbols in a circular pattern. Stitched edges, non-slip base, water-resistant coating.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "gaming-gear", categoryName: "Gaming Gear", subCategory: "Mousepads",
    franchise: "Demon Slayer",
    priceMinor: 78000, currency: "BDT", stock: 64, sku: "NEO-DS-MP-XL",
    status: "IN_STOCK", rating: 4.7, ratingCount: 142,
    tags: ["xl", "stitched", "water-resistant"],
    imageUrl: "/images/b18a79655327.jpg",
    isFeatured: false, isLimited: false, soldCount: 820, viewCount: 3120,
  },

  // ===== Collectibles =====
  {
    id: "p-100", slug: "one-piece-grand-ship-collection",
    title: "One Piece Grand Ship Collection — Thousand Sunny",
    description: "Pre-painted model ship of Thousand Sunny. Approximately 18cm long with display stand. No glue required, snap-fit assembly.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "collectibles", categoryName: "Collectibles", subCategory: "Model Ships",
    franchise: "One Piece",
    priceMinor: 412000, currency: "BDT", stock: 16, sku: "AKI-OP-SHIP-SNY",
    status: "IN_STOCK", rating: 4.7, ratingCount: 78,
    tags: ["snap-fit", "pre-painted", "display-stand"],
    imageUrl: "/images/090346ae7c65.jpg",
    isFeatured: false, isLimited: false, soldCount: 240, viewCount: 2840,
  },
  {
    id: "p-101", slug: "naruto-ramen-bowl-set",
    title: "Naruto Ichiraku Ramen Bowl & Chopstick Set",
    description: "Officially licensed Ichiraku Ramen ceramic bowl with matching wooden chopsticks. Dishwasher safe (top rack).",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "collectibles", categoryName: "Collectibles", subCategory: "Tableware",
    franchise: "Naruto", character: "Naruto Uzumaki",
    priceMinor: 168000, currency: "BDT", stock: 36, sku: "AKI-NRT-BOWL",
    status: "IN_STOCK", rating: 4.8, ratingCount: 218,
    tags: ["ceramic", "official", "dishwasher-safe"],
    imageUrl: "/images/4b077eea1a46.jpg",
    isFeatured: true, isLimited: false, soldCount: 620, viewCount: 4210,
  },

  // ===== Otaku Snacks =====
  {
    id: "p-110", slug: "kitkat-matcha-collab-box",
    title: "KitKat Seasonal Matcha Collab Box — 12 Bars",
    description: "Imported Japanese KitKat seasonal matcha flavor, 12 individually wrapped bars. Best before 6 months from delivery.",
    vendorId: "v-snk", vendorName: "Snack Arc",
    category: "snacks", categoryName: "Otaku Snacks", subCategory: "Chocolate",
    priceMinor: 98000, currency: "BDT", stock: 48, sku: "SNK-KK-MT-12",
    status: "IN_STOCK", rating: 4.7, ratingCount: 142,
    tags: ["imported", "seasonal", "matcha"],
    imageUrl: "/images/bfa23be8fd2f.jpg",
    isFeatured: false, isLimited: false, soldCount: 1240, viewCount: 3120,
  },
  {
    id: "p-111", slug: "ramen-bundle-anime-collab",
    title: "Anime Collab Instant Ramen Bundle (6-Pack)",
    description: "Bundle of 6 anime-collab instant ramen flavors: Demon Slayer, JJK, One Piece, Naruto, Chainsaw Man, and Spy x Family. Each packet includes a random sticker.",
    vendorId: "v-snk", vendorName: "Snack Arc",
    category: "snacks", categoryName: "Otaku Snacks", subCategory: "Instant Food",
    priceMinor: 78000, currency: "BDT", stock: 32, sku: "SNK-RMN-6P",
    status: "IN_STOCK", rating: 4.5, ratingCount: 88,
    tags: ["bundle", "collab", "sticker-included"],
    imageUrl: "/images/084bda33d7dc.jpg",
    isFeatured: false, isLimited: false, soldCount: 540, viewCount: 2840,
  },

  // ===== More figures for catalog density =====
  {
    id: "p-005", slug: "luffy-gear5-scale-fig",
    title: "Luffy Gear 5 — Bajrang Gun 1/8 Scale Figure",
    description: "Luffy in Gear 5 unleashing Bajrang Gun. Massive effect parts, glow-in-the-dark accents, deluxe base. Pre-painted PVC.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "figures", categoryName: "Scale Figures",
    franchise: "One Piece", character: "Luffy",
    priceMinor: 3680000, currency: "BDT", stock: 0, sku: "AKI-OP-LFY-G5",
    status: "PRE_ORDER", releaseDate: "2027-04-15T00:00:00Z", depositMinor: 1000000,
    rating: 5.0, ratingCount: 18, tags: ["pre-order", "glow-in-dark", "deluxe-base"],
    imageUrl: "/images/184713244ad6.jpg",
    isFeatured: true, isLimited: true, soldCount: 32, viewCount: 4120,
  },
  {
    id: "p-006", slug: "deku-scale-fig",
    title: "Izuku Midoriya — Blackwhip 1/7 Scale Figure",
    description: "Deku awakening Blackwhip with translucent energy tendrils. Interchangeable face plate (calm vs intense).",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "figures", categoryName: "Scale Figures",
    franchise: "My Hero Academia", character: "Izuku Midoriya",
    priceMinor: 2740000, currency: "BDT", stock: 7, sku: "AKI-MHA-DK-17",
    status: "IN_STOCK", rating: 4.8, ratingCount: 64,
    tags: ["interchangeable-face", "effect-parts"],
    imageUrl: "/images/b5f90077a86a.jpg",
    isFeatured: false, isLimited: false, soldCount: 124, viewCount: 3120,
  },
  {
    id: "p-007", slug: "denji-chainsaw-hybrid-scale-fig",
    title: "Denji — Chainsaw Hybrid 1/7 Scale Figure",
    description: "Denji mid-transformation with spinning chainsaw blades, blood-splatter paint details, and a rubble-scattered base. Limited production run of 1200 units. Officially licensed pre-painted PVC.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "figures", categoryName: "Scale Figures", subCategory: "1/7 Scale",
    franchise: "Chainsaw Man", character: "Denji",
    priceMinor: 3360000, currency: "BDT", stock: 0, sku: "AKI-CSM-DNJ-17",
    status: "PRE_ORDER", releaseDate: "2027-03-20T00:00:00Z", depositMinor: 900000,
    rating: 5.0, ratingCount: 24, tags: ["pre-order", "limited-run", "effect-parts", "premium"],
    imageUrl: "/images/6adf0f001586.jpg",
    isFeatured: true, isLimited: true, soldCount: 58, viewCount: 3680,
  },

  // ===== More nendoroids =====
  {
    id: "p-013", slug: "mob-psycho-nendoroid",
    title: "Shigeo Kageyama (Mob) Nendoroid #2014",
    description: "Mob from Mob Psycho 100 with three face plates, effect parts for 100% mode, and brother Ritsu mini figure.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "nendoroids", categoryName: "Nendoroids",
    franchise: "Mob Psycho 100", character: "Mob",
    priceMinor: 235000, currency: "BDT", stock: 18, sku: "AKI-MP-MOB-NEN",
    status: "IN_STOCK", rating: 4.7, ratingCount: 92,
    tags: ["gsc", "effect-parts", "100-mode"],
    imageUrl: "/images/3780709b108a.svg",
    isFeatured: false, isLimited: false, soldCount: 220, viewCount: 1980,
  },

  // ===== More apparel =====
  {
    id: "p-033", slug: "berserk-eclipse-tee",
    title: "Berserk Eclipse Heavyweight Tee — Black",
    description: "Heavyweight 320gsm cotton tee with the Brand of Sacrifice on the chest and Eclipse behelit on the back. Discharge-printed.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "apparel", categoryName: "Apparel", subCategory: "T-Shirts",
    franchise: "Berserk",
    priceMinor: 124000, currency: "BDT", stock: 42, sku: "NEO-BRSK-TS-BLK",
    status: "IN_STOCK", rating: 4.8, ratingCount: 142,
    tags: ["320gsm", "discharge-print"],
    imageUrl: "/images/757e30e4ce3b.jpg",
    isFeatured: false, isLimited: false, soldCount: 540, viewCount: 3120,
  },

  // ===== More manga =====
  {
    id: "p-043", slug: "one-piece-vol-105",
    title: "One Piece Manga Volume 105 (English)",
    description: "Egghead arc continues. Official Viz English translation, paperback, 192 pages.",
    vendorId: "v-mng", vendorName: "Manga Vault",
    category: "manga", categoryName: "Manga & Novels", subCategory: "Volumes",
    franchise: "One Piece",
    priceMinor: 58000, currency: "BDT", stock: 92, sku: "MNG-OP-V105",
    status: "IN_STOCK", rating: 4.9, ratingCount: 412,
    tags: ["viz", "english"],
    imageUrl: "/images/79f192618a58.jpg",
    isFeatured: false, isLimited: false, soldCount: 2120, viewCount: 5210,
  },
  {
    id: "p-044", slug: "vinland-saga-vol-1-deluxe",
    title: "Vinland Saga Deluxe Edition Volume 1 (Hardcover)",
    description: "Hardcover deluxe edition collecting volumes 1-2 of Vinland Saga. 560 pages, gold foil, slipcover.",
    vendorId: "v-mng", vendorName: "Manga Vault",
    category: "manga", categoryName: "Manga & Novels", subCategory: "Deluxe Editions",
    franchise: "Vinland Saga",
    priceMinor: 348000, currency: "BDT", stock: 22, sku: "MNG-VS-DX1",
    status: "IN_STOCK", rating: 4.9, ratingCount: 178,
    tags: ["deluxe", "hardcover", "slipcover"],
    imageUrl: "/images/c4e010f78da5.jpg",
    isFeatured: true, isLimited: false, soldCount: 320, viewCount: 2980,
  },

  // ===== More plushies =====
  {
    id: "p-052", slug: "gojo-plush",
    title: "Gojo Satoru Chibi Plush — 25cm",
    description: "Chibi-style Gojo Satoru plush with blindfold and Jujutsu High uniform. Soft boa fabric, embroidered features.",
    vendorId: "v-ghb", vendorName: "GeekHaven BD",
    category: "plushies", categoryName: "Plushies",
    franchise: "Jujutsu Kaisen", character: "Gojo Satoru",
    priceMinor: 165000, currency: "BDT", stock: 36, sku: "GHB-JJK-GJ-PL",
    status: "IN_STOCK", rating: 4.8, ratingCount: 218,
    tags: ["chibi", "soft", "embroidered"],
    imageUrl: "/images/a5f20e48d632.jpg",
    isFeatured: false, isLimited: false, soldCount: 540, viewCount: 3120,
  },

  // ===== More LED lamps =====
  {
    id: "p-062", slug: "evangelion-led-01",
    title: "Evangelion Unit-01 LED Silhouette Wall Light",
    description: "Wall-mounted LED silhouette of Unit-01 in purple and green. 50cm tall, 7 color modes, low-power USB.",
    vendorId: "v-neo", vendorName: "Neon Otaku Collective",
    category: "led-lamps", categoryName: "LED Lamps", subCategory: "Wall Lights",
    franchise: "Evangelion",
    priceMinor: 540000, currency: "BDT", stock: 12, sku: "NEO-EVA-LED-01",
    status: "IN_STOCK", rating: 4.9, ratingCount: 42,
    tags: ["wall-mounted", "7-color", "usb"],
    imageUrl: "/images/f4be354e80e0.jpg",
    isFeatured: true, isLimited: false, soldCount: 88, viewCount: 2980,
  },

  // ===== More collectibles =====
  {
    id: "p-102", slug: "jjk-trading-card-display",
    title: "Jujutsu Kaisen Premium Trading Card Display Box",
    description: "Sealed premium JJK trading card display box with 20 packs, 1 guaranteed signed card. English edition.",
    vendorId: "v-aki", vendorName: "Akihabara Direct",
    category: "collectibles", categoryName: "Collectibles", subCategory: "Trading Cards",
    franchise: "Jujutsu Kaisen",
    priceMinor: 1850000, currency: "BDT", stock: 8, sku: "AKI-JJK-TC-BOX",
    status: "IN_STOCK", rating: 4.8, ratingCount: 36,
    tags: ["sealed", "signed-guaranteed", "english"],
    imageUrl: "/images/ffe3b5c93b8e.jpg",
    isFeatured: false, isLimited: true, soldCount: 64, viewCount: 1980,
  },
];

// Compute category & franchise product counts
for (const c of CATEGORIES) {
  c.productCount = PRODUCTS.filter((p) => p.category === c.slug).length;
}
for (const f of FRANCHISES) {
  f.productCount = PRODUCTS.filter((p) => p.franchise === f.name).length;
}
for (const v of VENDORS) {
  v.productCount = PRODUCTS.filter((p) => p.vendorId === v.id).length;
}

// ---------------------------------------------------------------------
// Helper utilities
// ---------------------------------------------------------------------

export const formatCurrency = (minor: number, currency = "BDT") => {
  const major = minor / 100;
  const symbol = currency === "BDT" ? "\u09F3" : currency === "USD" ? "$" : "";
  if (currency === "BDT") {
    return `${symbol}${major.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
  }
  return `${symbol}${major.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
};

export const formatNumber = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 0 });

// ---------------------------------------------------------------------
// Coupons / Promos
// ---------------------------------------------------------------------

export interface MockCoupon {
  code: string;
  type: "PERCENT" | "FLAT";
  value: number;
  minOrderMinor: number;
  description: string;
  expiresAt: string;
}

export const COUPONS: MockCoupon[] = [
  { code: "OTAKU10",    type: "PERCENT", value: 10,  minOrderMinor: 50000,   description: "10% off on orders over \u09F3500",         expiresAt: "2026-12-31" },
  { code: "NEON25",     type: "PERCENT", value: 25,  minOrderMinor: 500000,  description: "25% off on premium figure pre-orders",     expiresAt: "2026-12-31" },
  { code: "WEEB500",    type: "FLAT",    value: 50000, minOrderMinor: 200000, description: "\u09F3500 flat off on orders over \u09F32,000", expiresAt: "2026-12-31" },
  { code: "FREESHIP",   type: "FLAT",    value: 12000, minOrderMinor: 100000, description: "Free shipping on orders over \u09F31,000",  expiresAt: "2026-12-31" },
];

// ---------------------------------------------------------------------
// Seller analytics sample data (per vendor)
// ---------------------------------------------------------------------

export interface SalesPoint {
  date: string;
  revenue: number;
  orders: number;
}

export const SELLER_SALES_30D: SalesPoint[] = Array.from({ length: 30 }, (_, i) => {
  const day = new Date(2026, 10, 13 - 29 + i);
  const base = 12000 + Math.sin(i / 3) * 8000 + (i % 7 === 0 ? 14000 : 0);
  const noise = (Math.sin(i * 7.3) + 1) * 2500;
  return {
    date: day.toISOString().slice(0, 10),
    revenue: Math.round(base + noise),
    orders: Math.max(1, Math.round((base + noise) / 8500)),
  };
});

export const CATEGORY_BREAKDOWN = [
  { name: "Figures",    value: 42, color: "#f97a18" },
  { name: "Nendoroids", value: 18, color: "#fba75a" },
  { name: "Apparel",    value: 14, color: "#e04e00" },
  { name: "Manga",      value: 11, color: "#94a3b8" },
  { name: "LED",        value: 8,  color: "#64748b" },
  { name: "Other",      value: 7,  color: "#475569" },
];

// ---------------------------------------------------------------------
// Mock orders for user dashboard demo
// ---------------------------------------------------------------------

export interface MockOrder {
  id: string;
  code: string;
  placedAt: string;
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED";
  paymentStatus: "UNPAID" | "PAID" | "REFUNDED" | "PARTIAL";
  paymentMethod: "STRIPE" | "PAYPAL" | "SSLCOMMERZ" | "BKASH" | "NAGAD";
  items: { title: string; quantity: number; priceMinor: number; imageUrl: string }[];
  totalMinor: number;
  vendorName: string;
  trackingNumber?: string;
  carrier?: string;
}

export const MOCK_ORDERS: MockOrder[] = [
  {
    id: "o-001", code: "OTK-7F3K9", placedAt: "2026-11-08",
    status: "DELIVERED", paymentStatus: "PAID", paymentMethod: "BKASH",
    items: [
      { title: "Anya Forger Nendoroid", quantity: 1, priceMinor: 218000, imageUrl: "/images/c922c1bad1ee.jpg" },
      { title: "JJK Character Keychain Set", quantity: 2, priceMinor: 38000, imageUrl: "/images/1a39804faaa1.jpeg" },
    ],
    totalMinor: 294000, vendorName: "Akihabara Direct",
    trackingNumber: "BD-EXPRESS-8K29L", carrier: "BD Express",
  },
  {
    id: "o-002", code: "OTK-92H1L", placedAt: "2026-11-10",
    status: "SHIPPED", paymentStatus: "PAID", paymentMethod: "SSLCOMMERZ",
    items: [
      { title: "Gojo Satoru Infinity Hoodie", quantity: 1, priceMinor: 245000, imageUrl: "/images/8a8fc0ceab22.jpg" },
    ],
    totalMinor: 245000, vendorName: "Neon Otaku Collective",
    trackingNumber: "PATHAO-OX-21848", carrier: "Pathao Courier",
  },
  {
    id: "o-003", code: "OTK-LN5MR", placedAt: "2026-11-11",
    status: "PROCESSING", paymentStatus: "PAID", paymentMethod: "STRIPE",
    items: [
      { title: "Berserk Deluxe Edition Vol. 1", quantity: 1, priceMinor: 385000, imageUrl: "/images/1c639d0d926c.jpg" },
      { title: "Vinland Saga Deluxe Vol. 1", quantity: 1, priceMinor: 348000, imageUrl: "/images/c4e010f78da5.jpg" },
    ],
    totalMinor: 733000, vendorName: "Manga Vault",
  },
  {
    id: "o-004", code: "OTK-PRE9Q", placedAt: "2026-11-12",
    status: "PENDING", paymentStatus: "PARTIAL", paymentMethod: "BKASH",
    items: [
      { title: "Gojo Satoru — Hollow Purple 1/8 Scale (Deposit)", quantity: 1, priceMinor: 800000, imageUrl: "/images/0c052e3fb874.jpg" },
    ],
    totalMinor: 800000, vendorName: "Akihabara Direct",
  },
];

// ---------------------------------------------------------------------
// Admin platform analytics
// ---------------------------------------------------------------------

export const PLATFORM_GMV_30D = Array.from({ length: 30 }, (_, i) => {
  const base = 480000 + Math.sin(i / 4) * 220000 + (i % 7 === 5 ? 280000 : 0);
  return {
    date: new Date(2026, 10, 13 - 29 + i).toISOString().slice(0, 10),
    gmv: Math.round(base + Math.sin(i * 11.7) * 60000),
    commission: Math.round((base + Math.sin(i * 11.7) * 60000) * 0.10),
  };
});

export const PLATFORM_METRICS = {
  totalGmv30d: PLATFORM_GMV_30D.reduce((s, d) => s + d.gmv, 0),
  commission30d: PLATFORM_GMV_30D.reduce((s, d) => s + d.commission, 0),
  activeVendors: VENDORS.filter((v) => v.status === "APPROVED").length,
  pendingVendors: VENDORS.filter((v) => v.status === "PENDING").length,
  totalProducts: PRODUCTS.length,
  totalCustomers: 4821,
  ordersToday: 142,
};

// ---------------------------------------------------------------------
// Digital downloads — purchased digital items (art books, manga, wallpapers)
// ---------------------------------------------------------------------

export interface MockDownload {
  id: string;
  title: string;
  format: "PDF" | "EPUB" | "ZIP" | "MP4";
  sizeMb: number;
  coverUrl: string;
  purchasedAt: string;
  vendorName: string;
  downloadCount: number;
  maxDownloads: number;
}

export const MOCK_DOWNLOADS: MockDownload[] = [
  {
    id: "d-001",
    title: "Frieren: Beyond Journey's End — Digital Art Book",
    format: "PDF",
    sizeMb: 124,
    coverUrl: PRODUCTS.find((p) => p.id === "p-042")?.imageUrl ?? "",
    purchasedAt: "2026-11-01",
    vendorName: "Manga Vault",
    downloadCount: 2,
    maxDownloads: 5,
  },
  {
    id: "d-002",
    title: "Demon Slayer Season 4 — Official Wallpaper Pack (4K)",
    format: "ZIP",
    sizeMb: 48,
    coverUrl: PRODUCTS.find((p) => p.id === "p-001")?.imageUrl ?? "",
    purchasedAt: "2026-10-15",
    vendorName: "Akihabara Direct",
    downloadCount: 1,
    maxDownloads: 10,
  },
  {
    id: "d-003",
    title: "Berserk Deluxe Edition — Digital Manga Vol. 1",
    format: "EPUB",
    sizeMb: 18,
    coverUrl: PRODUCTS.find((p) => p.id === "p-040")?.imageUrl ?? "",
    purchasedAt: "2026-09-28",
    vendorName: "Manga Vault",
    downloadCount: 3,
    maxDownloads: 5,
  },
];

// ---------------------------------------------------------------------
// Sample wishlist product IDs — pre-seeded for the demo customer account
// so the Wishlist tab has content on first login.
// ---------------------------------------------------------------------

export const SAMPLE_WISHLIST_IDS = ["p-001", "p-011", "p-040", "p-060", "p-090"];
