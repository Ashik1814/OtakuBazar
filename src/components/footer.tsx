"use client";

import { Github, Twitter, Instagram, Youtube, Mail } from "lucide-react";
import { useNav, useFilters } from "@/lib/stores";
import { toast } from "sonner";

type FooterLink = { label: string; action: () => void };

export function Footer() {
  const setView = useNav((s) => s.setView);
  const filters = useFilters();

  const cols: { title: string; links: FooterLink[] }[] = [
    {
      title: "Shop",
      links: [
        { label: "Scale Figures", action: () => { filters.set({ categories: ["figures"] }); setView("catalog"); } },
        { label: "Nendoroids", action: () => { filters.set({ categories: ["nendoroids"] }); setView("catalog"); } },
        { label: "Cosplay", action: () => { filters.set({ categories: ["cosplay"] }); setView("catalog"); } },
        { label: "Manga", action: () => { filters.set({ categories: ["manga"] }); setView("catalog"); } },
        { label: "Pre-Orders", action: () => { filters.set({ statuses: ["PRE_ORDER"] }); setView("catalog"); } },
      ],
    },
    {
      title: "Sell",
      links: [
        { label: "Become a Vendor", action: () => setView("vendors") },
        { label: "Seller Dashboard", action: () => setView("seller-dashboard") },
        { label: "Commission Rates", action: () => toast.info("Commission rates are coming soon.") },
        { label: "Vendor Guide", action: () => toast.info("The vendor guide is coming soon.") },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Order Tracking", action: () => setView("user-dashboard", "orders") },
        { label: "Shipping & Returns", action: () => toast.info("Shipping & returns info is coming soon.") },
        { label: "Pre-Order FAQ", action: () => toast.info("The pre-order FAQ is coming soon.") },
        { label: "Contact Us", action: () => toast.info("A contact form is coming soon.") },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About OtakuBazaar", action: () => toast.info("The about page is coming soon.") },
        { label: "Careers", action: () => toast.info("Careers are coming soon.") },
        { label: "Privacy Policy", action: () => toast.info("The privacy policy is coming soon.") },
        { label: "Terms of Service", action: () => toast.info("Terms of service are coming soon.") },
      ],
    },
  ];

  return (
    <footer className="mt-auto border-t border-border/60 bg-surface/80 backdrop-blur-md">
      {/* Newsletter CTA */}
      <div className="border-b border-border/80">
        <div className="container mx-auto max-w-7xl px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <p className="text-lg font-bold text-neon-gradient">
                Get drop notifications
              </p>
              <p className="text-sm text-muted-foreground">
                Be first to know when limited-edition figures go live.
              </p>
            </div>
            <form
              className="flex w-full max-w-md gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const input = e.currentTarget.querySelector("input[type=email]") as HTMLInputElement | null;
                const email = input?.value.trim() ?? "";
                if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                  toast.error("Enter a valid email to subscribe.");
                  return;
                }
                toast.success("Subscribed! Watch your inbox for drop alerts.");
                if (input) input.value = "";
              }}
            >
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 rounded-md bg-surface-2 border border-border px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-neon-orange"
              />
              <button
                type="submit"
                className="rounded-md bg-gradient-to-r from-neon-orange to-neon-blue px-4 py-2 text-sm font-semibold text-white hover:opacity-90 glow-orange"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="container mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2.5">
              <img src="/logo.svg" alt="OtakuBazaar logo" className="size-9 rounded-lg object-cover ring-1 ring-border/60" />
              <div>
                <p className="text-base font-black tracking-tight">
                  <span className="text-neon-gradient">OTAKU</span>BAZAAR
                </p>
                <p className="text-[10px] text-muted-foreground tracking-widest">
                  ANIME MARKETPLACE
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground max-w-xs">
              The largest multi-vendor marketplace for anime merchandise in South Asia.
              Curated figures, cosplay, manga, and otaku culture — direct from Akihabara to your doorstep.
            </p>
            <div className="mt-4 flex gap-2">
              {[Twitter, Instagram, Youtube, Github, Mail].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  onClick={(e) => { e.preventDefault(); toast.info("Social profiles are coming soon."); }}
                  className="grid size-8 place-items-center rounded-md border border-border bg-surface-2 text-muted-foreground hover:text-neon-orange hover:border-neon-orange transition-colors"
                  aria-label="Social profile"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {cols.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold mb-3">{col.title}</p>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={link.action}
                      className="text-sm text-muted-foreground hover:text-neon-blue transition-colors"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/80 pt-6 text-xs text-muted-foreground">
          <p>© 2026 OtakuBazaar. All rights reserved. Made with neon in Dhaka.</p>
          <div className="flex items-center gap-4">
            <span>We accept:</span>
            <div className="flex gap-1.5">
              {["VISA", "Master", "Amex", "bKash", "Nagad", "SSL"].map((p) => (
                <span
                  key={p}
                  className="rounded border border-border bg-surface-2 px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
