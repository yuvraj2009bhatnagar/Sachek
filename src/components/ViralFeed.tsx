"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink, ShieldCheck, AlertTriangle, Info, Share2, Sparkles, ChevronUp } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Verifier } from "@/components/Verifier";

export function ViralFeed({
  countries,
  languages,
  refreshTrigger = 0,
}: {
  countries?: string;
  languages?: string;
  refreshTrigger?: number;
}) {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifications, setVerifications] = useState<Record<string, any>>({});
  const [verifyingUrls, setVerifyingUrls] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(6);
  const [verifierOpen, setVerifierOpen] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState<string>("");

  const loadNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (countries) qs.set("countries", countries);
      if (languages) qs.set("languages", languages);
      const res = await fetch(`/api/news${qs.toString() ? `?${qs.toString()}` : ""}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to load news");
      setNews(data.articles || []);
    } catch (e: any) {
      setNews([]);
      setError(e?.message || "Failed to load news");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
    setVisibleCount(6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countries, languages, refreshTrigger]);

  // Hydrate from cache on mount
  useEffect(() => {
    const hydrate = () => {
      const keys = Object.keys(window.localStorage);
      const cached: Record<string, any> = {};
      for (const k of keys) {
        if (k.startsWith("sachek.feed.verify.")) {
          try {
            const url = k.replace("sachek.feed.verify.", "");
            const raw = window.localStorage.getItem(k);
            if (raw) cached[url] = JSON.parse(raw);
          } catch { /* ignore */ }
        }
      }
      if (Object.keys(cached).length) {
        setVerifications((prev) => ({ ...prev, ...cached }));
      }
    };
    hydrate();
  }, []);

  const handleVerify = async (url: string) => {
    if (!url) return;
    setSelectedUrl(url);
    setVerifierOpen(true);
  };

  const handleShare = async (article: any, verdict?: any) => {
    const url = article.link || article.url;
    const title = article.title;
    let text = `Check out this news on Sachek: ${title}`;

    if (verdict) {
      text = `📰 ${title}\n\n🔍 Sachek Verdict: ${verdict.verdict}\n${verdict.confidenceScore ? `📊 Confidence: ${verdict.confidenceScore}%` : ''}\n${verdict.explanation ? `\n💡 ${verdict.explanation.slice(0, 100)}...` : ''}`;
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: verdict ? `Sachek Verdict: ${verdict.verdict}` : title,
          text,
          url,
        });
      } catch (e) {
        // user cancelled or error
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${text}\n\n🔗 ${url}`);
        toast.success("Verdict copied to clipboard!");
      } catch (e) {
        toast.error("Failed to copy.");
      }
    }
  };

  const badgeFor = (verdict?: string, url?: string) => {
    const isVerifying = url ? verifyingUrls[url] : false;

    if (isVerifying) {
      return { cls: "bg-primary text-primary-foreground border-none backdrop-blur-md", icon: <Loader2 className="h-3 w-3 mr-1 animate-spin" />, label: "Analyzing..." };
    }
    if (!verdict) {
      return null;
    }
    const v = verdict.toLowerCase();
    if (v.includes("true") && !v.includes("part")) {
      return { cls: "bg-green-500/90 text-white border-none backdrop-blur-md", icon: <ShieldCheck className="h-3 w-3 mr-1" />, label: "Verified True" };
    }
    if (v.includes("fake") || v.includes("false")) {
      return { cls: "bg-red-500/90 text-white border-none backdrop-blur-md", icon: <AlertTriangle className="h-3 w-3 mr-1" />, label: "Fake Alert" };
    }
    if (v.includes("misleading") || v.includes("part")) {
      return { cls: "bg-yellow-500/90 text-white border-none backdrop-blur-md", icon: <Info className="h-3 w-3 mr-1" />, label: verdict || "Misleading" };
    }
    return { cls: "bg-zinc-700/80 text-white border-none backdrop-blur-md", icon: <Info className="h-3 w-3 mr-1" />, label: "Unverified" };
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-border bg-card p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-foreground">Couldn’t load Viral Today</p>
            <p className="text-sm text-muted-foreground mt-1">{error}</p>
            <p className="text-xs text-muted-foreground mt-2">
              If you’re running locally, make sure <code className="font-mono">NEWS_API_KEY</code> is set in your <code className="font-mono">.env</code>.
            </p>
          </div>
          <Button onClick={loadNews} className="rounded-xl bg-primary hover:bg-primary/90 font-bold">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!news.length) {
    return (
      <div className="rounded-3xl border border-border bg-card p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-foreground">No articles returned</p>
            <p className="text-sm text-muted-foreground mt-1">
              The provider returned 0 results for the current filters. Try refreshing.
            </p>
          </div>
          <Button onClick={loadNews} variant="outline" className="rounded-xl border-2 font-bold border-border hover:bg-muted">
            Refresh
          </Button>
        </div>
      </div>
    );
  }


  const handleVerified = (result: any, meta: { inputType: string; inputPreview: string }) => {
    // Save verification result
    setVerifications((prev) => ({ ...prev, [selectedUrl]: result }));
    try {
      window.localStorage.setItem(`sachek.feed.verify.${selectedUrl}`, JSON.stringify(result));
    } catch { /* ignore */ }

    toast.success("Verification complete!");
  };

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {news.slice(0, visibleCount).map((article, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.8 }}
          >
            <Card className="h-full flex flex-col group relative glass-morphism border-border overflow-hidden transition-all duration-500 hover:border-blue-500/30 hover:shadow-[0_20px_50px_rgba(59,130,246,0.1)] rounded-[2.5rem]">
              {/* Card top section with image and badges */}
              <div className="relative h-56 overflow-hidden">
                <img
                  src={article.image_url || article.urlToImage || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1000&auto=format&fit=crop"}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-60" />

                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {(() => {
                    const url = (article.link || article.url) as string | undefined;
                    const v = url ? verifications[url] : null;
                    const verdict = v?.verdict;
                    const b = badgeFor(verdict, url);
                    // Only show badge if verifying or has a verdict
                    if (!b) return null;
                    return (
                      <Badge className={cn(b.cls, "text-[10px] font-bold uppercase tracking-widest px-3 py-1 shadow-xl")}>
                        {b.icon}
                        {b.label}
                      </Badge>
                    );
                  })()}
                </div>
              </div>

              <CardHeader className="relative -mt-8 pt-4 pb-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-1 w-8 bg-blue-600 rounded-full" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    {article.source_id || article.source?.name || "Global Feed"}
                  </span>
                </div>
                <CardTitle className="text-xl font-bold tracking-tight leading-[1.1] text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-3">
                  {article.title}
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 pt-0">
                <p className="text-sm text-muted-foreground font-medium line-clamp-3 leading-relaxed">
                  {article.description}
                </p>
              </CardContent>

              <CardFooter className="pt-4 border-t border-border flex gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-12 rounded-2xl glass-morphism border-border font-bold text-[10px] uppercase tracking-widest gap-2 hover:bg-muted text-muted-foreground"
                  asChild
                >
                  <a href={article.link || article.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" /> Source
                  </a>
                </Button>

                <Button
                  variant="default"
                  size="sm"
                  className="flex-1 h-12 rounded-2xl bg-blue-600 hover:bg-blue-500 font-bold text-[10px] uppercase tracking-widest gap-2 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
                  onClick={() => handleVerify((article.link || article.url) as string)}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Verify
                </Button>

                {verifications[(article.link || article.url) as string] && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-12 w-12 rounded-2xl glass-morphism border-border hover:bg-muted active:scale-95 transition-all"
                    onClick={() => handleShare(article, verifications[(article.link || article.url) as string])}
                  >
                    <Share2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                )}
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>

      {visibleCount < news.length && (
        <div className="flex justify-center pb-8">
          <Button
            variant="outline"
            onClick={() => setVisibleCount((prev) => prev + 6)}
            className="rounded-2xl px-12 py-6 border-2 font-black text-lg hover:scale-105 transition-all shadow-xl shadow-primary/5 bg-background/50 backdrop-blur group border-border"
          >
            Load More News
            <ChevronUp className="ml-2 h-5 w-5 transform rotate-180 group-hover:translate-y-1 transition-transform" />
          </Button>
        </div>
      )}

      {/* Verifier Modal */}
      {verifierOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <Verifier
              initialInput={selectedUrl}
              onClose={() => setVerifierOpen(false)}
              onVerified={handleVerified}
            />
          </div>
        </div>
      )}
    </div>
  );
}
