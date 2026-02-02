"use client";

import React, { useState } from "react";
import { Search, Send, FileText, Image as ImageIcon, Loader2, ExternalLink, AlertTriangle, CheckCircle, Info, X, Monitor, Sparkles, Link as LinkIcon, Share2, Bot, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

interface VerifierProps {
    initialInput?: string;
    onClose?: () => void;
    isInline?: boolean; // Prop to styling for inline vs modal
    hideHeader?: boolean; // Hide the Sachek Intelligence header
    onVerified?: (result: any, meta: { inputType: string; inputPreview: string }) => void;
    onChatUpdated?: (chatId: string, messages: any[]) => void;
    initialResult?: any;
    initialChatHistory?: { role: 'user' | 'assistant', content: string }[];
    chatId?: string;
}

export function Verifier({ initialInput = "", onClose, isInline = false, hideHeader = false, onVerified, onChatUpdated, initialResult, initialChatHistory, chatId }: VerifierProps) {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(initialResult || null);
    const [input, setInput] = useState(initialInput);

    const isUrl = initialInput && (initialInput.startsWith("http") || initialInput.startsWith("www"));
    const [activeTab, setActiveTab] = useState(isUrl ? "link" : "text");
    const [base64Image, setBase64Image] = useState<string | null>(null);
    const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>(initialChatHistory || []);
    const [moderationResult, setModerationResult] = useState<any>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setBase64Image(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };



    const getStatusColor = (verdict: string) => {
        switch (verdict) {
            case "True": return "text-green-600 dark:text-green-400 border-green-200 dark:border-green-800 bg-green-500/10";
            case "Partly True": return "text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800 bg-yellow-500/10";
            case "Misleading": return "text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800 bg-orange-500/10";
            case "Fake":
            case "False": return "text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 bg-red-500/10";
            case "Unverified": return "text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 bg-zinc-500/10";
            default: return "text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 bg-zinc-500/10";
        }
    };

    const getStatusIcon = (verdict: string) => {
        switch (verdict) {
            case "True": return <CheckCircle className="h-5 w-5" />;
            case "Partly True": return <Info className="h-5 w-5" />;
            case "Misleading": return <AlertTriangle className="h-5 w-5" />;
            case "Fake":
            case "False": return <X className="h-5 w-5" />;
            default: return <Search className="h-5 w-5" />;
        }
    };

    const [countdown, setCountdown] = useState<number | null>(null);

    const startTimedCapture = () => {
        setCountdown(5);
        let count = 5;
        const interval = setInterval(() => {
            count--;
            setCountdown(count);
            if (count === 0) {
                clearInterval(interval);
                captureAndVerify();
                setCountdown(null);
            }
        }, 1000);
    };

    const videoRef = React.useRef<HTMLVideoElement>(null);
    const [isScreenSharing, setIsScreenSharing] = useState(false);

    const startScreenShare = async () => {
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: { cursor: "always" } as any,
                audio: false
            });

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setIsScreenSharing(true);
            }

            stream.getVideoTracks()[0].onended = () => {
                setIsScreenSharing(false);
            };
        } catch (err) {
            console.error("Error sharing screen:", err);
            toast.error("Failed to start screen share");
        }
    };

    const captureAndVerify = () => {
        if (!videoRef.current) return;

        const canvas = document.createElement("canvas");
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;

        const ctx = canvas.getContext("2d");
        if (ctx) {
            ctx.drawImage(videoRef.current, 0, 0);
            const dataUrl = canvas.toDataURL("image/jpeg");
            setBase64Image(dataUrl);
            setActiveTab("image"); // Switch to image mode to trigger verification logic
            // We need to set state then call verify, but setState is async. 
            // Instead, we can call a modified verify that takes args, or use useEffect.
            // Simpler: Just set image, then user clicks verify? No, "Capture & Verify" should be one click.
            // Let's call verify with explicit data.
            verifyImageDirectly(dataUrl);
        }
    };

    const verifyImageDirectly = async (imageData: string) => {
        setLoading(true);
        setResult(null);
        try {
            const response = await fetch("/api/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    input: imageData,
                    type: "image"
                }),
            });
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            setResult(data);

            // Trigger moderation check for image
            fetch("/api/scan-ai", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ imageBase64: imageData, mode: "full" }),
            }).then(res => res.json()).then(modData => {
                if (modData.success) setModerationResult(modData.analysis);
            }).catch(e => console.error("Moderation error:", e));

            onVerified?.(data, { inputType: "image", inputPreview: "[image]" });
        } catch (error: any) {
            toast.error(error.message || "Verification failed");
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async () => {
        if (!input && !base64Image) return;
        setLoading(true);
        setResult(null);
        try {
            const response = await fetch("/api/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    input: (activeTab === "image") ? (base64Image || input) : input,
                    type: activeTab
                }),
            });
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            setResult(data);

            // Trigger moderation check if image or link
            if (activeTab === "image" || activeTab === "link") {
                const payload = activeTab === "image"
                    ? { imageBase64: base64Image, mode: "full" }
                    : { imageUrl: input, mode: "full" };

                fetch("/api/scan-ai", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }).then(res => res.json()).then(modData => {
                    if (modData.success) setModerationResult(modData.analysis);
                }).catch(e => console.error("Moderation error:", e));
            }

            const preview =
                (activeTab === "image")
                    ? "[image]"
                    : (input || "").slice(0, 200);
            onVerified?.(data, { inputType: activeTab, inputPreview: preview });
        } catch (error: any) {
            toast.error(error.message || "Verification failed");
        } finally {
            setLoading(false);
        }
    };



    const [chatInput, setChatInput] = useState("");
    const [isChatting, setIsChatting] = useState(false);

    const handleChatSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim() || isChatting || !result) return;

        const userMsg = chatInput.trim();
        setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setChatInput("");
        setIsChatting(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question: userMsg,
                    context: result,
                    history: chatMessages
                }),
            });
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            const newAssistantMsg = { role: 'assistant' as const, content: data.response };
            setChatMessages(prev => {
                const updated = [...prev, newAssistantMsg];
                if (chatId) onChatUpdated?.(chatId, updated);
                return updated;
            });
        } catch (error: any) {
            toast.error("Bot failed to respond. Try again.");
        } finally {
            setIsChatting(false);
        }
    };

    // Also need access to currentChatId if we want to update it. 
    // Wait, Verifier doesn't know the ID yet. Let's pass it too.

    return (
        <Card className={`flex flex-col text-card-foreground glass-morphism transition-all duration-500 hover:shadow-[0_0_30px_rgba(59,130,246,0.1)] p-0
            ${isInline
                ? 'h-full border-none shadow-none rounded-none md:rounded-3xl md:border-2 md:border-border md:shadow-[0_0_50px_rgba(0,0,0,0.1)]'
                : 'max-h-[85vh] shadow-2xl border border-border rounded-3xl'
            }`}>
            {!hideHeader && (
                <CardHeader className="pb-6 relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 text-white rounded-t-3xl">
                    <div className="absolute inset-0 opacity-20 pointer-events-none">
                        <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle,rgba(255,255,255,0.2)_0%,transparent_70%)] animate-mesh-pulse" />
                    </div>
                    <div className="relative z-10 flex justify-between items-center">
                        <CardTitle className="text-2xl font-bold flex items-center gap-3 tracking-tighter">
                            <div className="bg-white/10 backdrop-blur-xl text-white p-2 rounded-xl border border-white/20 shadow-inner">
                                <Sparkles className="h-6 w-6" />
                            </div>
                            <span className="uppercase tracking-widest text-lg">Sachek Intelligence</span>
                        </CardTitle>
                        {onClose && (
                            <Button variant="ghost" onClick={onClose} className="text-white hover:bg-white/10 h-10 w-10 p-0 rounded-full transition-transform hover:rotate-90">
                                <X className="h-6 w-6" />
                            </Button>
                        )}
                    </div>
                    <CardDescription className="text-blue-100 font-bold tracking-widest text-[10px] uppercase mt-2 opacity-80 pl-11">
                        Advanced Reality Verification Node
                    </CardDescription>
                </CardHeader>
            )}
            <CardContent className="space-y-6 pt-8 overflow-y-auto px-6 md:px-8">
                {!result ? (
                    <Tabs defaultValue="text" value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid grid-cols-4 w-full h-14 bg-muted/50 p-1.5 rounded-2xl border border-border backdrop-blur-xl">
                            <TabsTrigger value="text" className="rounded-xl flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-300">
                                <FileText className="h-4 w-4" />
                                <span className="text-xs font-bold uppercase tracking-widest">Text</span>
                            </TabsTrigger>
                            <TabsTrigger value="link" className="rounded-xl flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-300">
                                <LinkIcon className="h-4 w-4" />
                                <span className="text-xs font-bold uppercase tracking-widest">Link</span>
                            </TabsTrigger>
                            <TabsTrigger value="image" className="rounded-xl flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-300">
                                <ImageIcon className="h-4 w-4" />
                                <span className="text-xs font-bold uppercase tracking-widest">Image</span>
                            </TabsTrigger>
                            <TabsTrigger value="screen" className="rounded-xl flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-300">
                                <Monitor className="h-4 w-4" />
                                <span className="text-xs font-bold uppercase tracking-widest">Live</span>
                            </TabsTrigger>
                        </TabsList>
                        <div className="mt-6">
                            {(activeTab === "image") && (
                                <div className="space-y-4">
                                    <div
                                        className="border-2 border-dashed border-border rounded-[2rem] p-10 text-center hover:border-blue-500/50 transition-all cursor-pointer bg-muted/30 backdrop-blur-md group relative overflow-hidden"
                                        onClick={() => document.getElementById(isInline ? 'file-upload-inline' : 'file-upload-float')?.click()}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <input
                                            id={isInline ? 'file-upload-inline' : 'file-upload-float'}
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleFileChange}
                                        />
                                        {base64Image ? (
                                            <img src={base64Image} alt="Upload preview" className="max-h-40 mx-auto rounded-2xl shadow-2xl relative z-10 animate-in zoom-in-95 duration-300" />
                                        ) : (
                                            <div className="space-y-4 relative z-10">
                                                <div className="bg-muted p-4 rounded-2xl w-fit mx-auto shadow-xl border border-border group-hover:scale-110 transition-transform duration-500">
                                                    <ImageIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-sm font-bold uppercase tracking-widest text-foreground">Upload Visual Evidence</p>
                                                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Drag-and-drop or click to browse</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <textarea
                                        className="w-full h-24 glass-morphism border-border rounded-[1.5rem] p-4 text-sm font-medium tracking-tight placeholder:text-muted-foreground/40 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none resize-none transition-all shadow-inner bg-background/50"
                                        placeholder="Or paste image URL / verification instruction..."
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                    />
                                </div>
                            )}

                            {activeTab === "screen" && (
                                <div className="space-y-4">
                                    <div className="relative rounded-[2rem] overflow-hidden bg-black/40 backdrop-blur-xl border border-white/10 aspect-video flex items-center justify-center shadow-2xl group">
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className={`w-full h-full object-contain relative z-10 ${!isScreenSharing ? 'hidden' : ''}`}
                                        />
                                        {!isScreenSharing && (
                                            <div className="text-center p-8 text-white relative z-10">
                                                <div className="bg-blue-600/20 p-5 rounded-[2rem] border border-blue-500/30 w-fit mx-auto mb-6 shadow-2xl group-hover:scale-110 transition-transform duration-700">
                                                    <Monitor className="h-10 w-10 text-blue-400" />
                                                </div>
                                                <p className="text-sm font-bold uppercase tracking-widest opacity-90 mb-2">Initialize Reality Stream</p>
                                                <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mb-6 px-4">Stream other apps for cross-platform verification</p>
                                                <Button onClick={startScreenShare} className="bg-blue-600 hover:bg-blue-500 rounded-2xl h-12 px-8 font-bold uppercase tracking-widest shadow-lg shadow-blue-500/20 text-white">
                                                    Connect Stream
                                                </Button>
                                            </div>
                                        )}
                                        {isScreenSharing && (
                                            <div className="absolute top-4 left-4 z-20">
                                                <div className="bg-red-600 h-2 w-2 rounded-full animate-ping inline-block mr-2" />
                                                <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Live Stream Active</span>
                                            </div>
                                        )}
                                        {isScreenSharing && (
                                            <div className="absolute bottom-4 right-4 z-20">
                                                <Button size="sm" variant="destructive" className="rounded-xl font-bold uppercase text-[10px] tracking-widest bg-red-600/80 hover:bg-red-600 backdrop-blur-lg border border-red-500/50 text-white" onClick={() => {
                                                    const tracks = videoRef.current?.srcObject as MediaStream;
                                                    tracks?.getTracks().forEach(t => t.stop());
                                                    setIsScreenSharing(false);
                                                }}>Disconnect</Button>
                                            </div>
                                        )}
                                        {/* Simulated HUD corners */}
                                        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-blue-500/30 rounded-tl-2xl pointer-events-none" />
                                        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-blue-500/30 rounded-tr-2xl pointer-events-none" />
                                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-blue-500/30 rounded-bl-2xl pointer-events-none" />
                                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-blue-500/30 rounded-br-2xl pointer-events-none" />
                                    </div>
                                    <div className="glass-morphism p-3 rounded-2xl border-white/5 flex items-center gap-3">
                                        <div className="bg-yellow-500/20 p-2 rounded-lg">
                                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                                        </div>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider leading-tight">
                                            Switch to your target app after starting stream. Use split-screen or external triggers to capture.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {(activeTab === "text" || activeTab === "link") && (
                                <textarea
                                    className="w-full h-40 glass-morphism border-border rounded-[2rem] p-6 text-base font-medium tracking-tight placeholder:text-muted-foreground/30 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none resize-none transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] bg-background/50"
                                    placeholder={activeTab === "link" ? "Enter source URL for verification..." : "Paste digital claim or text message for reality check..."}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                />
                            )}
                        </div>
                    </Tabs>
                ) : (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 overflow-x-hidden">
                        <div className={`p-6 rounded-[2rem] border-2 shadow-2xl flex items-center justify-between transition-all duration-500 hover:scale-[1.02] ${getStatusColor(result.verdict)}`}>
                            <div className="flex items-center gap-4">
                                <div className="bg-primary/10 p-3 rounded-2xl backdrop-blur-md border border-primary/20 shadow-inner">
                                    {getStatusIcon(result.verdict)}
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-extrabold text-3xl tracking-tighter uppercase">{result.verdict}</span>
                                    <span className="text-[10px] font-bold uppercase opacity-60 tracking-[0.3em]">AI Final Verdict</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-4xl font-extrabold tabular-nums tracking-tighter">{result.confidence_score}%</span>
                                <p className="text-[10px] font-bold uppercase opacity-60 tracking-widest mt-1">Confidence Rating</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="glass-morphism p-3 rounded-2xl border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.05)]">
                                <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-2">Evidence Strength</p>
                                <div className="flex justify-between items-baseline mb-2">
                                    <span className="text-xl font-bold text-blue-600 dark:text-blue-400 tracking-tighter">{result.evidence_score || 0}%</span>
                                </div>
                                <div className="w-full h-2 bg-blue-500/10 rounded-full overflow-hidden border border-blue-500/10">
                                    <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" style={{ width: `${result.evidence_score || 0}%` }} />
                                </div>
                            </div>
                            <div className="glass-morphism p-3 rounded-2xl border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.05)]">
                                <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-2">Source Quality</p>
                                <div className="flex justify-between items-baseline mb-2">
                                    <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tighter">{result.source_score || 0}%</span>
                                </div>
                                <div className="w-full h-2 bg-emerald-500/10 rounded-full overflow-hidden border border-emerald-500/10">
                                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" style={{ width: `${result.source_score || 0}%` }} />
                                </div>
                            </div>
                            <div className="glass-morphism p-3 rounded-2xl border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.05)]">
                                <p className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-2">Neutrality</p>
                                <div className="flex justify-between items-baseline mb-2">
                                    <span className="text-xl font-bold text-purple-600 dark:text-purple-400 tracking-tighter">{result.neutrality_score || 0}%</span>
                                </div>
                                <div className="w-full h-2 bg-purple-500/10 rounded-full overflow-hidden border border-purple-500/10">
                                    <div className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full" style={{ width: `${result.neutrality_score || 0}%` }} />
                                </div>
                            </div>
                            <div className="glass-morphism p-3 rounded-2xl border border-orange-500/20 shadow-[0_0_15px_rgba(249,115,22,0.05)]">
                                <p className="text-[10px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest mb-2">Context Logic</p>
                                <div className="flex justify-between items-baseline mb-2">
                                    <span className="text-xl font-bold text-orange-600 dark:text-orange-400 tracking-tighter">{result.context_score || 0}%</span>
                                </div>
                                <div className="w-full h-2 bg-orange-500/10 rounded-full overflow-hidden border border-orange-500/10">
                                    <div className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full" style={{ width: `${result.context_score || 0}%` }} />
                                </div>
                            </div>
                        </div>

                        {result.safety_recommendation && (
                            <div className="p-4 rounded-xl border-2 border-red-500/40 bg-red-500/10 animate-pulse-subtle shadow-lg shadow-red-500/20 mb-6">
                                <div className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-2">
                                    <AlertTriangle className="h-5 w-5 fill-red-500/10" />
                                    <span className="font-bold text-xs uppercase tracking-wider">Stop the Spread</span>
                                </div>
                                <p className="text-sm font-medium leading-relaxed text-red-900 dark:text-red-50 italic">
                                    "{result.safety_recommendation}"
                                </p>
                                <div className="mt-3 text-[10px] font-bold text-red-600/70 dark:text-red-400/50 uppercase tracking-widest text-center border-t border-red-500/10 pt-2">
                                    Verified Misinformation • Recommendation logic active
                                </div>
                            </div>
                        )}

                        {moderationResult && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                                {(moderationResult.ai?.aiScore > 20 || moderationResult.aiScore > 20) && (
                                    <div className={`p-4 rounded-2xl border-2 ${(moderationResult.ai?.isAIGenerated || moderationResult.isAIGenerated) ? 'border-purple-500/50 bg-purple-500/5' : 'border-green-500/30 bg-green-500/5'}`}>
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <Bot className="h-4 w-4 text-purple-500" />
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">AI Probality</span>
                                            </div>
                                            <span className="text-lg font-black tracking-tighter">{(moderationResult.ai?.aiScore ?? moderationResult.aiScore)}%</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${(moderationResult.ai?.isAIGenerated || moderationResult.isAIGenerated) ? 'bg-purple-500' : 'bg-green-500'}`}
                                                style={{ width: `${(moderationResult.ai?.aiScore ?? moderationResult.aiScore)}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                                {(moderationResult.ai?.deepfakeScore > 10 || moderationResult.deepfakeScore > 10) && (
                                    <div className={`p-4 rounded-2xl border-2 ${(moderationResult.ai?.isDeepfake || moderationResult.isDeepfake) ? 'border-red-500/50 bg-red-500/5' : 'border-green-500/30 bg-green-500/5'}`}>
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <Sparkles className="h-4 w-4 text-red-500" />
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Deepfake Risk</span>
                                            </div>
                                            <span className="text-lg font-black tracking-tighter">{(moderationResult.ai?.deepfakeScore ?? moderationResult.deepfakeScore)}%</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${(moderationResult.ai?.isDeepfake || moderationResult.isDeepfake) ? 'bg-red-500' : 'bg-green-500'}`}
                                                style={{ width: `${(moderationResult.ai?.deepfakeScore ?? moderationResult.deepfakeScore)}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                                {(moderationResult.safety || moderationResult.nsfw) && (
                                    <div className={`p-4 rounded-2xl border-2 col-span-1 md:col-span-2 ${(moderationResult.safety?.safe ?? moderationResult.safe ?? true) ? 'border-green-500/30 bg-green-500/5' : 'border-orange-500/50 bg-orange-500/5'}`}>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Shield className="h-4 w-4 text-emerald-500" />
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Content Safety</span>
                                            </div>
                                            <div className="flex gap-2">
                                                {(moderationResult.safety?.nsfw?.detected || moderationResult.nsfw?.detected) && <span className="text-[8px] font-black bg-red-500 text-white px-2 py-0.5 rounded-full uppercase">NSFW</span>}
                                                {(moderationResult.safety?.violence?.detected || moderationResult.violence?.detected) && <span className="text-[8px] font-black bg-red-500 text-white px-2 py-0.5 rounded-full uppercase">Violence</span>}
                                                {(moderationResult.safety?.safe ?? moderationResult.safe ?? true) && <span className="text-[8px] font-black bg-green-500 text-white px-2 py-0.5 rounded-full uppercase">Safe</span>}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <p className="text-sm font-medium leading-relaxed mb-4 glass-morphism p-4 rounded-2xl border-border">{result.explanation}</p>

                        {result.marked_text && (
                            <div className="text-sm prose prose-zinc max-w-none glass-morphism p-4 rounded-2xl border-border max-h-32 overflow-y-auto mb-4">
                                <p className="font-medium opacity-90" dangerouslySetInnerHTML={{ __html: result.marked_text?.replace(/~~(.*?)~~/g, '<del class="bg-red-500/20 text-red-500 px-1 rounded">$1</del>') }} />
                            </div>
                        )}

                        {result.sources?.length > 0 && (
                            <div className="space-y-3">
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] pl-1 opacity-60">Verified Evidence Nodes</span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-2 scrollbar-thin">
                                    {result.sources.map((source: string, i: number) => (
                                        <a
                                            key={i}
                                            href={source}
                                            target="_blank"
                                            className="text-xs glass-morphism border border-border hover:border-blue-500/50 p-4 rounded-2xl flex items-center justify-between group transition-all duration-300 hover:translate-x-1"
                                        >
                                            <div className="flex flex-col gap-1 overflow-hidden">
                                                <span className="font-bold text-blue-600 dark:text-blue-400 uppercase text-[9px] tracking-widest opacity-70 group-hover:opacity-100">
                                                    Source Entry {i + 1}
                                                </span>
                                                <span className="truncate flex-1 font-bold text-foreground opacity-80 group-hover:opacity-100">
                                                    {source.includes('pib.gov.in') ? '🇮🇳 PIB Fact Check' : source.replace('https://', '').replace('http://', '').split('/')[0]}
                                                </span>
                                            </div>
                                            <ExternalLink className="h-4 w-4 text-blue-500/50 group-hover:text-blue-500 transition-colors shrink-0" />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="pt-4 border-t border-border space-y-4">
                            <div className="flex items-center gap-2 px-1">
                                <Search className="h-4 w-4 text-primary" />
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Follow-up Questions</span>
                            </div>

                            <div className="space-y-4 max-h-64 overflow-y-auto px-1 pr-4 custom-scrollbar">
                                {chatMessages.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
                                        <div className={`max-w-[85%] p-4 rounded-3xl text-sm font-medium tracking-tight shadow-xl ${msg.role === 'user'
                                            ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-tr-none border border-white/20'
                                            : 'glass-morphism text-foreground rounded-tl-none border-border'
                                            }`}>
                                            {msg.content}
                                        </div>
                                    </div>
                                ))}
                                {isChatting && (
                                    <div className="flex justify-start animate-pulse">
                                        <div className="glass-morphism p-4 rounded-3xl border-border">
                                            <div className="flex gap-1.5">
                                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <form onSubmit={handleChatSubmit} className="relative mt-4 px-1 pb-2">
                                <div className="relative group">
                                    <input
                                        type="text"
                                        value={chatInput}
                                        onChange={(e) => setChatInput(e.target.value)}
                                        placeholder="Ask follow-up truth query..."
                                        className="w-full glass-morphism border-border rounded-[1.5rem] py-4 pl-6 pr-14 text-sm font-medium tracking-tight placeholder:text-muted-foreground/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all outline-none bg-background/50"
                                    />
                                    <Button
                                        type="submit"
                                        disabled={isChatting || !chatInput.trim()}
                                        size="icon"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-500 h-10 w-10 rounded-2xl shadow-lg shadow-blue-500/20 transition-transform active:scale-95 disabled:grayscale text-white"
                                    >
                                        <Send className="h-5 w-5" />
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex gap-4 pb-8 mt-auto px-6 md:px-8">
                {result ? (
                    <>
                        <Button variant="outline" className="flex-1 rounded-[1.5rem] border-2 border-border h-14 font-bold uppercase tracking-[0.2em] text-muted-foreground hover:bg-muted transition-all active:scale-95" onClick={() => {
                            setResult(null);
                            setInput("");
                            setBase64Image(null);
                            setChatMessages([]);
                        }}>
                            Verify Other
                        </Button>

                        {(() => {
                            const verdict = result.verdict?.toLowerCase() || "";
                            const isFalse = verdict.includes("fake") || verdict.includes("false");
                            const isTrue = verdict.includes("true") && !verdict.includes("part");

                            if (isFalse) {
                                return (
                                    <Button
                                        variant="outline"
                                        className="flex-1 rounded-[1.5rem] border-2 border-red-500/50 h-14 font-bold uppercase tracking-[0.2em] text-red-600 hover:bg-red-500/10 transition-all cursor-not-allowed"
                                        onClick={() => toast.error("⚠️ Please refrain from sharing misinformation. Help stop the spread of fake news!")}
                                    >
                                        <AlertTriangle className="h-5 w-5 mr-2" />
                                        Don't Share
                                    </Button>
                                );
                            } else if (isTrue) {
                                return (
                                    <Button
                                        variant="default"
                                        className="flex-1 rounded-[1.5rem] bg-blue-600 hover:bg-blue-500 h-14 font-bold uppercase tracking-[0.2em] text-white transition-all active:scale-95"
                                        onClick={async () => {
                                            const shareText = `🔍 Verified by Sachek\n\n${result.verdict}\n${result.confidenceScore ? `📊 Confidence: ${result.confidenceScore}%` : ''}\n\n${result.explanation?.slice(0, 150)}...`;

                                            if (navigator.share) {
                                                try {
                                                    await navigator.share({
                                                        title: `Sachek Verdict: ${result.verdict}`,
                                                        text: shareText,
                                                    });
                                                } catch (e) {
                                                    // User cancelled
                                                }
                                            } else {
                                                try {
                                                    await navigator.clipboard.writeText(shareText);
                                                    toast.success("Verdict copied to clipboard!");
                                                } catch (e) {
                                                    toast.error("Failed to copy.");
                                                }
                                            }
                                        }}
                                    >
                                        <Share2 className="h-5 w-5 mr-2" />
                                        Share Verdict
                                    </Button>
                                );
                            }
                            return null;
                        })()}
                    </>
                ) : (
                    activeTab === "screen" && isScreenSharing ? (
                        <div className="flex gap-3 w-full">
                            <Button
                                onClick={captureAndVerify}
                                disabled={loading || countdown !== null}
                                className="flex-[2] rounded-[1.5rem] bg-red-600 hover:bg-red-500 h-14 font-bold uppercase tracking-widest shadow-xl shadow-red-500/30 transition-all active:scale-95 group text-white"
                            >
                                {loading ? <Loader2 className="h-6 w-6 animate-spin mr-2" /> : <Sparkles className="h-6 w-6 mr-2 group-hover:rotate-12 transition-transform" />}
                                {loading ? "Analyzing Matrix..." : "Capture Logic"}
                            </Button>
                            <Button
                                onClick={startTimedCapture}
                                disabled={loading || countdown !== null}
                                variant="outline"
                                className="flex-1 rounded-[1.5rem] border-2 border-red-500/30 text-red-500 hover:bg-red-500/10 h-14 font-bold uppercase tracking-tighter"
                            >
                                {countdown !== null ? `${countdown}s` : "5s Snap"}
                            </Button>
                        </div>
                    ) : (
                        <Button
                            onClick={handleVerify}
                            disabled={loading || (!input && !base64Image && activeTab !== "screen")}
                            className="w-full rounded-[1.5rem] bg-blue-600 hover:bg-blue-500 h-14 font-bold uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/40 transition-all active:scale-95 disabled:opacity-50 group text-white"
                        >
                            {loading ? <Loader2 className="h-6 w-6 animate-spin mr-2" /> : <Sparkles className="h-6 w-6 mr-2 group-hover:rotate-12 transition-transform" />}
                            {loading ? "Decrypting Reality..." : "Initiate Check"}
                        </Button>
                    )
                )}
            </CardFooter>
        </Card >
    );
}
