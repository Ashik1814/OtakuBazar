"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Lock, User as UserIcon, Store, ShieldCheck, Zap, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/stores";
import { toast } from "sonner";

/**
 * AuthModal — login / register. Demo mode lets the user pick a role
 * to instantly preview the corresponding dashboard. In production this
 * posts credentials to /api/auth/* which issues a JWT.
 */
export function AuthModal() {
  const { authModalOpen, authMode, closeAuth, login, openAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Welcome back! (demo login)");
    login("CUSTOMER");
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-sm p-4"
          onClick={closeAuth}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card/95 backdrop-blur-xl glow-orange"
          >
            {/* Halo backdrop */}
            <div className="absolute inset-0 -z-10 opacity-40 halo-spin" />
            <div className="absolute inset-0 -z-10 grid-bg opacity-30" />

            {/* Header */}
            <div className="flex items-start justify-between p-6 pb-2">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-lg bg-gradient-to-br from-neon-orange via-neon-violet to-neon-blue">
                  <Zap className="size-5 text-white" strokeWidth={2.5} />
                </span>
                <div>
                  <p className="text-base font-black tracking-tight">
                    <span className="text-neon-gradient">OTAKU</span>BAZAAR
                  </p>
                  <p className="text-[10px] text-muted-foreground tracking-widest">
                    WELCOME, SENPAI
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={closeAuth} className="size-7">
                <X className="size-4" />
              </Button>
            </div>

            <div className="px-6 pb-6">
              <Tabs defaultValue={authMode} onValueChange={(v) => openAuth(v as "login" | "register")}>
                <TabsList className="grid w-full grid-cols-2 bg-surface-2">
                  <TabsTrigger value="login">Sign In</TabsTrigger>
                  <TabsTrigger value="register">Create Account</TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="mt-4">
                  <form onSubmit={submit} className="space-y-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-xs">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="email" type="email" required value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="otaku@example.com"
                          className="pl-9 bg-surface-2"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="password" className="text-xs">Password</Label>
                        <button type="button" className="text-[11px] text-neon-blue hover:underline">
                          Forgot?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="password" type="password" required value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="pl-9 bg-surface-2"
                        />
                      </div>
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 glow-orange"
                    >
                      Sign In
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register" className="mt-4">
                  <form onSubmit={submit} className="space-y-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="name" className="text-xs">Display Name</Label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="name" required value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your otaku name"
                          className="pl-9 bg-surface-2"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="email2" className="text-xs">Email</Label>
                      <Input
                        id="email2" type="email" required
                        placeholder="otaku@example.com"
                        className="bg-surface-2"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="password2" className="text-xs">Password</Label>
                      <Input
                        id="password2" type="password" required
                        placeholder="••••••••"
                        className="bg-surface-2"
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-neon-orange to-neon-blue text-white hover:opacity-90 glow-orange"
                    >
                      Create Account
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>

              {/* Quick demo role login */}
              <div className="mt-5 pt-4 border-t border-border/60">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Sparkles className="size-3 text-neon-orange" /> Demo: Quick role login
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border hover:border-neon-blue"
                    onClick={() => { login("CUSTOMER"); toast.success("Signed in as customer"); }}
                  >
                    <UserIcon className="size-3.5 mr-1" /> Buyer
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border hover:border-neon-green"
                    onClick={() => { login("SELLER"); toast.success("Signed in as seller"); }}
                  >
                    <Store className="size-3.5 mr-1" /> Seller
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border hover:border-neon-orange"
                    onClick={() => { login("ADMIN"); toast.success("Signed in as admin"); }}
                  >
                    <ShieldCheck className="size-3.5 mr-1" /> Admin
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
