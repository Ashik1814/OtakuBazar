"use client";

import { useMemo, useState } from "react";
import {
  TrendingUp, DollarSign, Store, Users, Package, Clock, Star, ArrowUpRight,
  AlertTriangle, ShieldCheck, Search, Ban, Trash2, Eye, CheckCircle2, XCircle,
  FileText, Percent, Wallet, Banknote, Download, Scale, Tag, Image as ImageIcon,
  Layers, Pencil, Plus, Ticket, Megaphone, Mail, Bell, Send, BarChart3, Globe,
  Languages, ScrollText, ShieldAlert, type LucideIcon,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { useNav } from "@/lib/stores";
import {
  VENDORS, PRODUCTS, CATEGORIES, FRANCHISES, PLATFORM_METRICS, PLATFORM_GMV_30D,
  formatCurrency, formatNumber,
} from "@/lib/mock-data";
import {
  PLATFORM_USERS, ADMIN_ROLES, ADMIN_PERMISSION_KEYS, VENDOR_APPLICATIONS,
  COMMISSION_RULES, PAYOUT_REQUESTS, FINANCIAL_LEDGER_30D, FINANCIAL_SUMMARY,
  DISPUTES, MODERATION_QUEUE, BANNERS, VOUCHER_CAMPAIGNS, BROADCASTS,
  AUDIT_LOGS, CURRENCIES, REGION_TAX_RATES, LANGUAGES, TRAFFIC_SOURCES,
  CONVERSION_FUNNEL, TOP_SERIES, type PlatformUser, type VendorApplication,
  type PayoutRequest, type Dispute, type ModerationItem, type AdminRole,
} from "@/lib/dashboard-data";
import { KpiCard, SectionIntro, downloadCSV } from "@/components/dashboard/dashboard-shell";
import { toast } from "sonner";

// =====================================================================
// 1. OVERVIEW
// =====================================================================

export function AdminOverview() {
  const pendingVendors = VENDORS.filter((v) => v.status === "PENDING");
  const openDisputes = DISPUTES.filter((d) => d.status === "OPEN" || d.status === "UNDER_REVIEW");
  const kpis = [
    { label: "GMV (30d)", value: formatCurrency(PLATFORM_METRICS.totalGmv30d), delta: "+18.2%", icon: DollarSign, color: "text-neon-orange" },
    { label: "Commission (30d)", value: formatCurrency(PLATFORM_METRICS.commission30d), delta: "+15.4%", icon: TrendingUp, color: "text-neon-blue" },
    { label: "Active Vendors", value: formatNumber(PLATFORM_METRICS.activeVendors), delta: "+2", icon: Store, color: "text-neon-green" },
    { label: "Customers", value: formatNumber(PLATFORM_METRICS.totalCustomers), delta: "+128", icon: Users, color: "text-neon-violet" },
    { label: "Total Products", value: formatNumber(PLATFORM_METRICS.totalProducts), delta: "+12", icon: Package, color: "text-neon-orange" },
    { label: "Orders Today", value: formatNumber(PLATFORM_METRICS.ordersToday), delta: "+9", icon: TrendingUp, color: "text-neon-blue" },
  ];

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((k) => (
          <KpiCard key={k.label} icon={k.icon} label={k.label} value={k.value} delta={k.delta} color={k.color} />
        ))}
      </div>

      <Card className="border-border/60 bg-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="size-4 text-neon-orange" /> Platform GMV & Commission — 30 Days</CardTitle>
          <CardDescription>Gross merchandise value vs. 10% platform commission</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={PLATFORM_GMV_30D}>
              <defs>
                <linearGradient id="aGmv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f97a18" stopOpacity={0.4} /><stop offset="100%" stopColor="#f97a18" stopOpacity={0} /></linearGradient>
                <linearGradient id="aCom" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fba75a" stopOpacity={0.4} /><stop offset="100%" stopColor="#fba75a" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="date" stroke="#888" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(d) => d.slice(5)} />
              <YAxis stroke="#888" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => formatCurrency(v)} />
              <Area type="monotone" dataKey="gmv" stroke="#f97a18" strokeWidth={2} fill="url(#aGmv)" />
              <Area type="monotone" dataKey="commission" stroke="#fba75a" strokeWidth={2} fill="url(#aCom)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="border-neon-orange/40 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="size-4 text-neon-orange" /> Pending Vendor Approvals</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {pendingVendors.length === 0 ? <p className="text-sm text-muted-foreground py-4 text-center">No pending approvals</p> : pendingVendors.map((v) => (
              <div key={v.id} className="flex items-center gap-2 rounded-md border border-border p-2">
                <Avatar className="size-8"><AvatarImage src={v.logoUrl} alt="" /><AvatarFallback className="text-xs">{v.shopName.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{v.shopName}</p><p className="text-[10px] text-muted-foreground">Applied {v.joinedAt}</p></div>
                <Button size="sm" className="bg-neon-green text-black hover:opacity-90 h-7" onClick={() => toast.success(`${v.shopName} approved`)}><CheckCircle2 className="size-3 mr-1" /> Approve</Button>
                <Button size="sm" variant="ghost" className="h-7 text-destructive" onClick={() => toast.success("Rejected")}><XCircle className="size-3" /></Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="size-4 text-destructive" /> Open Disputes & Flags</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {openDisputes.map((d) => (
              <div key={d.id} className="rounded-md border border-border p-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{d.orderCode} · {d.buyer}</p>
                  <Badge className="bg-neon-orange/20 text-neon-orange border-0 text-[9px]">{d.status.replace("_", " ")}</Badge>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">{d.reason} · vs {d.vendorName}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

// =====================================================================
// 2. USERS & ROLES (RBAC)
// =====================================================================

export function AdminUsers() {
  const [users, setUsers] = useState<PlatformUser[]>(PLATFORM_USERS);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("ALL");
  const [roles, setRoles] = useState<AdminRole[]>(ADMIN_ROLES);

  const filtered = useMemo(() => users.filter((u) => {
    const matchesQ = !q || u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase());
    const matchesRole = role === "ALL" || u.role === role;
    return matchesQ && matchesRole;
  }), [users, q, role]);

  const cycleStatus = (id: string) =>
    setUsers((s) => s.map((u) => u.id === id ? { ...u, status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" } : u));

  const ban = (id: string) => { setUsers((s) => s.map((u) => u.id === id ? { ...u, status: "BANNED" } : u)); toast.success("User banned"); };
  const remove = (id: string) => { setUsers((s) => s.filter((u) => u.id !== id)); toast.success("Account deleted"); };

  const togglePerm = (roleId: string, key: string) =>
    setRoles((rs) => rs.map((r) => r.id === roleId ? { ...r, permissions: { ...r.permissions, [key]: !r.permissions[key] } } : r));

  return (
    <>
      <Card className="border-border/60 bg-card">
        <CardHeader>
          <SectionIntro title="User Accounts" description="View, search, suspend, ban or delete customer, vendor and staff accounts">
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email…" className="h-8 pl-8 w-56 bg-surface-2" />
              </div>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="h-8 w-36 bg-surface-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["ALL", "CUSTOMER", "SELLER", "ADMIN"].map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </SectionIntro>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
              <TableHead>User</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Orders</TableHead><TableHead>Spent</TableHead><TableHead>Joined</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {filtered.map((u) => (
                <TableRow key={u.id} className="border-border/80">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="size-8">{u.avatarUrl && <AvatarImage src={u.avatarUrl} alt="" />}<AvatarFallback className="text-xs bg-gradient-to-br from-neon-orange to-neon-blue text-white">{u.name.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                      <div><p className="text-sm font-medium">{u.name}</p><p className="text-[10px] text-muted-foreground">{u.email}</p></div>
                    </div>
                  </TableCell>
                  <TableCell><Badge className={u.role === "ADMIN" ? "bg-neon-orange/20 text-neon-orange border-0" : u.role === "SELLER" ? "bg-neon-green/20 text-neon-green border-0" : "bg-surface-2 text-muted-foreground border-0"}>{u.role}</Badge></TableCell>
                  <TableCell><Badge className={u.status === "ACTIVE" ? "bg-neon-green/20 text-neon-green border-0" : u.status === "SUSPENDED" ? "bg-neon-orange/20 text-neon-orange border-0" : "bg-destructive/20 text-destructive border-0"}>{u.status}</Badge></TableCell>
                  <TableCell className="text-sm">{u.orders}</TableCell>
                  <TableCell className="text-sm font-semibold">{u.spentMinor > 0 ? formatCurrency(u.spentMinor) : "—"}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{u.joined}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => toast.info("User detail (demo)")}><Eye className="size-3.5" /></Button>
                      {u.status !== "BANNED" && <Button variant="ghost" size="icon" className="size-7" onClick={() => cycleStatus(u.id)} title="Suspend / activate"><Ban className="size-3.5" /></Button>}
                      <Button variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => ban(u.id)} title="Ban"><ShieldAlert className="size-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => remove(u.id)} title="Delete"><Trash2 className="size-3.5" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="size-4 text-neon-orange" /> Roles & Permissions (RBAC)</CardTitle>
          <CardDescription>Custom admin roles with granular permission toggles</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {roles.map((r) => (
            <div key={r.id} className="rounded-lg border border-border p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ background: r.color }} />
                  <p className="text-sm font-bold">{r.name}</p>
                  <Badge className="bg-surface-2 text-muted-foreground border-0 text-[9px]">{r.members} members</Badge>
                </div>
                <span className="text-[11px] text-muted-foreground">{r.description}</span>
              </div>
              <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-1.5">
                {ADMIN_PERMISSION_KEYS.map((k) => (
                  <label key={k} className="flex items-center justify-between rounded border border-border/60 bg-surface-2 px-2 py-1">
                    <span className="font-mono text-[10px] text-muted-foreground truncate">{k}</span>
                    <Switch checked={!!r.permissions[k]} onCheckedChange={() => togglePerm(r.id, k)} />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

// =====================================================================
// 3. VENDOR VERIFICATION
// =====================================================================

export function AdminVendors() {
  const setView = useNav((s) => s.setView);
  const [apps, setApps] = useState<VendorApplication[]>(VENDOR_APPLICATIONS);
  const pending = apps.filter((a) => a.status === "PENDING" || a.status === "CHANGES_REQUESTED");
  const approvedVendors = VENDORS.filter((v) => v.status === "APPROVED");

  const decide = (id: string, status: VendorApplication["status"], label: string) => {
    setApps((a) => a.map((x) => x.id === id ? { ...x, status } : x));
    toast.success(label);
  };

  return (
    <>
      <Card className="border-neon-orange/40 bg-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><FileText className="size-4 text-neon-orange" /> Verification Queue</CardTitle>
          <CardDescription>Review registration documents, business licenses and identity before approval</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {pending.length === 0 ? <p className="text-sm text-muted-foreground py-4 text-center">Queue is clear 🎉</p> : pending.map((a) => (
            <div key={a.id} className="rounded-lg border border-border p-3">
              <div className="flex items-center gap-3">
                <Avatar className="size-10"><AvatarImage src={a.logoUrl} alt="" /><AvatarFallback className="text-xs">{a.shopName.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold">{a.shopName} {a.status === "CHANGES_REQUESTED" && <Badge className="bg-neon-orange/20 text-neon-orange border-0 text-[9px] ml-1">Changes requested</Badge>}</p>
                  <p className="text-[11px] text-muted-foreground">{a.ownerName} · {a.email} · {a.country}</p>
                </div>
                <div className="text-right text-[11px] text-muted-foreground">
                  <p>{a.docType}</p><p className="font-mono">{a.docRef}</p><p>Applied {a.appliedAt}</p>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => toast.info(`Reviewing ${a.docType} (demo)`)}><Eye className="size-3 mr-1.5" /> Review documents</Button>
                <Button size="sm" className="bg-neon-green text-black hover:opacity-90" onClick={() => decide(a.id, "APPROVED", `${a.shopName} approved`)}><CheckCircle2 className="size-3 mr-1.5" /> Approve</Button>
                <Button size="sm" variant="outline" onClick={() => decide(a.id, "CHANGES_REQUESTED", `Changes requested from ${a.shopName}`)}><Pencil className="size-3 mr-1.5" /> Request changes</Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => decide(a.id, "REJECTED", `${a.shopName} rejected`)}><XCircle className="size-3 mr-1.5" /> Reject</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card">
        <CardHeader><CardTitle className="text-base">Approved Vendors</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
              <TableHead>Vendor</TableHead><TableHead>Products</TableHead><TableHead>Sales</TableHead><TableHead>Commission</TableHead><TableHead>Rating</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {approvedVendors.map((v) => (
                <TableRow key={v.id} className="border-border/80">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="size-8"><AvatarImage src={v.logoUrl} alt="" /><AvatarFallback className="text-xs">{v.shopName.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                      <div><p className="text-sm font-medium">{v.shopName}</p><p className="text-[10px] text-muted-foreground">since {v.joinedAt}</p></div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{v.productCount}</TableCell>
                  <TableCell className="text-sm font-semibold">{formatCurrency(v.totalSalesMinor)}</TableCell>
                  <TableCell className="text-sm text-neon-orange">{(v.commissionRate * 100).toFixed(0)}%</TableCell>
                  <TableCell className="text-sm"><span className="flex items-center gap-0.5"><Star className="size-3 fill-neon-green text-neon-green" />{v.rating || "—"}</span></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => setView("vendor-shop", v.id)}><Eye className="size-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => toast.success(`${v.shopName} suspended`)}><Ban className="size-3.5" /></Button>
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

// =====================================================================
// 4. FINANCE — commission engine, payouts, ledger, disputes
// =====================================================================

export function AdminFinance() {
  const [rules, setRules] = useState(COMMISSION_RULES);
  const [payouts, setPayouts] = useState<PayoutRequest[]>(PAYOUT_REQUESTS);
  const [disputes, setDisputes] = useState<Dispute[]>(DISPUTES);

  const setRate = (id: string, rate: number) => setRules((rs) => rs.map((r) => r.id === id ? { ...r, rate } : r));
  const decidePayout = (id: string, status: PayoutRequest["status"], label: string) => {
    setPayouts((p) => p.map((x) => x.id === id ? { ...x, status } : x));
    toast.success(label);
  };
  const decideDispute = (id: string, status: Dispute["status"], label: string) => {
    setDisputes((d) => d.map((x) => x.id === id ? { ...x, status } : x));
    toast.success(label);
  };

  const exportLedger = () => {
    downloadCSV(`platform-ledger-30d.csv`, [
      ["Date", "GMV", "Commission", "Tax", "Refunds", "Fees"],
      ...FINANCIAL_LEDGER_30D.map((d) => [d.date, d.gmv / 100, d.commission / 100, d.tax / 100, d.refunds / 100, d.fees / 100]),
    ]);
    toast.success("Ledger exported");
  };

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard icon={DollarSign} label="GMV (30d)" value={formatCurrency(FINANCIAL_SUMMARY.gmv)} color="text-neon-orange" />
        <KpiCard icon={Percent} label="Commission" value={formatCurrency(FINANCIAL_SUMMARY.commission)} color="text-neon-blue" />
        <KpiCard icon={Scale} label="Tax Collected" value={formatCurrency(FINANCIAL_SUMMARY.tax)} color="text-neon-violet" />
        <KpiCard icon={Wallet} label="Refunds" value={formatCurrency(FINANCIAL_SUMMARY.refunds)} color="text-destructive" />
        <KpiCard icon={Banknote} label="Net Revenue" value={formatCurrency(FINANCIAL_SUMMARY.net)} color="text-neon-green" />
      </div>

      {/* Commission engine */}
      <Card className="border-border/60 bg-card">
        <CardHeader>
          <SectionIntro title="Commission Engine" description="Global take rate with category and vendor overrides">
            <Button size="sm" variant="outline" onClick={() => toast.success("Commission rules saved")}><Percent className="size-3.5 mr-1.5" /> Save rates</Button>
          </SectionIntro>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-3">
          {(["GLOBAL", "CATEGORY", "VENDOR"] as const).map((scope) => (
            <div key={scope} className="rounded-lg border border-border p-3">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{scope} rules</p>
              <div className="space-y-2">
                {rules.filter((r) => r.scope === scope).map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-2">
                    <span className="text-xs truncate">{r.target}</span>
                    <div className="flex items-center gap-1">
                      <Input type="number" value={Math.round(r.rate * 100)} onChange={(e) => setRate(r.id, Number(e.target.value) / 100)} className="h-7 w-14 bg-surface-2 text-xs" />
                      <span className="text-xs text-muted-foreground">%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Payout requests */}
        <Card className="border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Wallet className="size-4 text-neon-green" /> Vendor Payout Requests</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {payouts.filter((p) => p.status === "PENDING" || p.status === "APPROVED").map((p) => (
              <div key={p.id} className="rounded-md border border-border p-2.5">
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium">{p.vendorName}</p><p className="text-[10px] text-muted-foreground">{p.method} · {p.destination} · {p.requestedAt}</p></div>
                  <p className="text-sm font-bold text-neon-green">{formatCurrency(p.amountMinor)}</p>
                </div>
                <div className="mt-2 flex gap-2">
                  {p.status === "PENDING" && <>
                    <Button size="sm" className="bg-neon-green text-black h-7" onClick={() => decidePayout(p.id, "APPROVED", `${p.vendorName} payout approved`)}><CheckCircle2 className="size-3 mr-1" /> Approve</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-destructive" onClick={() => decidePayout(p.id, "REJECTED", `${p.vendorName} payout rejected`)}><XCircle className="size-3 mr-1" /> Reject</Button>
                  </>}
                  {p.status === "APPROVED" && <Button size="sm" className="h-7" onClick={() => decidePayout(p.id, "PAID", `${p.vendorName} payout processed`)}><Banknote className="size-3 mr-1" /> Mark paid</Button>}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Disputes */}
        <Card className="border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Scale className="size-4 text-neon-orange" /> Dispute & Refund Arbitration</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {disputes.filter((d) => d.status !== "REFUNDED" && d.status !== "RESOLVED").map((d) => (
              <div key={d.id} className="rounded-md border border-border p-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{d.orderCode} · {d.buyer} vs {d.vendorName}</p>
                  <p className="text-sm font-bold">{formatCurrency(d.amountMinor)}</p>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">{d.reason} · {d.openedAt}</p>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="outline" className="h-7" onClick={() => decideDispute(d.id, "RESOLVED", "Dispute resolved in vendor's favour")}>Resolve</Button>
                  <Button size="sm" className="bg-neon-orange text-white h-7" onClick={() => decideDispute(d.id, "REFUNDED", "Platform-backed refund issued")}>Issue refund</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Ledger */}
      <Card className="border-border/60 bg-card">
        <CardHeader>
          <SectionIntro title="Financial Ledger — 30 Days" description="GMV, commission, tax, refunds and transaction fees">
            <Button size="sm" variant="outline" onClick={exportLedger}><Download className="size-3.5 mr-1.5" /> Export CSV</Button>
          </SectionIntro>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={FINANCIAL_LEDGER_30D}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="date" stroke="#888" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(d) => d.slice(5)} />
              <YAxis stroke="#888" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="gmv" name="GMV" fill="#f97a18" radius={[4, 4, 0, 0]} />
              <Bar dataKey="commission" name="Commission" fill="#fba75a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="refunds" name="Refunds" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </>
  );
}

// =====================================================================
// 5. CATALOG & CONTENT MODERATION
// =====================================================================

export function AdminCatalog() {
  const [queue, setQueue] = useState<ModerationItem[]>(MODERATION_QUEUE);
  const [banners, setBanners] = useState(BANNERS);

  const act = (id: string, status: ModerationItem["status"], label: string) => {
    setQueue((q) => q.map((m) => m.id === id ? { ...m, status } : m));
    toast.success(label);
  };
  const toggleBanner = (id: string) => {
    setBanners((b) => b.map((x) => x.id === id ? { ...x, status: x.status === "LIVE" ? "DRAFT" : "LIVE" } : x));
    toast.success("Banner status updated");
  };

  return (
    <>
      <Card className="border-border/60 bg-card">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="size-4 text-neon-orange" /> Product & Content Moderation</CardTitle>
          <CardDescription>Bootleg/counterfeit checks, copyright & policy violations</CardDescription></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
              <TableHead>Type</TableHead><TableHead>Target</TableHead><TableHead>Reason</TableHead><TableHead>Reported</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {queue.filter((m) => m.status === "OPEN").map((m) => (
                <TableRow key={m.id} className="border-border/80">
                  <TableCell><Badge variant="outline" className="text-[10px]">{m.type}</Badge></TableCell>
                  <TableCell className="text-sm">{m.target}{m.vendorName && <span className="block text-[10px] text-muted-foreground">{m.vendorName}</span>}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{m.reason}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{m.reportedAt}</TableCell>
                  <TableCell><Badge className="bg-neon-orange/20 text-neon-orange border-0">{m.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" className="h-7" onClick={() => act(m.id, "RESOLVED", "Reviewed & dismissed")}>Dismiss</Button>
                      <Button size="sm" variant="ghost" className="h-7 text-destructive" onClick={() => act(m.id, "REMOVED", "Removed & vendor notified")}>Remove</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="border-border/60 bg-card">
          <CardHeader>
            <SectionIntro title="Taxonomy & Categories" description="Master categories and anime series tags">
              <Button size="sm" variant="outline" onClick={() => toast.info("Add category (demo)")}><Plus className="size-3.5 mr-1.5" /> Add</Button>
            </SectionIntro>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-2">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase text-muted-foreground">Categories</p>
              <div className="space-y-1 max-h-56 overflow-y-auto">
                {CATEGORIES.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded border border-border/60 bg-surface-2 px-2 py-1">
                    <span className="text-xs truncate">{c.name}</span>
                    <span className="text-[10px] text-muted-foreground">{c.productCount}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase text-muted-foreground">Anime Series</p>
              <div className="space-y-1 max-h-56 overflow-y-auto">
                {FRANCHISES.map((f) => (
                  <div key={f.id} className="flex items-center justify-between rounded border border-border/60 bg-surface-2 px-2 py-1">
                    <span className="text-xs truncate">{f.name}</span>
                    <span className="text-[10px] text-muted-foreground">{f.productCount}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card">
          <CardHeader>
            <SectionIntro title="Homepage & Banners" description="Hero, flash sales, seasonal and featured-vendor slots">
              <Button size="sm" variant="outline" onClick={() => toast.info("New banner (demo)")}><Plus className="size-3.5 mr-1.5" /> Banner</Button>
            </SectionIntro>
          </CardHeader>
          <CardContent className="space-y-2">
            {banners.map((b) => (
              <div key={b.id} className="rounded-md border border-border p-2.5">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{b.title}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{b.subtitle}</p>
                  </div>
                  <Badge variant="outline" className="text-[9px] ml-2">{b.slot}</Badge>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">{b.clicks.toLocaleString()} clicks · {b.startsAt} → {b.endsAt}</span>
                  <div className="flex items-center gap-2">
                    <Badge className={b.status === "LIVE" ? "bg-neon-green/20 text-neon-green border-0 text-[9px]" : b.status === "SCHEDULED" ? "bg-neon-blue/20 text-neon-blue border-0 text-[9px]" : "bg-muted text-muted-foreground border-0 text-[9px]"}>{b.status}</Badge>
                    <Switch checked={b.status === "LIVE"} onCheckedChange={() => toggleBanner(b.id)} />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

// =====================================================================
// 6. MARKETING — vouchers + broadcasts
// =====================================================================

export function AdminMarketing() {
  const [vouchers, setVouchers] = useState(VOUCHER_CAMPAIGNS);
  const [voucherOpen, setVoucherOpen] = useState(false);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcast, setBroadcast] = useState({ channel: "EMAIL", audience: "All customers", subject: "", body: "" });

  const addVoucher = () => {
    const code = `PROMO${Math.floor(Math.random() * 900 + 100)}`;
    setVouchers((v) => [{ id: `v-${Date.now()}`, code, type: "PERCENT", value: 15, scope: "SITE", minOrderMinor: 50000, used: 0, limit: 1000, startsAt: "2026-11-15", endsAt: "2026-12-31", status: "ACTIVE" }, ...v]);
    toast.success(`Voucher ${code} created`);
    setVoucherOpen(false);
  };

  const sendBroadcast = () => {
    if (!broadcast.subject) { toast.error("Subject required"); return; }
    toast.success(`${broadcast.channel} broadcast queued to "${broadcast.audience}"`);
    setBroadcast({ channel: "EMAIL", audience: "All customers", subject: "", body: "" });
    setBroadcastOpen(false);
  };

  return (
    <>
      <Card className="border-border/60 bg-card">
        <CardHeader>
          <SectionIntro title="Voucher & Coupon Engine" description="Site-wide, category, vendor and pre-order discount campaigns">
            <Dialog open={voucherOpen} onOpenChange={setVoucherOpen}>
              <DialogTrigger asChild><Button size="sm" className="bg-gradient-to-r from-neon-orange to-neon-blue text-white"><Plus className="size-3.5 mr-1.5" /> New voucher</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Create voucher campaign</DialogTitle><DialogDescription>A new discount code goes live immediately.</DialogDescription></DialogHeader>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div><Label className="text-xs text-muted-foreground">Type</Label><Select defaultValue="PERCENT"><SelectTrigger className="mt-1 bg-surface-2"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="PERCENT">Percent</SelectItem><SelectItem value="FLAT">Flat</SelectItem></SelectContent></Select></div>
                    <div><Label className="text-xs text-muted-foreground">Value</Label><Input defaultValue="15" className="mt-1 bg-surface-2" /></div>
                  </div>
                  <div><Label className="text-xs text-muted-foreground">Scope</Label><Select defaultValue="SITE"><SelectTrigger className="mt-1 bg-surface-2"><SelectValue /></SelectTrigger><SelectContent>{["SITE", "CATEGORY", "VENDOR", "PREORDER"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                  <div className="grid grid-cols-2 gap-2">
                    <div><Label className="text-xs text-muted-foreground">Min order (BDT)</Label><Input defaultValue="500" className="mt-1 bg-surface-2" /></div>
                    <div><Label className="text-xs text-muted-foreground">Usage limit</Label><Input defaultValue="1000" className="mt-1 bg-surface-2" /></div>
                  </div>
                </div>
                <DialogFooter><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose><Button className="bg-gradient-to-r from-neon-orange to-neon-blue text-white" onClick={addVoucher}>Create</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </SectionIntro>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
              <TableHead>Code</TableHead><TableHead>Discount</TableHead><TableHead>Scope</TableHead><TableHead>Used / Limit</TableHead><TableHead>Period</TableHead><TableHead>Status</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {vouchers.map((v) => (
                <TableRow key={v.id} className="border-border/80">
                  <TableCell className="font-mono text-sm font-bold text-neon-orange">{v.code}</TableCell>
                  <TableCell className="text-sm">{v.type === "PERCENT" ? `${v.value}%` : formatCurrency(v.value)}</TableCell>
                  <TableCell className="text-sm">{v.scope}</TableCell>
                  <TableCell className="text-sm">
                    <div className="flex items-center gap-2">
                      <span>{v.used}/{v.limit}</span>
                      <Progress value={(v.used / v.limit) * 100} className="h-1.5 w-16 [&>div]:bg-neon-orange" />
                    </div>
                  </TableCell>
                  <TableCell className="text-[11px] text-muted-foreground">{v.startsAt} → {v.endsAt}</TableCell>
                  <TableCell><Badge className={v.status === "ACTIVE" ? "bg-neon-green/20 text-neon-green border-0" : v.status === "SCHEDULED" ? "bg-neon-blue/20 text-neon-blue border-0" : "bg-muted text-muted-foreground border-0"}>{v.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card">
        <CardHeader>
          <SectionIntro title="Broadcasts & Notifications" description="Targeted email, push and in-app announcements">
            <Dialog open={broadcastOpen} onOpenChange={setBroadcastOpen}>
              <DialogTrigger asChild><Button size="sm" variant="outline"><Megaphone className="size-3.5 mr-1.5" /> Compose</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Compose broadcast</DialogTitle><DialogDescription>Send to a targeted audience segment.</DialogDescription></DialogHeader>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div><Label className="text-xs text-muted-foreground">Channel</Label><Select value={broadcast.channel} onValueChange={(v) => setBroadcast((b) => ({ ...b, channel: v }))}><SelectTrigger className="mt-1 bg-surface-2"><SelectValue /></SelectTrigger><SelectContent>{["EMAIL", "PUSH", "INAPP"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                    <div><Label className="text-xs text-muted-foreground">Audience</Label><Select value={broadcast.audience} onValueChange={(v) => setBroadcast((b) => ({ ...b, audience: v }))}><SelectTrigger className="mt-1 bg-surface-2"><SelectValue /></SelectTrigger><SelectContent>{["All customers", "Wishlist holders", "Pre-order customers", "All vendors"].map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent></Select></div>
                  </div>
                  <div><Label className="text-xs text-muted-foreground">Subject</Label><Input value={broadcast.subject} onChange={(e) => setBroadcast((b) => ({ ...b, subject: e.target.value }))} className="mt-1 bg-surface-2" /></div>
                  <div><Label className="text-xs text-muted-foreground">Message</Label><Textarea value={broadcast.body} onChange={(e) => setBroadcast((b) => ({ ...b, body: e.target.value }))} className="mt-1 min-h-[80px] bg-surface-2" /></div>
                </div>
                <DialogFooter><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose><Button className="bg-gradient-to-r from-neon-orange to-neon-blue text-white" onClick={sendBroadcast}><Send className="size-3.5 mr-1.5" /> Send</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </SectionIntro>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
              <TableHead>Channel</TableHead><TableHead>Audience</TableHead><TableHead>Subject</TableHead><TableHead>Sent</TableHead><TableHead>Reach</TableHead><TableHead>Open rate</TableHead><TableHead>Status</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {BROADCASTS.map((b) => (
                <TableRow key={b.id} className="border-border/80">
                  <TableCell><Badge variant="outline" className="text-[10px]">{b.channel}</Badge></TableCell>
                  <TableCell className="text-sm">{b.audience}</TableCell>
                  <TableCell className="text-sm">{b.subject}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{b.sentAt}</TableCell>
                  <TableCell className="text-sm">{b.reach.toLocaleString()}</TableCell>
                  <TableCell className="text-sm">{(b.openRate * 100).toFixed(0)}%</TableCell>
                  <TableCell><Badge className={b.status === "SENT" ? "bg-neon-green/20 text-neon-green border-0" : b.status === "SCHEDULED" ? "bg-neon-blue/20 text-neon-blue border-0" : "bg-muted text-muted-foreground border-0"}>{b.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

// =====================================================================
// 7. SYSTEM — analytics, localization, audit logs
// =====================================================================

export function AdminSystem() {
  return (
    <>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><BarChart3 className="size-4 text-neon-orange" /> Traffic Sources</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={TRAFFIC_SOURCES} dataKey="value" nameKey="source" innerRadius={40} outerRadius={70} paddingAngle={2}>
                  {TRAFFIC_SOURCES.map((t) => <Cell key={t.source} fill={t.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => `${v}%`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-1 gap-0.5 text-[11px]">
              {TRAFFIC_SOURCES.map((t) => <div key={t.source} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: t.color }} /><span>{t.source}</span><span className="ml-auto text-muted-foreground">{t.value}%</span></div>)}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="size-4 text-neon-blue" /> Conversion Funnel</CardTitle></CardHeader>
          <CardContent className="space-y-2 pt-2">
            {CONVERSION_FUNNEL.map((s, i) => {
              const pctVal = s.count / CONVERSION_FUNNEL[0].count;
              return (
                <div key={s.stage}>
                  <div className="flex items-center justify-between text-xs mb-1"><span>{s.stage}</span><span className="font-bold">{s.count.toLocaleString()} <span className="text-muted-foreground">({(pctVal * 100).toFixed(1)}%)</span></span></div>
                  <Progress value={pctVal * 100} className="h-2 [&>div]:bg-gradient-to-r [&>div]:from-neon-orange [&>div]:to-neon-blue" />
                  {i < CONVERSION_FUNNEL.length - 1 && <p className="mt-0.5 text-[9px] text-muted-foreground">↓ {((CONVERSION_FUNNEL[i + 1].count / s.count) * 100).toFixed(0)}% continue</p>}
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Star className="size-4 text-neon-green" /> Top Anime Series</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {TOP_SERIES.map((s, i) => (
              <div key={s.name} className="flex items-center gap-2">
                <span className="text-xs font-bold text-muted-foreground">#{i + 1}</span>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{s.name}</p></div>
                <span className="text-xs font-bold text-neon-orange">{formatCurrency(s.revenue)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Globe className="size-4 text-neon-violet" /> Localization & Currency</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase text-muted-foreground">Currencies</p>
              <div className="space-y-1">
                {CURRENCIES.map((c) => (
                  <div key={c.code} className="flex items-center justify-between rounded border border-border/60 bg-surface-2 px-2 py-1 text-xs">
                    <span>{c.symbol} {c.code} — {c.name}</span>
                    <div className="flex items-center gap-2"><span className="text-muted-foreground">rate {c.rate}</span>{c.default && <Badge className="bg-neon-orange/20 text-neon-orange border-0 text-[9px]">default</Badge>}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase text-muted-foreground">Regional tax rates</p>
              <div className="space-y-1">
                {REGION_TAX_RATES.map((r) => (
                  <div key={r.region} className="flex items-center justify-between rounded border border-border/60 bg-surface-2 px-2 py-1 text-xs">
                    <span>{r.region}</span>
                    <div className="flex items-center gap-2"><span>VAT {(r.vat * 100).toFixed(1)}%</span><Switch defaultChecked={r.active} /></div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase text-muted-foreground">Languages</p>
              <div className="space-y-1">
                {LANGUAGES.map((l) => (
                  <div key={l.code} className="flex items-center justify-between rounded border border-border/60 bg-surface-2 px-2 py-1 text-xs">
                    <span className="flex items-center gap-1.5"><Languages className="size-3 text-muted-foreground" />{l.name}</span>
                    <div className="flex items-center gap-2"><Progress value={l.coverage * 100} className="h-1.5 w-16 [&>div]:bg-neon-green" /><span className="text-muted-foreground">{(l.coverage * 100).toFixed(0)}%</span></div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><ScrollText className="size-4 text-neon-orange" /> Audit Logs & Security</CardTitle>
            <CardDescription>Administrative actions, failed logins, rate-limit alerts</CardDescription></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>Actor</TableHead><TableHead>Action</TableHead><TableHead>Target</TableHead><TableHead>Time</TableHead><TableHead>Severity</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {AUDIT_LOGS.map((l) => (
                  <TableRow key={l.id} className="border-border/80">
                    <TableCell className="text-xs">{l.actor}</TableCell>
                    <TableCell className="text-xs">{l.action}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{l.target}</TableCell>
                    <TableCell className="text-[11px] text-muted-foreground">{l.time}<br /><span className="font-mono">{l.ip}</span></TableCell>
                    <TableCell><Badge className={l.severity === "CRITICAL" ? "bg-destructive/20 text-destructive border-0 text-[9px]" : l.severity === "WARN" ? "bg-neon-orange/20 text-neon-orange border-0 text-[9px]" : "bg-neon-green/20 text-neon-green border-0 text-[9px]"}>{l.severity}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
