"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import {
    Scan,
    Image as ImageIcon,
    FileText,
    Type,
    Video,
    Mic,
    Upload,
    Loader2,
    Share2,
    AlertTriangle,
    CheckCircle,
    ArrowLeft,
    Bot,
    Shield,
    Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";

export default function AIScanPage() {
    const router = useRouter();
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const [activeTab, setActiveTab] = useState("image");
    const [input, setInput] = useState("");
    const [base64Image, setBase64Image] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const resetScan = () => {
        setResult(null);
        setBase64Image(null);
        setInput("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 4 * 1024 * 1024) {
                toast.error("File too large (max 4MB)");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setBase64Image(reader.result as string);
                setInput("");
                toast.success("Image uploaded!");
            };
            reader.readAsDataURL(file);
        }
    };

    const handleScan = async () => {
        if (!input && !base64Image && activeTab === "image") {
            toast.error("Please provide an image URL or upload a file");
            return;
        }
        if (!input && activeTab === "text") {
            toast.error("Please enter text to analyze");
            return;
        }

        setLoading(true);
        setResult(null);
        try {
            const response = await fetch("/api/scan-ai", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    image: base64Image || input,
                    text: activeTab === "text" ? input : undefined,
                    mode: activeTab
                }),
            });

            if (!response.ok) throw new Error("Analysis failed");
            const data = await response.json();
            setResult(data);
            toast.success("Analysis complete!");
        } catch (error) {
            toast.error("Failed to analyze content");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const copyResult = () => {
        if (!result) return;
        const shareText = `🔍 Sachek AI Verdict: 
Verdict: ${result.label}
AI Probability: ${result.ai_score}%
Safety: ${result.safety_status}
Check reality at Sachek!`;
        navigator.clipboard.writeText(shareText);
        toast.success("Verdict copied to clipboard!");
    };

    return (
        <div className="min-h-screen bg-background pb-32">
            {/* Header */}
            <div className="sticky top-0 z-40 w-full glass-morphism border-b border-border/50 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={() => router.push("/")} className="rounded-full">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
                            <Scan className="h-5 w-5 text-blue-500" />
                            AI SCANNER
                        </h1>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Reality Analysis Node</p>
                    </div>
                </div>
                <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20 font-black px-3 py-1">
                    BETA 2.0
                </Badge>
            </div>

            <main className="max-w-2xl mx-auto p-6 md:pt-12">
                <Card className="glass-morphism border-2 border-border/50 overflow-hidden">
                    <CardHeader className="text-center pb-2">
                        <CardTitle className="text-2xl font-black tracking-tight">DETECTION NODE</CardTitle>
                        <CardDescription className="text-xs font-bold uppercase tracking-[0.1em]">Verify Synthetic Media & Generative AI</CardDescription>
                    </CardHeader>

                    <CardContent>
                        <Tabs defaultValue="image" className="w-full" onValueChange={(v) => {
                            setActiveTab(v);
                            resetScan();
                        }}>
                            <TabsList className="grid w-full grid-cols-4 h-12 bg-muted/30 rounded-2xl p-1 mb-8">
                                <TabsTrigger value="image" className="rounded-xl flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                                    <ImageIcon className="h-4 w-4" />
                                    <span className="hidden sm:inline">Image</span>
                                </TabsTrigger>
                                <TabsTrigger value="text" className="rounded-xl flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                                    <Type className="h-4 w-4" />
                                    <span className="hidden sm:inline">Text</span>
                                </TabsTrigger>
                                <TabsTrigger value="video" className="rounded-xl flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                                    <Video className="h-4 w-4" />
                                    <span className="hidden sm:inline">Video</span>
                                </TabsTrigger>
                                <TabsTrigger value="voice" className="rounded-xl flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                                    <Mic className="h-4 w-4" />
                                    <span className="hidden sm:inline">Voice</span>
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="image" className="space-y-6 mt-0">
                                {!result ? (
                                    <div className="space-y-4">
                                        <div className="flex flex-col items-center justify-center border-2 border-dashed border-border/50 rounded-[2rem] p-12 bg-muted/10 transition-all hover:bg-muted/20 relative group">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                                onChange={handleFileUpload}
                                                ref={fileInputRef}
                                            />
                                            {base64Image ? (
                                                <div className="relative w-full aspect-video rounded-2xl overflow-hidden border-2 border-primary/20">
                                                    <img src={base64Image} className="w-full h-full object-cover" alt="Preview" />
                                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Upload className="h-8 w-8 text-white" />
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="p-4 bg-primary/10 rounded-full mb-4 group-hover:scale-110 transition-transform">
                                                        <Upload className="h-8 w-8 text-primary" />
                                                    </div>
                                                    <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">Upload from local device</p>
                                                    <p className="text-[10px] text-muted-foreground mt-2 uppercase font-medium">PNG, JPG, WEBP (Max 4MB)</p>
                                                </>
                                            )}
                                        </div>

                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                                                <Scan className="h-4 w-4 text-muted-foreground" />
                                            </div>
                                            <Input
                                                placeholder="Or paste an image URL..."
                                                className="h-14 pl-12 rounded-2xl border-2 border-border transition-all focus:border-primary/50 text-sm font-bold"
                                                value={input}
                                                onChange={(e) => {
                                                    setInput(e.target.value);
                                                    setBase64Image(null);
                                                }}
                                            />
                                        </div>

                                        <Button
                                            className="w-full h-14 rounded-2xl font-black uppercase tracking-[0.2em] transition-all hover:scale-[1.02] active:scale-95 bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20"
                                            onClick={handleScan}
                                            disabled={loading}
                                        >
                                            {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Initiate AI Scan"}
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {/* Big Bold Verdict Header */}
                                        <div className={cn(
                                            "p-8 rounded-[2.5rem] text-center border-4 shadow-2xl transition-all animate-in fade-in zoom-in duration-500",
                                            result.is_ai
                                                ? "bg-purple-500/10 border-purple-500/50 text-purple-500 shadow-purple-500/10"
                                                : "bg-green-500/10 border-green-500/50 text-green-500 shadow-green-500/10"
                                        )}>
                                            <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-2 opacity-70">Detection Verdict</p>
                                            <h2 className="text-4xl md:text-5xl font-black italic tracking-tighter mb-4">
                                                {result.label}
                                            </h2>
                                            <div className="flex items-center justify-center gap-4">
                                                <div className="h-2 w-32 bg-muted rounded-full overflow-hidden">
                                                    <div
                                                        className={cn("h-full transition-all duration-1000", result.is_ai ? "bg-purple-500" : "bg-green-500")}
                                                        style={{ width: `${result.is_ai ? result.ai_score : 100 - result.ai_score}%` }}
                                                    />
                                                </div>
                                                <span className="text-lg font-black">{result.is_ai ? result.ai_score : 100 - result.ai_score}% Trust</span>
                                            </div>
                                        </div>

                                        {/* Image Preview with Badges */}
                                        <div className="relative rounded-3xl overflow-hidden border-2 border-border shadow-xl group">
                                            <img src={base64Image || input} className="w-full aspect-video object-cover transition-transform duration-700 group-hover:scale-105" alt="Analyzed content" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60" />
                                            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                                                <div className="flex gap-2">
                                                    <Badge className="bg-background/80 text-foreground backdrop-blur-md border-none px-3 py-1 font-bold text-[10px]">
                                                        {result.raw_result?.toolLikely || "Analysis Active"}
                                                    </Badge>
                                                </div>
                                                {result.is_deepfake && (
                                                    <Badge variant="destructive" className="bg-red-600/90 text-white border-none px-4 py-2 font-black text-xs shadow-lg backdrop-blur-md animate-pulse">
                                                        DEEPFAKE DETECTED
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="glass-morphism p-5 rounded-3xl border border-border/50">
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2 tracking-widest">Safety Check</p>
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-bold opacity-70">Integrity</span>
                                                        <Badge variant="outline" className={cn("text-[9px] font-black px-2 py-0 border-none", result.is_ai ? "text-purple-500 bg-purple-500/10" : "text-green-500 bg-green-500/10")}>
                                                            {result.is_ai ? "SYNTHETIC" : "AUTHENTIC"}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-bold opacity-70">Safety</span>
                                                        <Badge variant="outline" className={cn("text-[9px] font-black px-2 py-0 border-none", result.safety_status === 'SAFE' ? "text-green-500 bg-green-500/10" : "text-amber-500 bg-amber-500/10")}>
                                                            {result.safety_status}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="glass-morphism p-5 rounded-3xl border border-border/50">
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2 tracking-widest">Metadata</p>
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-bold opacity-70">Faces</span>
                                                        <span className="text-xs font-black">{result.raw_result?.faces?.count || 0}</span>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-bold opacity-70">Confidence Ratio</span>
                                                        <span className="text-xs font-black">{result.raw_result?.confidence || 100}%</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex gap-4 pt-4">
                                            <Button variant="outline" className="flex-1 h-16 rounded-[1.5rem] font-black uppercase tracking-widest border-2 hover:bg-muted" onClick={resetScan}>
                                                Scan Another
                                            </Button>
                                            <Button className="flex-1 h-16 rounded-[1.5rem] font-black uppercase tracking-widest bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-500/20" onClick={copyResult}>
                                                <Share2 className="h-5 w-5 mr-3" />
                                                Share Verdict
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="text" className="space-y-6 mt-0">
                                {!result ? (
                                    <div className="space-y-4">
                                        <div className="relative">
                                            <textarea
                                                placeholder="Enter text, comments, or news headlines for AI moderation..."
                                                className="w-full min-h-[200px] p-6 rounded-[2rem] border-2 border-border bg-muted/10 transition-all focus:border-primary/50 text-sm font-medium resize-none font-sans"
                                                value={input}
                                                onChange={(e) => setInput(e.target.value)}
                                            />
                                        </div>
                                        <Button
                                            className="w-full h-14 rounded-2xl font-black uppercase tracking-[0.2em] transition-all bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/20"
                                            onClick={handleScan}
                                            disabled={loading}
                                        >
                                            {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Moderate Text"}
                                        </Button>

                                        <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                                            <div className="flex items-start gap-4">
                                                <Zap className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                                                <div>
                                                    <h4 className="text-sm font-black leading-none mb-2 text-amber-600 uppercase tracking-tight">AI TEXT GUARD</h4>
                                                    <p className="text-xs font-medium text-amber-700/80 leading-relaxed">
                                                        Analyzes toxicity, spam, PII, and profanity in real-time using neuro-linguistic processing.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className={cn(
                                            "p-8 rounded-[2.5rem] text-center border-4 shadow-2xl",
                                            result.is_ai
                                                ? "bg-red-500/10 border-red-500/50 text-red-500 shadow-red-500/10"
                                                : "bg-green-500/10 border-green-500/50 text-green-500 shadow-green-500/10"
                                        )}>
                                            <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-2 opacity-70">Security Verdict</p>
                                            <h2 className="text-4xl font-black italic tracking-tighter mb-4">
                                                {result.label}
                                            </h2>
                                            <Badge variant="outline" className={cn("px-4 py-1 font-black", result.is_ai ? "bg-red-500/20 text-red-500" : "bg-green-500/20 text-green-500")}>
                                                {result.safety_status}
                                            </Badge>
                                        </div>

                                        <Card className="glass-morphism border-border/50 rounded-3xl overflow-hidden">
                                            <CardHeader className="pb-2">
                                                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                                    <Bot className="h-4 w-4" /> AI Guard Analysis
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <p className="text-sm font-bold leading-relaxed">{result.explanation}</p>
                                                <div className="p-4 rounded-2xl bg-muted/30 border border-border/50 italic text-xs text-muted-foreground">
                                                    "{input.substring(0, 150)}{input.length > 150 ? '...' : ''}"
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <div className="flex gap-4 pt-4">
                                            <Button variant="outline" className="flex-1 h-16 rounded-[1.5rem] font-black uppercase tracking-widest border-2" onClick={resetScan}>
                                                New Scan
                                            </Button>
                                            <Button className="flex-1 h-16 rounded-[1.5rem] font-black uppercase tracking-widest bg-blue-600 shadow-xl shadow-blue-500/20" onClick={copyResult}>
                                                <Share2 className="h-5 w-5 mr-3" />
                                                Report
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="video" className="mt-0">
                                <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                                    <div className="p-6 bg-red-500/10 rounded-full">
                                        <Bot className="h-12 w-12 text-red-500" />
                                    </div>
                                    <h3 className="text-xl font-black tracking-tight">VIDEO ANALYSIS PENDING</h3>
                                    <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto">
                                        Video frame-by-frame moderation is currently in development. Coming in Beta 3.0.
                                    </p>
                                    <Button variant="outline" className="rounded-xl font-bold uppercase text-[10px] tracking-widest px-8">Notify Me</Button>
                                </div>
                            </TabsContent>

                            <TabsContent value="voice" className="mt-0">
                                <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                                    <div className="p-6 bg-blue-500/10 rounded-full animate-pulse">
                                        <Mic className="h-12 w-12 text-blue-500" />
                                    </div>
                                    <h3 className="text-xl font-black tracking-tight">VOICE CLONE DETECTION</h3>
                                    <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto">
                                        Voice biometric analysis is booting up. Neural markers for synthetic audio detection are being tuned.
                                    </p>
                                    <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 font-black px-4 py-1">SOON</Badge>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </main>

            <BottomNav activeTab="aiScan" onTabChange={(t) => t === 'home' && router.push('/')} onShieldPress={() => router.push('/')} />
        </div>
    );
}
