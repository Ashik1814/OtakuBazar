"use client";

import { useMemo, useState } from "react";
import {
  TrendingUp, DollarSign, ShoppingCart, Star, Package, Plus, Pencil, Trash2,
  Eye, Clock, Truck, CheckCircle2, XCircle, MessageCircle, Printer, Tag,
  Layers, Send, RotateCcw, BarChart3, Percent, Gauge, Repeat, type LucideIcon,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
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
import { useNav } from "@/lib/stores";
import {
  CATEGORIES, FRANCHISES, formatCurrency, formatNumber, type MockVendor, type MockProduct,
} from "@/lib/mock-data";
import {
  SELLER_PERF_14D, SELLER_METRICS, FULFILLMENT_STAGES, SELLER_ORDERS,
  PREORDER_BATCHES, PRODUCT_VARIANTS, PRODUCT_REVIEWS, RETURN_REQUESTS, CHAT_THREADS,
  type SellerOrder, type PreOrderBatch, type ReturnRequest, type ProductReview,
} from "@/lib/dashboard-data";
import { KpiCard, SectionIntro, downloadCSV } from "@/components/dashboard/dashboard-shell";
import { toast } from "sonner";

// =====================================================================
// 1. OVERVIEW — daily sales & performance
// =====================================================================

export function SellerOverview({ vendor, products }: { vendor: MockVendor; products: MockProduct[] }) {
  const revenue14 = SELLER_PERF_14D.reduce((s, d) => s + d.revenue, 0);
  const orders14 = SELLER_PERF_14D.reduce((s, d) => s + d.orders, 0);
  const kpis = [
    { label: "Revenue (30d)", value: formatCurrency(SELLER_METRICS.revenue30d), delta: "+12.4%", icon: DollarSign, color: "text-neon-orange" },
    { label: "Orders (30d)", value: formatNumber(SELLER_METRICS.orders30d), delta: "+8.1%", icon: ShoppingCart, color: "text-neon-blue" },
    { label: "Avg. Order", value: formatCurrency(Math.round(SELLER_METRICS.revenue30d / SELLER_METRICS.orders30d)), delta: "+3.2%", icon: TrendingUp, color: "text-neon-green" },
    { label: "Rating", value: `${vendor.rating}★`, delta: "+0.1", icon: Star, color: "text-neon-violet" },
  ];

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => <KpiCard key={k.label} icon={k.icon} label={k.label} value={k.value} delta={k.delta} color={k.color} />)}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="size-4 text-neon-orange" /> Revenue & Orders — 14 Days</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={SELLER_PERF_14D}>
                <defs>
                  <linearGradient id="sRev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f97a18" stopOpacity={0.5} /><stop offset="100%" stopColor="#f97a18" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="date" stroke="#888" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(d) => d.slice(5)} />
                <YAxis stroke="#888" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => formatCurrency(v)} />
                <Area type="monotone" dataKey="revenue" stroke="#f97a18" strokeWidth={2} fill="url(#sRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Gauge className="size-4 text-neon-green" /> Performance</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Metric icon={Percent} label="Cancellation rate" value={`${(SELLER_METRICS.cancellationRate * 100).toFixed(1)}%`} good={SELLER_METRICS.cancellationRate < 0.05} />
            <Metric icon={Truck} label="Fulfillment speed" value={`${SELLER_METRICS.fulfillmentSpeedHrs}h`} good={SELLER_METRICS.fulfillmentSpeedHrs < 24} />
            <Metric icon={Repeat} label="Repeat customers" value={`${(SELLER_METRICS.repeatCustomerRate * 100).toFixed(0)}%`} good />
            <Separator />
            <p className="text-[11px] text-muted-foreground">{products.length} active listings · {products.filter((p) => p.status === "PRE_ORDER").length} pre-orders open</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 bg-card">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Truck className="size-4 text-neon-blue" /> Fulfillment Pipeline</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {FULFILLMENT_STAGES.map((s) => (
            <div key={s.stage} className="rounded-lg border border-border bg-surface-2 p-3 text-center">
              <p className="text-2xl font-bold" style={{ color: s.color }}>{s.count}</p>
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{s.stage}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

// =====================================================================
// 2. PRODUCTS — listings, variants, pre-order, stock/SKU, pricing
// =====================================================================

export function SellerProducts({ products }: { products: MockProduct[] }) {
  const setView = useNav((s) => s.setView);
  const [list, setList] = useState<MockProduct[]>(products);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ title: "", category: "figures", franchise: "Demon Slayer", price: "", stock: "", status: "IN_STOCK", preorder: false });
  const preOrders = list.filter((p) => p.status === "PRE_ORDER");

  const addProduct = () => {
    if (!form.title || !form.price) { toast.error("Title and price are required"); return; }
    const p: MockProduct = {
      id: `p-${Date.now()}`, slug: form.title.toLowerCase().replace(/\s+/g, "-"), title: form.title,
      description: "Newly listed product.", vendorId: list[0]?.vendorId ?? "v-aki", vendorName: list[0]?.vendorName ?? "Akihabara Direct",
      category: form.category, categoryName: CATEGORIES.find((c) => c.slug === form.category)?.name ?? "Scale Figures",
      franchise: form.franchise, priceMinor: Number(form.price) * 100, currency: "BDT", stock: Number(form.stock) || 0,
      sku: `NEW-${Math.floor(Math.random() * 9000 + 1000)}`, status: form.preorder ? "PRE_ORDER" : (form.status as MockProduct["status"]),
      releaseDate: form.preorder ? "2027-03-01T00:00:00Z" : undefined, depositMinor: form.preorder ? 500000 : undefined,
      rating: 0, ratingCount: 0, tags: [], imageUrl: list[0]?.imageUrl ?? "",
      isFeatured: false, isLimited: false, soldCount: 0, viewCount: 0,
    };
    setList((l) => [p, ...l]);
    toast.success(`${form.title} listed`);
    setForm({ title: "", category: "figures", franchise: "Demon Slayer", price: "", stock: "", status: "IN_STOCK", preorder: false });
    setAddOpen(false);
  };

  const remove = (id: string) => { setList((l) => l.filter((p) => p.id !== id)); toast.success("Product deleted"); };

  return (
    <>
      <Card className="border-border/60 bg-card">
        <CardHeader>
          <SectionIntro title="Product Catalog" description={`${list.length} listings — manage titles, pricing, stock, variants and pre-orders`}>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild><Button size="sm" className="bg-gradient-to-r from-neon-orange to-neon-blue text-white"><Plus className="size-3.5 mr-1.5" /> Add Product</Button></DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader><DialogTitle>Create product listing</DialogTitle><DialogDescription>High-res gallery, category and anime-series tags are configured after creation.</DialogDescription></DialogHeader>
                <div className="space-y-3">
                  <div><Label className="text-xs text-muted-foreground">Title</Label><Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="mt-1 bg-surface-2" placeholder="e.g. Makima Scale Figure" /></div>
                  <div className="grid grid-cols-2 gap-2">
                    <div><Label className="text-xs text-muted-foreground">Category</Label><Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}><SelectTrigger className="mt-1 bg-surface-2"><SelectValue /></SelectTrigger><SelectContent>{CATEGORIES.map((c) => <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>)}</SelectContent></Select></div>
                    <div><Label className="text-xs text-muted-foreground">Anime series</Label><Select value={form.franchise} onValueChange={(v) => setForm((f) => ({ ...f, franchise: v }))}><SelectTrigger className="mt-1 bg-surface-2"><SelectValue /></SelectTrigger><SelectContent>{FRANCHISES.map((fr) => <SelectItem key={fr.id} value={fr.name}>{fr.name}</SelectItem>)}</SelectContent></Select></div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div><Label className="text-xs text-muted-foreground">Price (BDT)</Label><Input type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} className="mt-1 bg-surface-2" /></div>
                    <div><Label className="text-xs text-muted-foreground">Stock</Label><Input type="number" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} className="mt-1 bg-surface-2" /></div>
                    <div><Label className="text-xs text-muted-foreground">Status</Label><Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}><SelectTrigger className="mt-1 bg-surface-2"><SelectValue /></SelectTrigger><SelectContent>{["IN_STOCK", "BACKORDER", "DISCONTINUED"].map((s) => <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>)}</SelectContent></Select></div>
                  </div>
                  <label className="flex items-center justify-between rounded-md border border-border bg-surface-2 px-3 py-2">
                    <span className="text-sm">Pre-order (deposit rule)</span>
                    <Switch checked={form.preorder} onCheckedChange={(v) => setForm((f) => ({ ...f, preorder: v }))} />
                  </label>
                </div>
                <DialogFooter><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose><Button className="bg-gradient-to-r from-neon-orange to-neon-blue text-white" onClick={addProduct}>Publish listing</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </SectionIntro>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
              <TableHead>Product</TableHead><TableHead>Price</TableHead><TableHead>Stock</TableHead><TableHead>Status</TableHead><TableHead>Sold</TableHead><TableHead>Rating</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {list.map((p) => (
                <TableRow key={p.id} className="border-border/80">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <img src={p.imageUrl} alt="" className="size-10 rounded-md object-cover" />
                      <div className="min-w-0"><p className="text-sm font-medium line-clamp-1">{p.title}</p><p className="text-[10px] text-muted-foreground font-mono">{p.sku}</p></div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-semibold">{formatCurrency(p.salePriceMinor ?? p.priceMinor)}{p.salePriceMinor && <span className="block text-[10px] text-muted-foreground line-through">{formatCurrency(p.priceMinor)}</span>}</TableCell>
                  <TableCell><span className={`text-sm ${p.stock <= 5 ? "text-neon-orange font-bold" : ""}`}>{p.stock}</span></TableCell>
                  <TableCell><Badge className={p.status === "IN_STOCK" ? "bg-neon-green/20 text-neon-green border-0" : p.status === "PRE_ORDER" ? "bg-neon-blue/20 text-neon-blue border-0" : p.status === "BACKORDER" ? "bg-neon-violet/20 text-neon-violet border-0" : "bg-muted text-muted-foreground border-0"}>{p.status.replace("_", " ")}</Badge></TableCell>
                  <TableCell className="text-sm">{formatNumber(p.soldCount)}</TableCell>
                  <TableCell className="text-sm"><span className="flex items-center gap-0.5"><Star className="size-3 fill-neon-green text-neon-green" />{p.rating.toFixed(1)}</span></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => setView("product", p.id)}><Eye className="size-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => toast.info("Edit product (demo)")}><Pencil className="size-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => remove(p.id)}><Trash2 className="size-3.5" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Variants & attributes */}
        <Card className="border-border/60 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Layers className="size-4 text-neon-violet" /> Variants & Attributes</CardTitle>
            <CardDescription>Sizes, editions and per-variant SKU/stock</CardDescription></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>Variant</TableHead><TableHead>Option</TableHead><TableHead>SKU</TableHead><TableHead>Stock</TableHead><TableHead>Price</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {PRODUCT_VARIANTS.map((v, i) => (
                  <TableRow key={i} className="border-border/80">
                    <TableCell className="text-xs">{v.productTitle}</TableCell>
                    <TableCell className="text-sm">{v.options.map((o) => `${o.name}: ${o.value}`).join(", ")}</TableCell>
                    <TableCell className="text-[11px] font-mono text-muted-foreground">{v.sku}</TableCell>
                    <TableCell className={`text-sm ${v.stock === 0 ? "text-neon-orange font-bold" : ""}`}>{v.stock}</TableCell>
                    <TableCell className="text-sm font-semibold">{formatCurrency(v.priceMinor)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Pre-order management */}
        <Card className="border-neon-blue/40 bg-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="size-4 text-neon-blue" /> Pre-Order Management</CardTitle>
            <CardDescription>Release dates, deposit rules and countdown visibility</CardDescription></CardHeader>
          <CardContent className="space-y-2">
            {preOrders.length === 0 ? <p className="text-sm text-muted-foreground py-4 text-center">No active pre-orders</p> : preOrders.map((p) => (
              <div key={p.id} className="rounded-md border border-border p-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium truncate">{p.title}</p>
                  <Badge className="bg-neon-blue/20 text-neon-blue border-0 text-[9px]">PRE-ORDER</Badge>
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Release {p.releaseDate?.slice(0, 10)}</span>
                  <span>Deposit {formatCurrency(p.depositMinor ?? 0)} · {p.soldCount} held</span>
                </div>
                <div className="mt-2 flex gap-1">
                  <Button size="sm" variant="outline" className="h-7" onClick={() => toast.success("Countdown timer toggled")}>Countdown</Button>
                  <Button size="sm" variant="outline" className="h-7" onClick={() => toast.info("Edit deposit rule (demo)")}>Deposit rule</Button>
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
// 3. ORDERS — queue, packing, labels, pre-order fulfillment
// =====================================================================

export function SellerOrders() {
  const [orders, setOrders] = useState<SellerOrder[]>(SELLER_ORDERS);
  const [batches, setBatches] = useState<PreOrderBatch[]>(PREORDER_BATCHES);
  const [filter, setFilter] = useState("ALL");
  const [labelOrder, setLabelOrder] = useState<SellerOrder | null>(null);
  const [carrier, setCarrier] = useState("Pathao");
  const [tracking, setTracking] = useState("");

  const filtered = useMemo(() => filter === "ALL" ? orders : orders.filter((o) => o.status === filter), [orders, filter]);

  const advance = (code: string) => {
    const flow: SellerOrder["status"][] = ["PENDING", "PROCESSING", "READY_TO_SHIP", "SHIPPED", "DELIVERED"];
    setOrders((os) => os.map((o) => {
      if (o.code !== code) return o;
      const next = flow[Math.min(flow.indexOf(o.status) + 1, flow.length - 1)];
      return { ...o, status: next };
    }));
    toast.success(`Order ${code} advanced`);
  };

  const printSlip = (o: SellerOrder) => {
    downloadCSV(`packing-slip-${o.code}.csv`, [
      ["Packing Slip", o.code], ["Customer", o.customer], ["Date", o.date],
      ["", ""], ["Items", o.items], ["Total (BDT)", o.totalMinor / 100],
    ]);
    toast.success(`Packing slip for ${o.code} downloaded`);
  };

  const generateLabel = () => {
    if (!tracking) { toast.error("Enter a tracking number"); return; }
    setOrders((os) => os.map((o) => o.code === labelOrder?.code ? { ...o, status: "SHIPPED", carrier, tracking } : o));
    toast.success(`Label generated · ${carrier} ${tracking}`);
    setLabelOrder(null); setTracking("");
  };

  const arriveBatch = (id: string) => {
    setBatches((b) => b.map((x) => x.id === id ? { ...x, status: "ARRIVED" } : x));
    toast.success("Stock arrived — orders ready to ship");
  };
  const shipBatch = (id: string) => {
    setBatches((b) => b.map((x) => x.id === id ? { ...x, status: "SHIPPING" } : x));
    toast.success("Pre-order batch shipping to customers");
  };

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {FULFILLMENT_STAGES.map((s) => (
          <Card key={s.stage} className="border-border/60 bg-card"><CardContent className="p-3"><p className="text-[9px] uppercase text-muted-foreground">{s.stage}</p><p className="text-xl font-bold" style={{ color: s.color }}>{s.count}</p></CardContent></Card>
        ))}
      </div>

      <Card className="border-border/60 bg-card">
        <CardHeader>
          <SectionIntro title="Order Queue" description="Real-time incoming orders by fulfillment status">
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="h-8 w-40 bg-surface-2"><SelectValue /></SelectTrigger>
              <SelectContent>{["ALL", "PENDING", "PROCESSING", "READY_TO_SHIP", "SHIPPED", "DELIVERED", "CANCELLED"].map((s) => <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>)}</SelectContent>
            </Select>
          </SectionIntro>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
              <TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Items</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {filtered.map((o) => (
                <TableRow key={o.code} className="border-border/80">
                  <TableCell className="font-mono text-sm font-bold text-neon-orange">{o.code}{o.channel === "PREORDER" && <Badge className="ml-1 bg-neon-blue/20 text-neon-blue border-0 text-[8px]">PO</Badge>}</TableCell>
                  <TableCell className="text-sm">{o.customer}</TableCell>
                  <TableCell className="text-sm">{o.items}</TableCell>
                  <TableCell className="text-sm font-semibold">{formatCurrency(o.totalMinor)}</TableCell>
                  <TableCell>
                    <Badge className={o.status === "PENDING" ? "bg-neon-orange/20 text-neon-orange border-0" : o.status === "PROCESSING" ? "bg-neon-violet/20 text-neon-violet border-0" : o.status === "READY_TO_SHIP" ? "bg-neon-blue/20 text-neon-blue border-0" : o.status === "SHIPPED" ? "bg-neon-blue/20 text-neon-blue border-0" : o.status === "DELIVERED" ? "bg-neon-green/20 text-neon-green border-0" : "bg-destructive/20 text-destructive border-0"}>{o.status.replace("_", " ")}</Badge>
                    {o.tracking && <span className="block text-[9px] text-muted-foreground font-mono">{o.carrier} · {o.tracking}</span>}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{o.date}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => printSlip(o)} title="Print packing slip"><Printer className="size-3.5" /></Button>
                      {o.status !== "DELIVERED" && o.status !== "CANCELLED" && (
                        <Dialog open={labelOrder?.code === o.code} onOpenChange={(op) => !op && setLabelOrder(null)}>
                          <DialogTrigger asChild><Button variant="ghost" size="icon" className="size-7" onClick={() => { setLabelOrder(o); setTracking(""); }} title="Generate shipping label"><Tag className="size-3.5" /></Button></DialogTrigger>
                          <DialogContent>
                            <DialogHeader><DialogTitle>Generate shipping label — {o.code}</DialogTitle><DialogDescription>Assign a courier and tracking number.</DialogDescription></DialogHeader>
                            <div className="space-y-3">
                              <div><Label className="text-xs text-muted-foreground">Courier</Label><Select value={carrier} onValueChange={setCarrier}><SelectTrigger className="mt-1 bg-surface-2"><SelectValue /></SelectTrigger><SelectContent>{["Pathao", "BD Express", "DHL", "FedEx", "RedX"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                              <div><Label className="text-xs text-muted-foreground">Tracking number</Label><Input value={tracking} onChange={(e) => setTracking(e.target.value)} className="mt-1 bg-surface-2" placeholder="e.g. PATHAO-OX-21848" /></div>
                            </div>
                            <DialogFooter><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose><Button className="bg-gradient-to-r from-neon-orange to-neon-blue text-white" onClick={generateLabel}>Generate & ship</Button></DialogFooter>
                          </DialogContent>
                        </Dialog>
                      )}
                      {o.status !== "DELIVERED" && o.status !== "CANCELLED" && <Button size="sm" variant="outline" className="h-7" onClick={() => advance(o.code)}>{o.status === "PENDING" ? "Process" : o.status === "PROCESSING" ? "Ready" : o.status === "READY_TO_SHIP" ? "Ship" : "Confirm"}</Button>}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-neon-blue/40 bg-card">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Truck className="size-4 text-neon-blue" /> Pre-Order Fulfillment Tracking</CardTitle>
          <CardDescription>Track batch arrivals from manufacturers and transition to shipping</CardDescription></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
              <TableHead>Product</TableHead><TableHead>Manufacturer</TableHead><TableHead>Expected</TableHead><TableHead>Deposits</TableHead><TableHead>Units</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {batches.map((b) => (
                <TableRow key={b.id} className="border-border/80">
                  <TableCell className="text-sm">{b.productTitle}</TableCell>
                  <TableCell className="text-sm">{b.manufacturer}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{b.expectedArrival}</TableCell>
                  <TableCell className="text-sm">{b.depositCount}</TableCell>
                  <TableCell className="text-sm">{b.units}</TableCell>
                  <TableCell><Badge className={b.status === "AWAITING_STOCK" ? "bg-neon-orange/20 text-neon-orange border-0" : b.status === "IN_TRANSIT" ? "bg-neon-blue/20 text-neon-blue border-0" : b.status === "ARRIVED" ? "bg-neon-green/20 text-neon-green border-0" : "bg-neon-violet/20 text-neon-violet border-0"}>{b.status.replace("_", " ")}</Badge></TableCell>
                  <TableCell className="text-right">
                    {b.status === "AWAITING_STOCK" && <Button size="sm" variant="outline" className="h-7" onClick={() => arriveBatch(b.id)}>Mark arrived</Button>}
                    {b.status === "ARRIVED" && <Button size="sm" className="bg-neon-blue text-white h-7" onClick={() => shipBatch(b.id)}>Ship to customers</Button>}
                    {(b.status === "SHIPPING" || b.status === "IN_TRANSIT") && <span className="text-[11px] text-muted-foreground">in progress</span>}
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
// 4. SUPPORT — live chat + returns/exchanges
// =====================================================================

export function SellerSupport() {
  const [threads, setThreads] = useState(CHAT_THREADS);
  const [activeId, setActiveId] = useState(CHAT_THREADS[0].id);
  const [reply, setReply] = useState("");
  const [returns, setReturns] = useState<ReturnRequest[]>(RETURN_REQUESTS);
  const active = threads.find((t) => t.id === activeId) ?? threads[0];

  const send = () => {
    if (!reply.trim()) return;
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setThreads((ts) => ts.map((t) => t.id === activeId ? { ...t, messages: [...t.messages, { from: "seller", text: reply, time }], status: "ANSWERED", unread: 0, updatedAt: `${new Date().toISOString().slice(0, 10)} ${time}` } : t));
    setReply("");
    toast.success("Reply sent");
  };

  const decideReturn = (id: string, status: ReturnRequest["status"], label: string) => {
    setReturns((r) => r.map((x) => x.id === id ? { ...x, status } : x));
    toast.success(label);
  };

  return (
    <>
      <Card className="border-border/60 bg-card overflow-hidden">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><MessageCircle className="size-4 text-neon-orange" /> Customer Inquiry Inbox</CardTitle>
          <CardDescription>Live chat with buyers about sizing, authenticity and shipping</CardDescription></CardHeader>
        <CardContent className="grid md:grid-cols-[260px_1fr] gap-0 p-0">
          {/* Thread list */}
          <div className="border-r border-border/60 max-h-[420px] overflow-y-auto">
            {threads.map((t) => (
              <button key={t.id} onClick={() => setActiveId(t.id)} className={`flex w-full items-start gap-2 border-b border-border/60 p-2.5 text-left transition-colors ${t.id === activeId ? "bg-muted/60" : "hover:bg-muted/30"}`}>
                <Avatar className="size-8"><AvatarFallback className="bg-gradient-to-br from-neon-orange to-neon-blue text-white text-xs">{t.customer.slice(0, 1)}</AvatarFallback></Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between"><p className="text-sm font-medium truncate">{t.customer}</p>{t.unread > 0 && <span className="grid size-4 place-items-center rounded-full bg-neon-orange text-[9px] font-bold text-white">{t.unread}</span>}</div>
                  <p className="text-[10px] text-muted-foreground truncate">{t.product}</p>
                  <p className="text-[10px] text-muted-foreground">{t.updatedAt}</p>
                </div>
              </button>
            ))}
          </div>
          {/* Messages */}
          <div className="flex flex-col max-h-[420px]">
            <div className="flex-1 space-y-2 overflow-y-auto p-3">
              <p className="text-center text-[10px] text-muted-foreground">Re: {active.product}</p>
              {active.messages.map((m, i) => (
                <div key={i} className={`flex ${m.from === "seller" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-lg px-2.5 py-1.5 text-sm ${m.from === "seller" ? "bg-gradient-to-r from-neon-orange to-neon-violet text-white" : "bg-surface-2"}`}>
                    <p>{m.text}</p>
                    <p className={`mt-0.5 text-[9px] ${m.from === "seller" ? "text-white/70" : "text-muted-foreground"}`}>{m.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 border-t border-border/60 p-2">
              <Input value={reply} onChange={(e) => setReply(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Type a reply…" className="bg-surface-2" />
              <Button size="icon" className="bg-gradient-to-r from-neon-orange to-neon-violet text-white" onClick={send}><Send className="size-4" /></Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><RotateCcw className="size-4 text-neon-violet" /> Return & Exchange Handling</CardTitle>
          <CardDescription>Approve or deny claims based on store policy; coordinate replacements</CardDescription></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-border/60 hover:bg-transparent">
              <TableHead>Order</TableHead><TableHead>Buyer</TableHead><TableHead>Product</TableHead><TableHead>Type</TableHead><TableHead>Reason</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {returns.map((r) => (
                <TableRow key={r.id} className="border-border/80">
                  <TableCell className="font-mono text-xs">{r.orderCode}</TableCell>
                  <TableCell className="text-sm">{r.buyer}</TableCell>
                  <TableCell className="text-sm">{r.product}</TableCell>
                  <TableCell><Badge variant="outline" className="text-[10px]">{r.type}</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.reason}</TableCell>
                  <TableCell><Badge className={r.status === "REQUESTED" ? "bg-neon-orange/20 text-neon-orange border-0" : r.status === "APPROVED" ? "bg-neon-blue/20 text-neon-blue border-0" : r.status === "DENIED" ? "bg-destructive/20 text-destructive border-0" : "bg-neon-green/20 text-neon-green border-0"}>{r.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    {r.status === "REQUESTED" && (
                      <div className="flex justify-end gap-1">
                        <Button size="sm" className="bg-neon-green text-black h-7" onClick={() => decideReturn(r.id, "APPROVED", "Return approved — replacement coordinating")}>Approve</Button>
                        <Button size="sm" variant="ghost" className="h-7 text-destructive" onClick={() => decideReturn(r.id, "DENIED", "Return denied per store policy")}>Deny</Button>
                      </div>
                    )}
                    {r.status === "APPROVED" && <Button size="sm" variant="outline" className="h-7" onClick={() => decideReturn(r.id, "COMPLETED", "Replacement shipped")}>Mark done</Button>}
                    {(r.status === "DENIED" || r.status === "COMPLETED") && <span className="text-[11px] text-muted-foreground">closed</span>}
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
// 5. PERFORMANCE — metrics + reviews/ratings
// =====================================================================

export function SellerPerformance({ vendor }: { vendor: MockVendor }) {
  const [reviews, setReviews] = useState<ProductReview[]>(PRODUCT_REVIEWS);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const sendReply = (id: string) => {
    if (!replyText.trim()) return;
    setReviews((rs) => rs.map((r) => r.id === id ? { ...r, vendorReply: replyText } : r));
    toast.success("Reply posted");
    setReplyTo(null); setReplyText("");
  };

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard icon={DollarSign} label="Revenue (30d)" value={formatCurrency(SELLER_METRICS.revenue30d)} delta="+12.4%" color="text-neon-orange" />
        <KpiCard icon={Package} label="Units sold (30d)" value={formatNumber(SELLER_METRICS.units30d)} delta="+9.2%" color="text-neon-blue" />
        <KpiCard icon={Percent} label="Cancellation rate" value={`${(SELLER_METRICS.cancellationRate * 100).toFixed(1)}%`} color="text-destructive" sub="Target < 5%" />
        <KpiCard icon={Gauge} label="Fulfillment speed" value={`${SELLER_METRICS.fulfillmentSpeedHrs}h`} color="text-neon-green" sub="Avg pack-to-ship" />
      </div>

      <Card className="border-border/60 bg-card">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><BarChart3 className="size-4 text-neon-orange" /> Daily Performance — 14 Days</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={SELLER_PERF_14D}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="date" stroke="#888" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(d) => d.slice(8)} />
              <YAxis stroke="#888" fontSize={9} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="orders" name="Orders" fill="#f97a18" radius={[4, 4, 0, 0]} />
              <Bar dataKey="cancellations" name="Cancellations" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Star className="size-4 text-neon-green" /> Reviews & Ratings</CardTitle>
          <CardDescription>Respond publicly to buyer feedback · Store rating {vendor.rating}★</CardDescription></CardHeader>
        <CardContent className="space-y-2">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-lg border border-border p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar className="size-7"><AvatarFallback className="bg-surface-2 text-[10px]">{r.buyer.slice(0, 1)}</AvatarFallback></Avatar>
                  <div><p className="text-sm font-medium">{r.buyer} <span className="text-[10px] text-muted-foreground">on {r.productTitle}</span></p></div>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`size-3 ${n <= r.rating ? "fill-neon-orange text-neon-orange" : "text-muted-foreground/30"}`} />)}
                  {r.status === "FLAGGED" && <Badge className="bg-destructive/20 text-destructive border-0 text-[9px] ml-1">FLAGGED</Badge>}
                </div>
              </div>
              <p className="mt-1.5 text-sm">{r.comment}</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">{r.date}</p>
              {r.vendorReply ? (
                <div className="mt-2 rounded-md bg-surface-2 p-2 text-xs"><span className="font-semibold text-neon-orange">Vendor reply: </span>{r.vendorReply}</div>
              ) : (
                <div className="mt-2">
                  {replyTo === r.id ? (
                    <div className="flex gap-2">
                      <Input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write a public reply…" className="bg-surface-2 text-sm" />
                      <Button size="sm" className="bg-gradient-to-r from-neon-orange to-neon-violet text-white" onClick={() => sendReply(r.id)}>Post</Button>
                      <Button size="sm" variant="ghost" onClick={() => setReplyTo(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" className="h-7" onClick={() => { setReplyTo(r.id); setReplyText(""); }}><MessageCircle className="size-3 mr-1.5" /> Reply</Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

// --- inline helpers ---

function Metric({ icon: Icon, label, value, good }: { icon: LucideIcon; label: string; value: string; good?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={`grid size-8 place-items-center rounded-lg bg-surface-2 ${good ? "text-neon-green" : "text-neon-orange"}`}><Icon className="size-4" /></span>
      <div className="flex-1"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p><p className="text-sm font-bold">{value}</p></div>
    </div>
  );
}
