import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { SmoothScroll } from "@/components/smooth-scroll";
import { CustomCursor } from "@/components/custom-cursor";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OtakuBazaar — Anime Merch Marketplace",
  description:
    "Multi-vendor marketplace for anime figures, cosplay, manga, plushies, LED lamps, gaming gear, and imported otaku snacks. Clean light theme with warm orange brand.",
  keywords: [
    "anime marketplace",
    "anime figures",
    "nendoroid",
    "cosplay",
    "manga",
    "otaku shop",
    "weeb store",
    "daraz for anime",
  ],
  authors: [{ name: "OtakuBazaar" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <SmoothScroll>
            {children}
            <Toaster />
            <SonnerToaster
              position="bottom-right"
              theme="light"
              toastOptions={{
                style: {
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  color: "var(--foreground)",
                },
              }}
            />
            <CustomCursor />
          </SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
