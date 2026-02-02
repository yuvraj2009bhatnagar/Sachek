"use client";

import React, { useState, useRef } from "react";
import { X, Upload, Link as LinkIcon, Loader2, Bot, Shield, AlertTriangle, Share2, Sparkles, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface AIScannerProps {
    isOpen: boolean;
    onClose: () => void;
}

interface AnalysisResult {
    ai: {
        isAIGenerated: boolean;
        aiScore: number;
        isDeepfake: boolean;
        deepfakeScore: number;
        toolLikely?: string;
        confidence: number;
    };
    safety: {
        safe: boolean;
        nsfw: { score: number; detected: boolean };
        violence: { score: number; detected: boolean };
        weapons: { score: number; detected: boolean };
        gore: { score: number; detected: boolean };
        safetyScore: number;
    };
    quality?: { score: number };
    faces?: { count: number };
}

export function AIScanner({ isOpen, onClose }: AIScannerProps) {
    const [imageUrl, setImageUrl] = useState("");
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleAnalyze = async () => {
        if (!imageUrl.trim()) {
            toast.error("Please enter an image URL");
            return;
        }

        setLoading(true);
        setPreviewUrl(imageUrl);

        try {
            const response = await fetch("/api/scan-ai", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ imageUrl, mode: "full" }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Analysis failed");
            }

            setResult(data.analysis);
            toast.success("Analysis complete!");
        } catch (error: any) {
            toast.error(error.message || "Failed to analyze image");
        } finally {
            setLoading(false);
        }
    };

    const handleShare = async () => {
        if (!result) return;

        const shareText = `🔍 AI Detection Analysis by Sachek\n\n${result.ai.isAIGenerated ? "🤖 AI-GENERATED" : "📸 REAL IMAGE"}\n📊 AI Score: ${result.ai.aiScore}%\n🎭 Deepfake Risk: ${result.ai.deepfakeScore}%\n🛡️ Safety Score: ${result.safety.safetyScore}%\n\nAnalyzed by Sachek - AI-Powered Truth Platform`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: "Sachek AI Detection Result",
                    text: shareText,
                });
            } catch (e) {
                // User cancelled
            }
        } else {
            try {
                await navigator.clipboard.writeText(shareText);
                toast.success("Result copied to clipboard!");
            } catch (e) {
                toast.error("Failed to copy");
            }
        }
    };

    const handleReset = () => {
        setResult(null);
        setImageUrl("");
        setPreviewUrl(null);
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
                onClick={(e) => e.target === e.currentTarget && onClose()}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="w-full max-w-2xl bg-background border border-border rounded-3xl shadow-2xl overflow-hidden"
                >
                    {/* Header */}
                    <div className="relative bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 p-6 text-white">
                        <div className="absolute inset-0 opacity-20 pointer-events-none">
                            <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle,rgba(255,255,255,0.2)_0%,transparent_70%)] animate-mesh-pulse" />
                        </div>
                        <div className="relative z-10 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="bg-white/10 backdrop-blur-xl p-2 rounded-xl border border-white/20">
                                    <Bot className="h-6 w-6" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold uppercase tracking-widest">AI Detector</h2>
                                    <p className="text-xs text-white/70 font-medium uppercase tracking-wider">Is it AI-Generated?</p>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                onClick={onClose}
                                className="text-white hover:bg-white/10 h-10 w-10 p-0 rounded-full"
                            >
                                <X className="h-6 w-6" />
                            </Button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-6">
                        {!result ? (
                            <>
                                {/* Input */}
                                <div className="space-y-4">
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                                            <LinkIcon className="h-5 w-5" />
                                        </div>
                                        <input
                                            type="url"
                                            value={imageUrl}
                                            onChange={(e) => setImageUrl(e.target.value)}
                                            placeholder="Paste image URL..."
                                            className="w-full h-14 pl-12 pr-4 rounded-2xl border-2 border-border bg-muted/30 text-foreground font-medium focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all outline-none"
                                        />
                                    </div>

                                    {/* Preview */}
                                    {previewUrl && (
                                        <div className="relative rounded-2xl overflow-hidden border border-border">
                                            <img
                                                src={previewUrl}
                                                alt="Preview"
                                                className="w-full h-48 object-cover"
                                                onError={() => setPreviewUrl(null)}
                                            />
                                        </div>
                                    )}

                                    {/* Analyze Button */}
                                    <Button
                                        onClick={handleAnalyze}
                                        disabled={loading || !imageUrl.trim()}
                                        className="w-full h-14 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 font-bold uppercase tracking-widest shadow-lg shadow-purple-500/30 transition-all active:scale-95 text-white"
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                                                Analyzing...
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles className="h-5 w-5 mr-2" />
                                                Detect AI Content
                                            </>
                                        )}
                                    </Button>
                                </div>

                                {/* Info */}
                                <div className="text-center text-sm text-muted-foreground">
                                    <p>Paste any image URL to detect if it's AI-generated, a deepfake, or contains unsafe content.</p>
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Results */}
                                <div className="space-y-4">
                                    {/* Preview with badge */}
                                    {previewUrl && (
                                        <div className="relative rounded-2xl overflow-hidden border border-border">
                                            <img
                                                src={previewUrl}
                                                alt="Analyzed"
                                                className="w-full h-48 object-cover"
                                            />
                                            <div className="absolute top-3 left-3">
                                                <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${result.ai.isAIGenerated
                                                        ? "bg-purple-500/90 text-white"
                                                        : "bg-green-500/90 text-white"
                                                    }`}>
                                                    {result.ai.isAIGenerated ? "🤖 AI-Generated" : "📸 Real Image"}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* AI Detection Score */}
                                    <div className={`p-4 rounded-2xl border-2 ${result.ai.isAIGenerated
                                            ? "border-purple-500/50 bg-purple-500/10"
                                            : "border-green-500/50 bg-green-500/10"
                                        }`}>
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">AI Detection</span>
                                            <span className={`text-2xl font-black ${result.ai.isAIGenerated ? "text-purple-600" : "text-green-600"
                                                }`}>
                                                {result.ai.aiScore}%
                                            </span>
                                        </div>
                                        <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all ${result.ai.isAIGenerated
                                                        ? "bg-gradient-to-r from-purple-500 to-pink-500"
                                                        : "bg-gradient-to-r from-green-500 to-emerald-500"
                                                    }`}
                                                style={{ width: `${result.ai.aiScore}%` }}
                                            />
                                        </div>
                                        {result.ai.toolLikely && (
                                            <p className="mt-2 text-sm text-muted-foreground">
                                                Likely tool: <span className="font-bold text-purple-600">{result.ai.toolLikely}</span>
                                            </p>
                                        )}
                                    </div>

                                    {/* Deepfake Risk */}
                                    <div className={`p-4 rounded-2xl border-2 ${result.ai.isDeepfake
                                            ? "border-red-500/50 bg-red-500/10"
                                            : "border-green-500/50 bg-green-500/10"
                                        }`}>
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Deepfake Risk</span>
                                            <span className={`text-2xl font-black ${result.ai.isDeepfake ? "text-red-600" : "text-green-600"
                                                }`}>
                                                {result.ai.deepfakeScore}%
                                            </span>
                                        </div>
                                        <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all ${result.ai.isDeepfake
                                                        ? "bg-gradient-to-r from-red-500 to-orange-500"
                                                        : "bg-gradient-to-r from-green-500 to-emerald-500"
                                                    }`}
                                                style={{ width: `${result.ai.deepfakeScore}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Safety Score */}
                                    <div className={`p-4 rounded-2xl border-2 ${result.safety.safe
                                            ? "border-green-500/50 bg-green-500/10"
                                            : "border-red-500/50 bg-red-500/10"
                                        }`}>
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <Shield className="h-5 w-5 text-muted-foreground" />
                                                <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Content Safety</span>
                                            </div>
                                            <span className={`text-2xl font-black ${result.safety.safe ? "text-green-600" : "text-red-600"
                                                }`}>
                                                {result.safety.safetyScore}%
                                            </span>
                                        </div>
                                        {!result.safety.safe && (
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {result.safety.nsfw.detected && (
                                                    <span className="px-2 py-1 bg-red-500/20 text-red-600 text-xs font-bold rounded-full">NSFW</span>
                                                )}
                                                {result.safety.violence.detected && (
                                                    <span className="px-2 py-1 bg-red-500/20 text-red-600 text-xs font-bold rounded-full">Violence</span>
                                                )}
                                                {result.safety.weapons.detected && (
                                                    <span className="px-2 py-1 bg-red-500/20 text-red-600 text-xs font-bold rounded-full">Weapons</span>
                                                )}
                                                {result.safety.gore.detected && (
                                                    <span className="px-2 py-1 bg-red-500/20 text-red-600 text-xs font-bold rounded-full">Gore</span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3">
                                        <Button
                                            variant="outline"
                                            onClick={handleReset}
                                            className="flex-1 h-12 rounded-2xl border-2 border-border font-bold uppercase tracking-widest"
                                        >
                                            Scan Another
                                        </Button>
                                        <Button
                                            onClick={handleShare}
                                            className="flex-1 h-12 rounded-2xl bg-blue-600 hover:bg-blue-500 font-bold uppercase tracking-widest text-white"
                                        >
                                            <Share2 className="h-4 w-4 mr-2" />
                                            Share
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
