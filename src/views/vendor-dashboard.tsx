"use client";

import { useState } from "react";
import {
  Store, Wallet, Users, Package, FileText, TrendingUp, DollarSign, Star,
  Upload, Download, Plus, Truck, CheckCircle2, Ban, Percent, Banknote,
  Receipt, ShieldCheck, Link as LinkIcon, Save, MapPin, AlertTriangle, Trash2,
  type LucideIcon,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger, DialogClose,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/lib/stores";
import { VENDORS, PRODUCTS, formatCurrency, formatNumber, type MockVendor, type MockProduct } from "@/lib/mock-data";
import {
  VENDOR_STAFF, STAFF_PERMISSIONS, WAREHOUSES, WAREHOUSE_STOCK,
  VENDOR_PAYOUT_ACCOUNTS, VENDOR_PAYOUTS, VENDOR_STATEMENTS,
  VENDOR_PERF_14D, type StaffMember, type StaffRole,
} from "@/lib/dashboard-data";
import {
  DashboardShell, KpiCard, SectionIntro, AccessGate, downloadCSV, type NavGroup,
} from "@/components/dashboard/dashboard-shell";
import { toast } from "sonner";

const vendorNav: NavGroup[] = [
  {
    label: "Store",
    items: [
      { id: "overview", label: "Overview", icon: TrendingUp },
      { id: "storefront", label: "Storefront & Policies", icon: Store },
      { id: "staff", label: "Staff & Operators", icon: Users, badge: VENDOR_STAFF.filter((s) => s.status === "ACTIVE").length },
    ],
  },
  {
    label: "Operations",
    items: [
      { id: "inventory", label: "Inventory & Warehouses", icon: Package, badge: WAREHOUSES.length },
      { id: "payouts", label: "Payouts", icon: Wallet },
      { id: "reports", label: "Reports & Invoices", icon: FileText },
    ],
  },
];

export function VendorDashboard({ initialTab = "overview" }: { initialTab?: string }) {
  const { user } = useAuth();
  const [active, setActive] = useState(initialTab || "overview");

  if (!user || user.role !== "SELLER" || !user.vendorId) {
    return (
      <AccessGate
        icon={Store}
        title="Vendor access required"
        description="Sign in as a store owner to manage your brand, staff, inventory, and payouts."
      />
    );
  }

  const vendor = VENDORS.find((v) => v.id === user.vendorId) ?? VENDORS[0];
  const products = PRODUCTS.filter((p) => p.vendorId === vendor.id);

  return (
    <DashboardShell
      brand={{
        title: vendor.shopName,
        subtitle: "Vendor Control Center",
        icon: Store,
        gradient: "from-neon-orange to-neon-violet",
        badge: "STORE OWNER",
      }}
      navGroups={vendorNav}
      active={active}
      onNavigate={setActive}
    >
      {active === "overview" && <VendorOverview vendor={vendor} products={products} />}
      {active === "storefront" && <VendorStorefront vendor={vendor} />}
      {active === "staff" && <VendorStaff />}
      {active === "inventory" && <VendorInventory products={products} />}
      {active === "payouts" && <VendorPayouts vendor={vendor} />}
      {active === "reports" && <VendorReports />}
    </DashboardShell>
  );
}

// ---------------------------------------------------------------------
// Overview — store financial health
// ---------------------------------------------------------------------

function VendorOverview({ vendor, products }: { vendor: MockVendor; products: MockProduct[] }) {
  const revenue14 = VENDOR_PERF_14D.reduce((s, d) => s + d.revenue, 0);
  const commission14 = Math.round(revenue14 * vendor.commissionRate);
  const net14 = revenue14 - commission14;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5);

  const kpis = [
    { label: "Revenue (14d)", value: formatCurrency(revenue14), delta: "+12.4%", icon: DollarSign, color: "text-neon-orange" },
    { label: "Commission Deducted", value: formatCurrency(commission14), sub: `${(vendor.commissionRate * 100).toFixed(0)}% platform take`, icon: Percent, color: "text-neon-blue" },
    { label: "Net Earnings (14d)", value: formatCurrency(net14), delta: "+11.1%", icon: TrendingUp, color: "text-neon-green" },
    { label: "Available Balance", value: formatCurrency(vendor.balanceMinor), sub: "Pending clearance " + formatCurrency(Math.round(vendor.balanceMinor * 0.4)), icon: Wallet, color: "text-neon-violet" },
  ];

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <KpiCard key={k.label} icon={k.icon} label={k.label} value={k.value} delta={k.delta} sub={k.sub} color={k.color} />
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 border-border/60 bg-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="size-4 text-neon-orange" /> Revenue — Last 14 Days
            </CardTitle>
            <CardDescription>Gross sales before platform commission</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={VENDOR_PERF_14D}>
                <defs>
                  <linearGradient id="vRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97a18" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#f97a18" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="date" stroke="#888" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(d) => d.slice(5)} />
                <YAxis stroke="#888" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => formatCurrency(v)} />
                <Area type="monotone" dataKey="revenue" stroke="#f97a18" strokeWidth={2} fill="url(#vRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Store className="size-4 text-neon-violet" /> Store Health
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Row label="Store rating" value={`${vendor.rating}★`} />
            <Row label="Active products" value={formatNumber(products.length)} />
            <Row label="Followers" value={formatNumber(vendor.followerCount)} />
            <Row label="Commission rate" value={`${(vendor.commissionRate * 100).toFixed(0)}%`} />
            <Row label="Lifetime sales" value={formatCurrency(vendor.totalSalesMinor)} />
            <Separator />
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Joined</span>
              <span>{vendor.joinedAt}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-neon-orange/40 bg-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="size-4 text-neon-orange" /> Low-Stock Alerts
          </CardTitle>
          <CardDescription>Products at or below 5 units — restock before they sell out</CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">No low-stock products 🎉</p>
          ) : (
            lowStock.map((p) => (
              <div key={p.id} className="flex items-center gap-2 rounded-md border border-border p-2">
                <img src={p.imageUrl} alt="" className="size-9 rounded object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{p.title}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">{p.sku}</p>
                </div>
                <Badge className="bg-neon-orange/20 text-neon-orange border-0">{p.stock} left</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------
// Storefront & Policies — brand customization
// ---------------------------------------------------------------------

function VendorStorefront({ vendor }: { vendor: MockVendor }) {
  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <Card className="border-border/60 bg-card">
        <CardHeader>
          <CardTitle className="text-base">Storefront Customization</CardTitle>
          <CardDescription>Logo, banner, identity and social links</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="size-16 overflow-hidden rounded-xl border border-border bg-surface">
              <img src={vendor.logoUrl} alt="" className="size-full object-cover" />
            </div>
            <Button variant="outline" size="sm" onClick={() => toast.info("Upload logo (demo)")}>
              <Upload className="size-3.5 mr-1.5" /> Upload Logo
            </Button>
          </div>
          <div>
            <div className="relative h-24 overflow-hidden rounded-lg border border-border bg-surface-2">
              <img src={vendor.bannerUrl} alt="" className="size-full object-cover opacity-70" />
            </div>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => toast.info("Upload banner (demo)")}>
              <Upload className="size-3.5 mr-1.5" /> Upload Banner
            </Button>
          </div>
          <Field label="Store name" defaultValue={vendor.shopName} />
          <div>
            <Label className="text-xs text-muted-foreground">Store slug</Label>
            <div className="mt-1 flex items-center rounded-md border border-border bg-surface-2 pl-2 text-sm">
              <span className="text-muted-foreground">otakubazaar.com/store/</span>
              <Input defaultValue={vendor.slug} className="h-8 border-0 bg-transparent focus-visible:ring-0" />
            </div>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Description</Label>
            <Textarea defaultValue={vendor.description} className="mt-1 min-h-[70px] bg-surface-2" />
          </div>
          <div className="grid sm:grid-cols-3 gap-2">
            <Field label="Instagram" defaultValue="@akihabara_direct" icon={LinkIcon} />
            <Field label="Facebook" defaultValue="AkihabaraDirect" icon={LinkIcon} />
            <Field label="X / Twitter" defaultValue="@akihabara_bd" icon={LinkIcon} />
          </div>
          <Button className="bg-gradient-to-r from-neon-orange to-neon-violet text-white" onClick={() => toast.success("Storefront saved")}>
            <Save className="size-4 mr-1.5" /> Save Storefront
          </Button>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldCheck className="size-4 text-neon-green" /> Store Policies
          </CardTitle>
          <CardDescription>Return, shipping and warranty terms shown on your storefront</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground">Return policy</Label>
            <Textarea defaultValue="7-day return window for unopened items. Figures must be in original packaging with all accessories. Custom cosplay sizes are final sale." className="mt-1 min-h-[80px] bg-surface-2" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Shipping terms</Label>
            <Textarea defaultValue="Ships within 1-2 business days via Pathao / BD Express. Nationwide 2-3 day delivery. Free shipping over ৳1,000." className="mt-1 min-h-[80px] bg-surface-2" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Warranty disclaimer</Label>
            <Textarea defaultValue="Officially licensed figures carry manufacturer warranty. Bootleg/counterfeit policy: 100% authenticity guarantee or full refund." className="mt-1 min-h-[80px] bg-surface-2" />
          </div>
          <Button className="bg-neon-green text-black hover:opacity-90" onClick={() => toast.success("Policies saved")}>
            <Save className="size-4 mr-1.5" /> Save Policies
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------
// Staff & Operators
// ---------------------------------------------------------------------

const ROLE_BADGE: Record<StaffRole, string> = {
  OWNER: "bg-neon-orange/20 text-neon-orange border-0",
  MANAGER: "bg-neon-blue/20 text-neon-blue border-0",
  FINANCE: "bg-neon-green/20 text-neon-green border-0",
  INVENTORY: "bg-neon-violet/20 text-neon-violet border-0",
  CUSTOMER_SERVICE: "bg-muted text-muted-foreground border-0",
};

function VendorStaff() {
  const [staff, setStaff] = useState<StaffMember[]>(VENDOR_STAFF);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ name: string; email: string; role: StaffRole; perms: string[] }>({
    name: "", email: "", role: "INVENTORY", perms: ["catalog.manage"],
  });

  const togglePerm = (p: string) =>
    setForm((f) => ({ ...f, perms: f.perms.includes(p) ? f.perms.filter((x) => x !== p) : [...f.perms, p] }));

  const invite = () => {
    if (!form.name || !form.email) { toast.error("Name and email are required"); return; }
    const m: StaffMember = {
      id: `s-${Date.now()}`, name: form.name, email: form.email, role: form.role,
      permissions: form.perms, status: "INVITED", lastActive: "—",
    };
    setStaff((s) => [...s, m]);
    toast.success(`Invitation sent to ${form.email}`);
    setForm({ name: "", email: "", role: "INVENTORY", perms: ["catalog.manage"] });
    setOpen(false);
  };

  const cycleStatus = (id: string) =>
    setStaff((s) => s.map((m) => m.id === id ? { ...m, status: m.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" } : m));

  const remove = (id: string) => {
    setStaff((s) => s.filter((m) => m.id !== id));
    toast.success("Operator removed");
  };

  return (
    <>
      <SectionIntro title="Staff & Operators" description="Invite team members with scoped permissions to operate the store">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-to-r from-neon-orange to-neon-violet text-white">
              <Plus className="size-3.5 mr-1.5" /> Invite Operator
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Invite an operator</DialogTitle>
              <DialogDescription>They'll receive an email invite to join your store with the permissions below.</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <Field label="Full name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
              <Field label="Email" value={form.email} onChange={(v) => setForm((f) => ({ ...f, email: v }))} />
              <div>
                <Label className="text-xs text-muted-foreground">Role</Label>
                <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v as StaffRole }))}>
                  <SelectTrigger className="mt-1 bg-surface-2"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(["MANAGER", "FINANCE", "INVENTORY", "CUSTOMER_SERVICE"] as StaffRole[]).map((r) => (
                      <SelectItem key={r} value={r}>{r.replace("_", " ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Permissions</Label>
                <div className="mt-1 grid grid-cols-1 gap-1.5 rounded-md border border-border bg-surface-2 p-2">
                  {STAFF_PERMISSIONS.map((p) => (
                    <div key={p} className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-muted-foreground">{p}</span>
                      <Switch checked={form.perms.includes(p)} onCheckedChange={() => togglePerm(p)} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button className="bg-gradient-to-r from-neon-orange to-neon-violet text-white" onClick={invite}>Send invite</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SectionIntro>

      <Card className="border-border/60 bg-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>Operator</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.map((m) => (
                <TableRow key={m.id} className="border-border/80">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="size-8">
                        {m.avatarUrl && <AvatarImage src={m.avatarUrl} alt="" />}
                        <AvatarFallback className="text-xs bg-gradient-to-br from-neon-orange to-neon-blue text-white">{m.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{m.name}</p>
                        <p className="text-[10px] text-muted-foreground">{m.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Badge className={ROLE_BADGE[m.role]}>{m.role.replace("_", " ")}</Badge></TableCell>
                  <TableCell>
                    <span className="text-[10px] text-muted-foreground">{m.permissions.length} scopes</span>
                  </TableCell>
                  <TableCell>
                    <Badge className={m.status === "ACTIVE" ? "bg-neon-green/20 text-neon-green border-0" : m.status === "INVITED" ? "bg-neon-blue/20 text-neon-blue border-0" : "bg-destructive/20 text-destructive border-0"}>
                      {m.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{m.lastActive}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {m.role !== "OWNER" && (
                        <>
                          <Button variant="ghost" size="icon" className="size-7" onClick={() => cycleStatus(m.id)}>
                            {m.status === "ACTIVE" ? <Ban className="size-3.5" /> : <CheckCircle2 className="size-3.5 text-neon-green" />}
                          </Button>
                          <Button variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => remove(m.id)} title="Remove operator">
                            <Trash2 className="size-3.5" />
                          </Button>
                        </>
                      )}
                      {m.role === "OWNER" && <span className="text-[10px] text-muted-foreground pr-2">owner</span>}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------
// Inventory — bulk ops + multi-warehouse
// ---------------------------------------------------------------------

function VendorInventory({ products }: { products: MockProduct[] }) {
  const exportCatalog = () => {
    const rows: (string | number)[][] = [
      ["SKU", "Title", "Category", "Price (BDT)", "Stock", "Status"],
      ...products.map((p) => [p.sku, p.title, p.categoryName, (p.salePriceMinor ?? p.priceMinor) / 100, p.stock, p.status]),
    ];
    downloadCSV(`otakubazaar-catalog-${Date.now()}.csv`, rows);
    toast.success("Catalog exported as CSV");
  };

  return (
    <>
      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="border-border/60 bg-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><Package className="size-4 text-neon-orange" /> Bulk Inventory Operations</CardTitle>
            <CardDescription>Import or export your full catalog via CSV/Excel</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" className="bg-gradient-to-r from-neon-orange to-neon-blue text-white" onClick={() => toast.info("CSV import wizard (demo)")}>
                <Upload className="size-3.5 mr-1.5" /> Import CSV
              </Button>
              <Button size="sm" variant="outline" onClick={exportCatalog}>
                <Download className="size-3.5 mr-1.5" /> Export Catalog
              </Button>
              <Button size="sm" variant="outline" onClick={() => downloadCSV("otakubazaar-import-template.csv", [["SKU","Title","Category","Price","Stock","Status"],["AKI-EX-001","Example Figure","figures","2990","10","IN_STOCK"]])}>
                <FileText className="size-3.5 mr-1.5" /> Download Template
              </Button>
            </div>
            <Separator />
            <div className="grid grid-cols-3 gap-2 text-center">
              <Stat label="SKUs" value={formatNumber(products.length)} />
              <Stat label="In stock" value={formatNumber(products.filter((p) => p.stock > 0).length)} />
              <Stat label="Pre-orders" value={formatNumber(products.filter((p) => p.status === "PRE_ORDER").length)} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><MapPin className="size-4 text-neon-violet" /> Warehouses</CardTitle>
            <CardDescription>Stock allocation across fulfillment centers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {WAREHOUSES.map((w) => {
              const util = w.skuCount / w.capacity;
              return (
                <div key={w.id} className="rounded-md border border-border p-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{w.name}</p>
                      <p className="text-[10px] text-muted-foreground">{w.location} · {w.pendingShip} pending ship</p>
                    </div>
                    <span className="text-xs font-bold">{formatNumber(w.skuCount)}<span className="text-muted-foreground">/{w.capacity}</span></span>
                  </div>
                  <Progress value={util * 100} className="mt-2 h-1.5 [&>div]:bg-gradient-to-r [&>div]:from-neon-orange [&>div]:to-neon-violet" />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 bg-card">
        <CardHeader>
          <CardTitle className="text-base">Stock Allocation by Warehouse</CardTitle>
          <CardDescription>Live SKU counts per location — transfer stock between warehouses to balance fulfillment</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>SKU / Product</TableHead>
                <TableHead className="text-right">Dhaka</TableHead>
                <TableHead className="text-right">Chattogram</TableHead>
                <TableHead className="text-right">Tokyo</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {WAREHOUSE_STOCK.map((r) => (
                <TableRow key={r.sku} className="border-border/80">
                  <TableCell>
                    <p className="text-sm font-medium">{r.name}</p>
                    <p className="text-[10px] font-mono text-muted-foreground">{r.sku}</p>
                  </TableCell>
                  <TableCell className="text-right text-sm">{r.dhk}</TableCell>
                  <TableCell className="text-right text-sm">{r.cht}</TableCell>
                  <TableCell className="text-right text-sm">{r.tyo}</TableCell>
                  <TableCell className="text-right text-sm font-bold">
                    <span className={r.total === 0 ? "text-neon-orange" : ""}>{r.total}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------
// Payouts — accounts, withdrawals, history
// ---------------------------------------------------------------------

function VendorPayouts({ vendor }: { vendor: MockVendor }) {
  const [accounts, setAccounts] = useState(VENDOR_PAYOUT_ACCOUNTS);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("BKASH");

  const setDefault = (id: string) => {
    setAccounts((a) => a.map((x) => ({ ...x, isDefault: x.id === id })));
    toast.success("Default payout account updated");
  };

  const requestPayout = () => {
    const amt = Number(amount);
    if (!amt || amt <= 0) { toast.error("Enter a valid amount"); return; }
    if (amt > vendor.balanceMinor / 100) { toast.error("Amount exceeds available balance"); return; }
    toast.success(`Withdrawal of ৳${amt.toLocaleString()} requested via ${method}`);
    setAmount("");
  };

  return (
    <>
      <div className="grid sm:grid-cols-3 gap-3">
        <KpiCard icon={Wallet} label="Available Balance" value={formatCurrency(vendor.balanceMinor)} color="text-neon-green" sub="Ready to withdraw" />
        <KpiCard icon={Receipt} label="Pending Clearance" value={formatCurrency(Math.round(vendor.balanceMinor * 0.4))} color="text-neon-orange" sub="Available in 3-5 days" />
        <KpiCard icon={Banknote} label="Lifetime Earnings" value={formatCurrency(vendor.totalSalesMinor)} color="text-neon-violet" sub={`Since ${vendor.joinedAt}`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="border-border/60 bg-card">
          <CardHeader>
            <CardTitle className="text-base">Payout Accounts</CardTitle>
            <CardDescription>Linked destinations for withdrawals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {accounts.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-md border border-border p-2.5">
                <div className="grid size-8 place-items-center rounded bg-surface-2 text-[10px] font-bold text-neon-orange">{a.method}</div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{a.label}</p>
                  <p className="text-[10px] font-mono text-muted-foreground">{a.detail}</p>
                </div>
                {a.verified ? (
                  <Badge className="bg-neon-green/20 text-neon-green border-0 text-[9px]"><CheckCircle2 className="size-2.5 mr-0.5" /> Verified</Badge>
                ) : (
                  <Badge className="bg-neon-orange/20 text-neon-orange border-0 text-[9px]">Pending</Badge>
                )}
                <Switch checked={a.isDefault} onCheckedChange={() => setDefault(a.id)} />
              </div>
            ))}
            <Button variant="outline" size="sm" className="w-full" onClick={() => toast.info("Add payout account (demo)")}>
              <Plus className="size-3.5 mr-1.5" /> Link new account
            </Button>
          </CardContent>
        </Card>

        <Card className="border-neon-green/40 bg-card glow-green">
          <CardHeader>
            <CardTitle className="text-base">Request Withdrawal</CardTitle>
            <CardDescription>Funds arrive in 1-3 business days</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-md bg-surface-2 p-3 text-center">
              <p className="text-[10px] uppercase text-muted-foreground">Available</p>
              <p className="text-2xl font-bold text-neon-green">{formatCurrency(vendor.balanceMinor)}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Amount (BDT)</Label>
              <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 5000" className="mt-1 bg-surface-2" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Payout method</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger className="mt-1 bg-surface-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {accounts.filter((a) => a.verified).map((a) => (
                    <SelectItem key={a.id} value={a.method}>{a.method} · {a.detail}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full bg-neon-green text-black hover:opacity-90" onClick={requestPayout}>
              <Wallet className="size-4 mr-1.5" /> Request Payout
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 bg-card">
        <CardHeader><CardTitle className="text-base">Payout History</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>Date</TableHead><TableHead>Amount</TableHead><TableHead>Method</TableHead><TableHead>Destination</TableHead><TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {VENDOR_PAYOUTS.map((p) => (
                <TableRow key={p.id} className="border-border/80">
                  <TableCell className="text-sm">{p.date}</TableCell>
                  <TableCell className="text-sm font-semibold">{formatCurrency(p.amountMinor)}</TableCell>
                  <TableCell className="text-sm">{p.method}</TableCell>
                  <TableCell className="text-sm font-mono text-muted-foreground">{p.destination}</TableCell>
                  <TableCell>
                    <Badge className={
                      p.status === "PAID" ? "bg-neon-green/20 text-neon-green border-0" :
                      p.status === "PROCESSING" ? "bg-neon-blue/20 text-neon-blue border-0" :
                      p.status === "PENDING" ? "bg-neon-orange/20 text-neon-orange border-0" :
                      "bg-destructive/20 text-destructive border-0"
                    }>{p.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------
// Reports — tax / invoice / commission statements
// ---------------------------------------------------------------------

function VendorReports() {
  const latest = VENDOR_STATEMENTS[0];
  const total6 = VENDOR_STATEMENTS.reduce(
    (acc, s) => ({
      gross: acc.gross + s.grossMinor, commission: acc.commission + s.commissionMinor,
      tax: acc.tax + s.taxMinor, refunds: acc.refunds + s.refundsMinor, net: acc.net + s.netMinor,
    }),
    { gross: 0, commission: 0, tax: 0, refunds: 0, net: 0 },
  );

  const downloadStatement = (month: string, s: typeof VENDOR_STATEMENTS[number]) => {
    downloadCSV(`statement-${month}.csv`, [
      ["OtakuBazaar Vendor Statement"],
      ["Month", month],
      ["", ""],
      ["Metric", "Amount (BDT)"],
      ["Gross sales", s.grossMinor / 100],
      ["Platform commission", s.commissionMinor / 100],
      ["Tax collected", s.taxMinor / 100],
      ["Refunds", s.refundsMinor / 100],
      ["Net earnings", s.netMinor / 100],
      ["Orders", s.orders],
    ]);
    toast.success(`Statement for ${month} downloaded`);
  };

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard icon={DollarSign} label="Gross (6mo)" value={formatCurrency(total6.gross)} color="text-neon-orange" />
        <KpiCard icon={Percent} label="Commission (6mo)" value={formatCurrency(total6.commission)} color="text-neon-blue" />
        <KpiCard icon={Receipt} label="Tax (6mo)" value={formatCurrency(total6.tax)} color="text-neon-violet" />
        <KpiCard icon={Ban} label="Refunds (6mo)" value={formatCurrency(total6.refunds)} color="text-destructive" />
        <KpiCard icon={Wallet} label="Net (6mo)" value={formatCurrency(total6.net)} color="text-neon-green" />
      </div>

      <Card className="border-border/60 bg-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><FileText className="size-4 text-neon-orange" /> Monthly Statements</CardTitle>
          <CardDescription>Download tax invoices and commission reports for accounting · Latest: {latest.month}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>Month</TableHead><TableHead>Gross</TableHead><TableHead>Commission</TableHead><TableHead>Tax</TableHead><TableHead>Refunds</TableHead><TableHead>Net</TableHead><TableHead className="text-right">Invoice</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {VENDOR_STATEMENTS.map((s) => (
                <TableRow key={s.month} className="border-border/80">
                  <TableCell className="text-sm font-medium">{s.month}</TableCell>
                  <TableCell className="text-sm">{formatCurrency(s.grossMinor)}</TableCell>
                  <TableCell className="text-sm text-neon-blue">{formatCurrency(s.commissionMinor)}</TableCell>
                  <TableCell className="text-sm">{formatCurrency(s.taxMinor)}</TableCell>
                  <TableCell className="text-sm text-destructive">{formatCurrency(s.refundsMinor)}</TableCell>
                  <TableCell className="text-sm font-bold text-neon-green">{formatCurrency(s.netMinor)}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => downloadStatement(s.month, s)}>
                      <Download className="size-3 mr-1.5" /> CSV
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

// --- tiny inline helpers ---------------------------------------------

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-surface-2 p-2">
      <p className="text-base font-bold">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}

function Field({
  label, defaultValue, value, onChange, icon: Icon,
}: {
  label: string; defaultValue?: string; value?: string; onChange?: (v: string) => void; icon?: LucideIcon;
}) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="mt-1 flex items-center rounded-md border border-border bg-surface-2 px-2">
        {Icon && <Icon className="size-3.5 text-muted-foreground mr-1.5" />}
        <Input
          defaultValue={defaultValue}
          value={value}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          className="h-8 border-0 bg-transparent focus-visible:ring-0"
        />
      </div>
    </div>
  );
}
