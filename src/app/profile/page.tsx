"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import {
    Shield,
    ArrowLeft,
    CheckCircle2,
    Zap,
    Target,
    Share2,
    LogOut,
    ExternalLink,
    Calendar,
    Award,
    TrendingUp,
    ShieldEllipsis,
    ChevronRight,
    Trophy,
    History
} from "lucide-react";
import { ModeToggle } from "@/components/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { BottomNav } from "@/components/BottomNav";
import { Verifier } from "@/components/Verifier";
import { HistoryDrawer, type VerificationHistoryItem } from "@/components/HistoryDrawer";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
    const { user, logout, updateStats, loading } = useAuth();
    const router = useRouter();
    const [history, setHistory] = React.useState<VerificationHistoryItem[]>([]);
    const [isLoaded, setIsLoaded] = React.useState(false);
    const [activeTab, setActiveTab] = React.useState<"home" | "rectify" | "history" | "profile">("profile");
    const [historyOpen, setHistoryOpen] = React.useState(false);
    const [verifierOpen, setVerifierOpen] = React.useState(false);

    const persistHistory = (items: VerificationHistoryItem[]) => {
        setHistory(items);
        try {
            window.localStorage.setItem("sachek.history", JSON.stringify(items.slice(0, 50)));
        } catch {
            // ignore
        }
    };

    React.useEffect(() => {
        setIsLoaded(true);
        const raw = window.localStorage.getItem("sachek.history");
        if (raw) {
            try {
                setHistory(JSON.parse(raw));
            } catch (e) {
                console.error("Failed to load history", e);
            }
        }
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background text-foreground">
                <div className="relative">
                    <div className="h-24 w-24 rounded-full border-t-2 border-b-2 border-primary animate-spin"></div>
                    <Shield className="h-10 w-10 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <p className="mt-8 text-muted-foreground font-bold tracking-widest uppercase animate-pulse">Synchronizing Intelligence...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background text-foreground">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-primary/10 p-6 rounded-[2.5rem] mb-8 border border-primary/20 backdrop-blur-3xl"
                >
                    <Shield className="h-16 w-16 text-primary" />
                </motion.div>
                <h1 className="text-4xl font-bold mb-4 tracking-tight">Intelligence Blocked</h1>
                <p className="text-muted-foreground mb-10 font-medium text-center max-w-xs">Authentication required to access the Truth Dashboard.</p>
                <Button asChild className="bg-primary hover:bg-primary/90 rounded-2xl h-14 px-10 font-bold shadow-2xl shadow-primary/30 text-lg transition-transform hover:scale-105 active:scale-95 text-white">
                    <Link href="/">Sign In to Continue</Link>
                </Button>
            </div>
        );
    }

    const trustScore = 85 + (user.checks * 2) > 99 ? 99 : 85 + (user.checks * 2);

    const stats = [
        { label: "Truth Score", value: `${trustScore}%`, icon: <History className="h-5 w-5 text-indigo-500" />, sub: "Intelligence Rank", trend: "+2.4%" },
        { label: "Verifications", value: user.checks, icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" />, sub: "Total Analysis", trend: "Steady" },
        { label: "Accuracy", value: `${user.accuracy || 92}%`, icon: <Target className="h-5 w-5 text-rose-500" />, sub: "Precision Rate", trend: "+1.2%" },
    ];

    return (
        <div className="min-h-screen bg-background text-foreground pb-32 selection:bg-primary/30">
            {/* Ambient Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
                <div className="absolute top-1/2 -right-24 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[150px]" />
            </div>

            {/* Header */}
            <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/40 backdrop-blur-2xl transition-all">
                <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button asChild variant="ghost" size="icon" className="rounded-2xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                            <Link href="/">
                                <ArrowLeft className="h-6 w-6" />
                            </Link>
                        </Button>
                        <div className="flex flex-col">
                            <span className="text-xl font-bold tracking-tighter text-foreground">SACHEK</span>
                            <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">Dashboard</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <ModeToggle />
                        <Button variant="outline" size="icon" className="rounded-2xl border-border bg-card/50 hover:bg-muted hidden sm:flex">
                            <Share2 className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </nav>

            <main className="container mx-auto px-4 py-12 max-w-5xl relative z-10">
                {/* Profile Hero section */}
                <section className="mb-12">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative p-10 rounded-[3rem] bg-card/40 border border-border backdrop-blur-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] overflow-hidden"
                    >
                        <div className="absolute top-5 right-5 opacity-20 group">
                            <ShieldEllipsis className="h-40 w-40 text-primary rotate-12 transition-transform group-hover:rotate-0 duration-700" />
                        </div>

                        <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                            <div className="relative group">
                                <div className="absolute -inset-1 bg-gradient-to-tr from-primary to-indigo-500 rounded-full blur opacity-40 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                                <Avatar className="h-32 w-32 border-4 border-background shadow-2xl relative">
                                    <AvatarImage src={user.avatar} className="object-cover" />
                                    <AvatarFallback className="text-3xl font-bold bg-muted text-foreground">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div className="absolute bottom-1 right-1 bg-emerald-500 h-6 w-6 rounded-full border-4 border-background animate-pulse" />
                            </div>

                            <div className="flex-1 text-center md:text-left space-y-4">
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                                        <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">{user.name}</h1>
                                        <Badge className="bg-primary/10 text-primary hover:bg-primary/20 px-4 py-1.5 rounded-full font-bold border border-primary/20 text-xs backdrop-blur-md uppercase tracking-wider">
                                            Elite Fact-Checker
                                        </Badge>
                                    </div>
                                    <p className="text-muted-foreground font-bold text-lg">{user.email}</p>
                                </div>

                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-5">
                                    <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground bg-card/50 border border-border px-4 py-2 rounded-2xl">
                                        <Calendar className="h-4 w-4 text-primary" />
                                        MEMBER SINCE 2026
                                    </div>
                                    <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-500 bg-amber-500/10 border border-amber-500/10 px-4 py-2 rounded-2xl">
                                        <Trophy className="h-4 w-4" />
                                        LVL {Math.floor(user.checks / 5) + 1} EXPERT
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-xs font-bold text-rose-600 dark:text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-2xl transition-all"
                                        onClick={() => logout()}
                                    >
                                        <LogOut className="h-4 w-4 mr-2" /> DISCONNECT
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </section>

                {/* Score & Experience section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-2 p-8 rounded-[2.5rem] bg-card border border-border shadow-xl"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-xl font-bold tracking-tight text-foreground">Trust Intelligence</h3>
                                <p className="text-muted-foreground text-sm font-bold">Your verification impact on the ecosystem</p>
                            </div>
                            <Award className="h-10 w-10 text-primary opacity-50" />
                        </div>

                        <div className="space-y-8">
                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <span className="text-muted-foreground text-xs font-bold uppercase tracking-widest">Global Trust Index</span>
                                    <span className="text-3xl font-bold text-foreground">{trustScore}%</span>
                                </div>
                                <div className="h-3 w-full bg-muted rounded-full overflow-hidden border border-border">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${trustScore}%` }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                        className="h-full bg-gradient-to-r from-primary via-indigo-500 to-primary rounded-full"
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
                                    <span>Novice</span>
                                    <span>Advanced</span>
                                    <span>Trust Oracle</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-3xl bg-muted border border-border">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Impact Factor</p>
                                    <p className="text-lg font-bold text-foreground">Top 2%</p>
                                </div>
                                <div className="p-4 rounded-3xl bg-muted border border-border">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Reach Score</p>
                                    <p className="text-lg font-bold text-foreground">12.4k+</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="p-8 rounded-[2.5rem] bg-primary border border-primary/20 shadow-xl shadow-primary/10 flex flex-col justify-between text-white"
                    >
                        <div>
                            <TrendingUp className="h-12 w-12 mb-6" />
                            <h3 className="text-2xl font-bold tracking-tight leading-tight mb-4">Verify more, <br /> earn rewards.</h3>
                            <p className="text-white/80 text-sm font-bold leading-relaxed">Each accurate verification strengthens the community truth network.</p>
                        </div>
                        <Button className="w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 rounded-2xl h-14 font-bold mt-8 text-md shadow-lg transition-transform hover:scale-[1.02]">
                            Submit Feedback
                        </Button>
                    </motion.div>
                </div>

                {/* Main Stats Grid */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                    {stats.map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 + (i * 0.1) }}
                        >
                            <Card className="rounded-[2.5rem] border-border bg-card shadow-lg hover:shadow-2xl hover:border-primary/40 transition-all group overflow-hidden h-full">
                                <CardHeader className="pb-4">
                                    <div className="flex items-center justify-between">
                                        <div className="p-3 bg-muted rounded-[1.25rem] group-hover:bg-primary/20 transition-colors">
                                            {stat.icon}
                                        </div>
                                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 border-none font-bold text-[10px]">
                                            {stat.trend}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] mb-2 leading-none">
                                        {stat.label}
                                    </CardTitle>
                                    <div className="text-4xl font-bold tracking-tighter text-foreground mb-2">{stat.value}</div>
                                    <CardDescription className="font-bold text-xs text-muted-foreground">{stat.sub}</CardDescription>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </section>

                {/* Activity Feed */}
                <section className="space-y-8">
                    <div className="flex items-center justify-between px-4">
                        <div className="flex items-center gap-3">
                            <h2 className="text-3xl font-bold tracking-tight text-foreground">Truth Log</h2>
                            <Badge className="bg-muted text-muted-foreground border border-border font-bold px-3">
                                {history.length} ITEMS
                            </Badge>
                        </div>
                        <Button variant="ghost" className="text-sm font-bold text-primary hover:text-primary/80 transition-colors tracking-widest uppercase">
                            View All <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                    </div>

                    <div className="space-y-4">
                        <AnimatePresence>
                            {history.length === 0 ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-center p-20 text-muted-foreground bg-muted/20 rounded-[2.5rem] border border-dashed border-border"
                                >
                                    <div className="flex flex-col items-center">
                                        <ShieldEllipsis className="h-16 w-16 mb-4 opacity-20" />
                                        <p className="text-xl font-bold text-muted-foreground">Neutral Environment</p>
                                        <p className="font-bold text-sm max-w-sm mx-auto mt-2">Start verifying facts and links to populate your secure intelligence log.</p>
                                    </div>
                                </motion.div>
                            ) : (
                                history.slice(0, 5).map((item, i) => (
                                    <motion.div
                                        key={item.id || i}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.6 + (i * 0.1) }}
                                        className="group p-6 rounded-[2rem] bg-card/60 border border-border hover:border-primary/40 hover:bg-card transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
                                    >
                                        <div className="flex items-start gap-5">
                                            <div className={`p-4 rounded-2xl ${item.verdict === 'True'
                                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-500'
                                                : 'bg-rose-500/10 text-rose-600 dark:text-rose-500'
                                                } group-hover:scale-110 transition-transform`}>
                                                <Zap className="h-6 w-6" />
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="text-lg font-bold tracking-tight text-foreground group-hover:text-primary transition-colors line-clamp-1">
                                                    {item.inputType === 'text' ? (item.markedText || "Internal Intelligence Analysis") : `[${item.inputType}] Resource Scan`}
                                                </h4>
                                                <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                                    <span className="flex items-center gap-2">
                                                        <Calendar className="h-3 w-3" /> {new Date(item.createdAt).toLocaleDateString()}
                                                    </span>
                                                    <span className="flex items-center gap-2">
                                                        <Target className="h-3 w-3 text-primary" /> {item.confidenceScore ? `${item.confidenceScore}% ACCURACY` : 'PROCESSING'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 w-full sm:w-auto self-end sm:self-center">
                                            <div className={`px-5 py-2 rounded-full font-bold text-[10px] uppercase tracking-[0.2em] backdrop-blur-md ${item.verdict === 'True'
                                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                                                }`}>
                                                {item.verdict}
                                            </div>
                                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-muted opacity-0 sm:group-hover:opacity-100 transition-all border border-border hover:border-primary/40">
                                                <ExternalLink className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                                            </Button>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                    </div>
                </section>
            </main>

            {/* Navigation Components */}
            <BottomNav
                activeTab={activeTab}
                onTabChange={(t) => {
                    setActiveTab(t);
                    if (t === "history") setHistoryOpen(true);
                    if (t === "home") router.push("/");
                    if (t === "rectify") {
                        router.push("/#rectify");
                    }
                }}
                onShieldPress={() => setVerifierOpen(true)}
            />

            {/* Verifier bottom sheet */}
            <Drawer open={verifierOpen} onOpenChange={setVerifierOpen}>
                <DrawerContent className="max-h-[85vh] bg-background border-border">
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
                                persistHistory([item, ...history]);
                                if (updateStats) updateStats(item.verdict === "True");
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
                    if (!o && activeTab === "history") setActiveTab("profile");
                }}
                items={history}
                onClear={() => persistHistory([])}
            />
        </div>
    );
}
