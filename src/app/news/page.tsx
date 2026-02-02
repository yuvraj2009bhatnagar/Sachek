"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ViralFeed } from "@/components/ViralFeed";
import { BottomNav } from "@/components/BottomNav";
import { HistoryDrawer, type VerificationHistoryItem } from "@/components/HistoryDrawer";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Verifier } from "@/components/Verifier";
import { ModeToggle } from "@/components/ThemeToggle";
import { UserNav } from "@/components/UserNav";

export default function NewsPage() {
  const [view, setView] = useState<"india" | "world" | "mixed">("mixed");
  const [activeTab, setActiveTab] = useState<"home" | "rectify" | "history" | "profile">("home");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [verifierOpen, setVerifierOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [historyItems, setHistoryItems] = useState<VerificationHistoryItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem("sachek.history");
      return raw ? (JSON.parse(raw) as VerificationHistoryItem[]) : [];
    } catch {
      return [];
    }
  });

  const persistHistory = (items: VerificationHistoryItem[]) => {
    setHistoryItems(items);
    try {
      window.localStorage.setItem("sachek.history", JSON.stringify(items.slice(0, 50)));
    } catch {
      // ignore
    }
  };

  const indiaCountries = "in";
  // NewsData.io Free/Basic limit is 5 languages
  const indiaLanguages = "en,hi,bn,ta,te";

  const worldCountries = "us,gb,ca,au,de,fr,es,it,br,jp,kr,za,ae";
  const worldLanguages = "en,es,fr,de,pt";

  const mixedCountries = `${indiaCountries},${worldCountries}`;
  const mixedLanguages = "en,hi,es,fr,de";

  const cfg =
    view === "india"
      ? { countries: indiaCountries, languages: indiaLanguages, title: "India" }
      : view === "world"
        ? { countries: worldCountries, languages: worldLanguages, title: "World" }
        : { countries: mixedCountries, languages: mixedLanguages, title: "India + World" };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground pb-28 transition-colors duration-300">
      <nav className="sticky top-0 z-40 w-full border-b border-primary/5 bg-background/60 backdrop-blur-xl transition-all duration-300">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-2 rounded-xl">
              <Shield className="h-6 w-6" />
            </div>
            <span className="text-2xl font-black tracking-tight text-primary">SACHEK</span>
          </Link>
          <div className="flex items-center gap-2">
            <ModeToggle />
            <UserNav />
            <Button asChild variant="outline" className="rounded-xl border-border font-bold text-xs h-9 hover:bg-muted ml-2">
              <Link href="/">Back</Link>
            </Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight">News</h1>
            <p className="text-sm text-muted-foreground font-medium">
              Mixed India + global coverage. Some items may appear in their native language (based on provider availability).
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="rounded-xl border-border font-bold text-xs h-9 hover:bg-muted mr-2"
              onClick={() => setRefreshKey(k => k + 1)}
            >
              Refresh
            </Button>
            <Button
              variant={view === "mixed" ? "default" : "outline"}
              className={`rounded-xl font-bold text-xs h-9 ${view === "mixed" ? "bg-primary hover:bg-primary/90" : "border-border hover:bg-muted"}`}
              onClick={() => setView("mixed")}
            >
              Mixed
            </Button>
            <Button
              variant={view === "india" ? "default" : "outline"}
              className={`rounded-xl font-bold text-xs h-9 ${view === "india" ? "bg-primary hover:bg-primary/90" : "border-border hover:bg-muted"}`}
              onClick={() => setView("india")}
            >
              India
            </Button>
            <Button
              variant={view === "world" ? "default" : "outline"}
              className={`rounded-xl font-bold text-xs h-9 ${view === "world" ? "bg-primary hover:bg-primary/90" : "border-border hover:bg-muted"}`}
              onClick={() => setView("world")}
            >
              World
            </Button>
          </div>
        </div>

        <ViralFeed countries={cfg.countries} languages={cfg.languages} refreshTrigger={refreshKey} />
      </main>

      {/* Same bottom navigation as dashboard */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={(t) => {
          setActiveTab(t);
          if (t === "history") setHistoryOpen(true);
          if (t === "home") window.location.href = "/";
          if (t === "rectify") window.location.href = "/#rectify";
        }}
        onShieldPress={() => setVerifierOpen(true)}
      />

      {/* Verifier bottom sheet */}
      <Drawer open={verifierOpen} onOpenChange={setVerifierOpen}>
        <DrawerContent className="max-h-[85vh]">
          <div className="p-4">
            <Verifier
              onClose={() => setVerifierOpen(false)}
              onVerified={(result, meta) => {
                const item: VerificationHistoryItem = {
                  id: `${Date.now()}_${Math.random().toString(16).slice(2)}`,
                  createdAt: Date.now(),
                  inputType: meta.inputType,
                  verdict: result?.verdict ?? "Unknown",
                  confidenceScore: result?.confidence_score,
                  explanation: result?.explanation,
                  sources: Array.isArray(result?.sources) ? result.sources : [],
                  markedText: result?.marked_text,
                };
                persistHistory([item, ...historyItems]);
              }}
            />
          </div>
        </DrawerContent>
      </Drawer>

      {/* History drawer */}
      <HistoryDrawer
        open={historyOpen}
        onOpenChange={(o) => {
          setHistoryOpen(o);
          if (!o && activeTab === "history") setActiveTab("home");
        }}
        items={historyItems}
        onClear={() => persistHistory([])}
      />
    </div>
  );
}

