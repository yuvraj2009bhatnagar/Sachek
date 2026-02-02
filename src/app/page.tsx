"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ViralFeed } from "@/components/ViralFeed";
<<<<<<< HEAD
import { Verifier } from "@/components/Verifier";
import { AIScanner } from "@/components/AIScanner";
=======
import { FloatingVerifier } from "@/components/FloatingVerifier";
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Shield, Share2, Upload, CheckCircle2, Info, Search as SearchIcon, Sparkles, FileText } from "lucide-react";
import { toast } from "sonner";
import { BottomNav } from "@/components/BottomNav";
import { HistoryDrawer, type VerificationHistoryItem } from "@/components/HistoryDrawer";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { ModeToggle } from "@/components/ThemeToggle";
import { UserNav } from "@/components/UserNav";
import { useAuth } from "@/context/AuthContext";
import { AuthModal } from "@/components/AuthModal";
import { GlitchText } from "@/components/GlitchText";
import { useEffect } from "react";

export default function Home() {
  const { user, logout, updateStats } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");

  const openLogin = () => {
    setAuthMode("login");
    setIsAuthModalOpen(true);
  };

  const openSignUp = () => {
    setAuthMode("signup");
    setIsAuthModalOpen(true);
  };
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submission, setSubmission] = useState({ content: "", type: "text" });
  const [activeTab, setActiveTab] = useState<"home" | "rectify" | "aiScan" | "history" | "profile">("home");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [verifierOpen, setVerifierOpen] = useState(false);
  const [aiScannerOpen, setAiScannerOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const rectifyRef = React.useRef<HTMLElement | null>(null);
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

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 40,
        y: (e.clientY / window.innerHeight - 0.5) * 40,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleSubmitFact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submission.content) return;
    
    setIsSubmitting(true);
    try {
      // Simulate submission to Supabase
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success("Fact submitted for moderation. Thank you for helping India fight misinformation!");
      setSubmission({ content: "", type: "text" });
    } catch (error) {
      toast.error("Failed to submit fact");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground pb-28 relative transition-colors duration-500">

      {/* Hero Background Overlays (Clean Gradient-only version) */}
      <div className="absolute top-0 left-0 w-full h-[85vh] overflow-hidden z-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-background/40 to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500/15 via-transparent to-transparent opacity-60" />
      </div>

      {/* Dynamic Background Elements with Parallax */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 dark:bg-blue-600/15 blur-[120px] rounded-full animate-mesh-pulse"
          style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }}
        />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 dark:bg-indigo-600/15 blur-[120px] rounded-full animate-mesh-pulse [animation-delay:-2s]"
          style={{ transform: `translate(${-mousePos.x}px, ${-mousePos.y}px)` }}
        />
      </div>

      <nav className="sticky top-0 z-40 w-full border-b border-border bg-background/40 backdrop-blur-3xl transition-all duration-300">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-2xl shadow-[0_0_20px_rgba(59,130,246,0.5)] text-white">
              <Shield className="h-6 w-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tighter leading-none">SACHEK</span>
              <span className="text-[8px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.2em]">Reality Node</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center gap-6 mr-6 border-r border-border pr-6">
              <Link href="/news" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 transition-colors">News</Link>
              <Link href="/chat" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 transition-colors">History</Link>
            </div>
            <ModeToggle />
            {user ? (
              <UserNav />
            ) : (
              <div className="flex items-center gap-3">
                <Button variant="ghost" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground rounded-xl px-6" onClick={openLogin}>Login</Button>
                <Button className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-widest rounded-2xl h-11 px-6 shadow-lg shadow-blue-500/20 active:scale-95 transition-all" onClick={openSignUp}>Initialize</Button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-12 relative z-10">
        <section className="mb-24 text-center max-w-4xl mx-auto pt-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600/10 border border-blue-500/20 mb-8 animate-in fade-in slide-in-from-top-4 duration-1000">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">Global Truth Stream Active</span>
          </div>
          <h1 className="text-5xl md:text-8xl font-bold tracking-tighter mb-8 leading-[1.0]">
            Before you <span className="text-transparent bg-clip-text bg-gradient-to-br from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 text-glow">believe</span> <br />
            Check Sachek.
          </h1>
<<<<<<< HEAD
          <p className="text-lg md:text-xl text-muted-foreground font-medium leading-relaxed mb-12 max-w-2xl mx-auto">
            Universal AI verification for digital myths and synthetic media. Instant clarity in the age of synthesis.
=======
          <p className="text-lg text-zinc-600 leading-relaxed mb-8">
            Verify WhatsApp forwards, Instagram posts, and X threads instantly. 
            Empowered by Jina AI & Gemini to keep India's digital space clean.
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <div className="glass-morphism px-6 py-3 rounded-2xl border-border/50 flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-foreground/80">Neural Proofing</span>
            </div>
            <div className="glass-morphism px-6 py-3 rounded-2xl border-border/50 flex items-center gap-3">
              <Share2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-foreground/80">Truth Export</span>
            </div>
          </div>
        </section>

<<<<<<< HEAD
        <section className="mb-24 max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold uppercase tracking-widest mb-2">Initialize Verification</h2>
            <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.3em]">Neural Engine v4.0.2</p>
          </div>
          <Verifier
            isInline={true}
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
              updateStats(item.verdict === "True");
            }}
          />
        </section>

        <section className="mb-24">
          <div className="flex items-center justify-between mb-10">
=======
        {/* Viral Feed Section */}
        <section className="mb-20">
          <div className="flex items-center justify-between mb-8">
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced
            <div>
              <h2 className="text-3xl font-bold tracking-tighter">VIRAL TODAY</h2>
              <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em]">Real-time global verification stream</p>
            </div>
            <Button
              variant="outline"
              className="rounded-xl glass-morphism border-border text-[10px] font-bold uppercase tracking-widest h-10 px-6 hover:bg-muted/50 transition-all"
              onClick={() => setRefreshKey(k => k + 1)}
            >
              Sync Node
            </Button>
          </div>
          <ViralFeed refreshTrigger={refreshKey} />
        </section>

        <section id="rectify" ref={rectifyRef as any} className="max-w-5xl mx-auto mb-24">
          <Card className="glass-morphism border-border shadow-2xl rounded-[3rem] overflow-hidden">
            <div className="grid md:grid-cols-5 min-h-[500px]">
              <div className="md:col-span-2 p-10 bg-gradient-to-br from-blue-600 to-indigo-800 text-white flex flex-col justify-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-20">
                  <Upload className="h-32 w-32" />
                </div>
                <div className="relative z-10">
                  <div className="bg-white/10 backdrop-blur-xl p-4 rounded-[2rem] border border-white/20 w-fit mb-8 shadow-inner">
                    <Upload className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-4xl font-bold mb-6 tracking-tighter leading-none">SUBMIT <br />TRUTH DATA.</h3>
                  <p className="text-blue-100/80 text-lg font-medium leading-tight mb-10">
                    Spotted an emerging myth? Upload findings to our neural moderator pool.
                  </p>
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="h-1 w-8 rounded-full bg-white/40" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em]">AI-Crowdsourced Feed</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="h-1 w-8 rounded-full bg-white/40" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Trust-Reward Systems</span>
                    </div>
                  </div>
                </div>
              </div>
<<<<<<< HEAD
              <div className="md:col-span-3 p-10 flex flex-col justify-center bg-card/50">
                <form onSubmit={handleSubmitFact} className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] px-1">Content Specification</label>
                    <Textarea
                      placeholder="Input transcript, source URL, or claim description for manual auditing..."
                      className="min-h-[200px] rounded-[2rem] glass-morphism border-border p-6 text-sm font-medium tracking-tight placeholder:text-muted-foreground/40 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 resize-none outline-none shadow-inner bg-background/50"
=======
              <div className="p-8">
                <form onSubmit={handleSubmitFact} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700">Content to Verify</label>
                    <Textarea 
                      placeholder="Paste text, link, or describe the image/meme..."
                      className="min-h-[150px] rounded-2xl border-zinc-200 focus:ring-indigo-500 resize-none"
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced
                      value={submission.content}
                      onChange={(e) => setSubmission({ ...submission, content: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-3">
                    {["text", "link", "image"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSubmission({ ...submission, type: t })}
                        className={`flex-1 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all border ${submission.type === t
                          ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/20 scale-105'
                          : 'glass-morphism border-border text-muted-foreground hover:text-foreground hover:bg-muted/50'
                          }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <Button 
                    type="submit" 
                    disabled={isSubmitting || !submission.content}
                    className="w-full bg-blue-600 hover:bg-blue-500 h-16 rounded-[2.5rem] font-bold uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/40 mt-6 active:scale-95 transition-all text-white group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                    {isSubmitting ? "Uploading Fragment..." : "Dispatch to Nodes"}
                  </Button>
                </form>
              </div>
            </div>
          </Card>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {[
<<<<<<< HEAD
            {
              title: "1. Verify Instantly",
              desc: "Paste any link, text, or image. Our AI cuts through the noise to analyze the core claim in seconds.",
              icon: <SearchIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            },
            {
              title: "2. See the Evidence",
              desc: "We don't just give a score; we show you the exact news articles and official sources that back up the truth.",
              icon: <FileText className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            },
            {
              title: "3. Stop the Viral",
              desc: "Protect your family and friends. Get clear explanations to debunk misinformation in your chat groups.",
              icon: <CheckCircle2 className="h-6 w-6 text-blue-600 dark:text-blue-500" />
=======
            { 
              title: "OCR + Jina Reader", 
              desc: "Deep-scrapes web and extracts text from images with pinpoint accuracy.",
              icon: <div className="p-3 bg-blue-50 rounded-2xl text-blue-600"><SearchIcon className="h-6 w-6" /></div>
            },
            { 
              title: "Linguistic Absurdity", 
              desc: "AI identifies emotional triggers and common misinformation patterns.",
              icon: <div className="p-3 bg-purple-50 rounded-2xl text-purple-600"><Info className="h-6 w-6" /></div>
            },
            { 
              title: "Strategist Engine", 
              desc: "Final truth scoring based on PIB sources and cross-verified news.",
              icon: <div className="p-3 bg-amber-50 rounded-2xl text-amber-600"><Shield className="h-6 w-6" /></div>
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced
            }
          ].map((item, i) => (
            <div key={i} className="p-10 glass-morphism rounded-[2.5rem] border-border hover:border-blue-500/20 transition-all group">
              <div className="p-4 rounded-2xl bg-muted border border-border w-fit mb-6 group-hover:scale-110 transition-transform">
                {item.icon}
              </div>
              <h4 className="text-xl font-bold mb-4 tracking-tighter uppercase">{item.title}</h4>
              <p className="text-muted-foreground text-sm font-medium leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-border bg-background/50 py-16 text-center">
        <div className="container mx-auto px-6">
          <div className="flex justify-center items-center gap-3 mb-8">
            <div className="bg-blue-600 p-1.5 rounded-xl text-white">
              <Shield className="h-5 w-5" />
            </div>
            <span className="text-2xl font-bold tracking-tighter">SACHEK</span>
          </div>
          <p className="text-muted-foreground text-sm font-medium mb-12">Universal Reality Check. Powered by Advanced Intelligence.</p>
          <div className="flex justify-center gap-8 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/40">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>

      <AuthModal
        open={isAuthModalOpen}
        onOpenChange={setIsAuthModalOpen}
        defaultMode={authMode}
      />

      <BottomNav
        activeTab={activeTab}
        onTabChange={(t) => {
          setActiveTab(t);
          if (t === "history") setHistoryOpen(true);
          if (t === "rectify") {
            requestAnimationFrame(() => {
              rectifyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            });
          }
        }}
        onShieldPress={() => setVerifierOpen(true)}
      />

      <Drawer open={verifierOpen} onOpenChange={setVerifierOpen}>
        <DrawerContent className="max-h-[85vh] bg-background border-border">
          <div className="p-6">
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
                updateStats(item.verdict === "True");
              }}
            />
          </div>
        </DrawerContent>
      </Drawer>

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
