"use client";

import React, { useState, useEffect } from "react";
import { Search, Send, FileText, Image as ImageIcon, Link as LinkIcon, X, Loader2, ExternalLink, AlertTriangle, CheckCircle, Info, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export function FloatingVerifier() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [input, setInput] = useState("");
  const [activeTab, setActiveTab] = useState("text");
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [selectionPosition, setSelectionPosition] = useState<{ x: number, y: number } | null>(null);

  useEffect(() => {
    const handleMouseUp = () => {
      const selection = window.getSelection();
      const selectedText = selection?.toString().trim();
      
      if (selectedText && selectedText.length > 5) {
        const range = selection?.getRangeAt(0);
        const rect = range?.getBoundingClientRect();
        if (rect) {
          setSelectionPosition({
            x: rect.left + rect.width / 2,
            y: rect.top + window.scrollY - 40
          });
          setInput(selectedText);
          setActiveTab("text");
        }
      } else {
        // Only clear if we're not currently open or loading
        if (!isOpen && !loading) {
          setSelectionPosition(null);
        }
      }
    };

    document.addEventListener("mouseup", handleMouseUp);
    return () => document.removeEventListener("mouseup", handleMouseUp);
  }, [isOpen, loading]);

  const handleVerify = async (manualInput?: string) => {
    const verifyInput = manualInput || ((activeTab === "image" || activeTab === "meme") ? (base64Image || input) : input);
    if (!verifyInput) return;
    
    setLoading(true);
    setResult(null);
    setIsOpen(true);
    setSelectionPosition(null);

    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          input: verifyInput, 
          type: activeTab 
        }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (error: any) {
      toast.error(error.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (verdict: string) => {
    switch (verdict) {
      case "True": return "text-green-600 border-green-200 bg-green-50";
      case "Partly True": return "text-yellow-600 border-yellow-200 bg-yellow-50";
      case "Misleading": return "text-orange-600 border-orange-200 bg-orange-50";
      case "Fake": 
      case "False": return "text-red-600 border-red-200 bg-red-50";
      default: return "text-zinc-600 border-zinc-200 bg-zinc-50";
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

  return (
    <>
      {/* Floating Selection Tooltip */}
      <AnimatePresence>
        {selectionPosition && !isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            style={{ 
              position: 'absolute', 
              left: selectionPosition.x, 
              top: selectionPosition.y,
              zIndex: 1000,
              transform: 'translateX(-50%)'
            }}
          >
            <Button 
              size="sm" 
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full shadow-lg h-9 px-4 gap-2 border-2 border-white"
              onClick={() => handleVerify(input)}
            >
              <ShieldCheck className="h-4 w-4" />
              Check Truth
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-8 right-8 z-50">
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="h-16 w-16 rounded-full bg-indigo-600 shadow-xl hover:bg-indigo-700 transition-all active:scale-90"
        >
          {isOpen ? <X className="h-8 w-8 text-white" /> : <Search className="h-8 w-8 text-white" />}
        </Button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-28 right-8 z-50 w-full max-w-md"
          >
            <Card className="shadow-2xl border-2 border-indigo-100 backdrop-blur-sm bg-white/95 overflow-hidden">
              <CardHeader className="pb-4 bg-indigo-600 text-white">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <span className="bg-white text-indigo-600 p-1 rounded-lg">S</span>
                  Sachek Verifier
                </CardTitle>
                <CardDescription className="text-indigo-100">AI-Powered Reality Check</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                {!result ? (
                  <Tabs defaultValue="text" value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid grid-cols-4 w-full h-12">
                      <TabsTrigger value="text"><FileText className="h-4 w-4" /></TabsTrigger>
                      <TabsTrigger value="link"><LinkIcon className="h-4 w-4" /></TabsTrigger>
                      <TabsTrigger value="image"><ImageIcon className="h-4 w-4" /></TabsTrigger>
                      <TabsTrigger value="meme"><span className="text-xs font-bold">MEME</span></TabsTrigger>
                    </TabsList>
                    <div className="mt-4">
                      {(activeTab === "image" || activeTab === "meme") ? (
                        <div className="space-y-4">
                          <div 
                            className="border-2 border-dashed border-zinc-200 rounded-2xl p-8 text-center hover:border-indigo-400 transition-colors cursor-pointer bg-zinc-50/50"
                            onClick={() => document.getElementById('file-upload')?.click()}
                          >
                            <input 
                              id="file-upload"
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => setBase64Image(reader.result as string);
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                            {base64Image ? (
                              <img src={base64Image} alt="Upload preview" className="max-h-32 mx-auto rounded-lg shadow-sm" />
                            ) : (
                              <div className="space-y-2">
                                <div className="bg-white p-2 rounded-xl w-fit mx-auto shadow-sm">
                                  <ImageIcon className="h-6 w-6 text-zinc-400" />
                                </div>
                                <p className="text-sm font-medium text-zinc-500">Click to upload image</p>
                              </div>
                            )}
                          </div>
                          <textarea
                            className="w-full h-20 p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none transition-all text-sm"
                            placeholder="Or paste image URL/description..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                          />
                        </div>
                      ) : (
                        <textarea
                          className="w-full h-32 p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none transition-all"
                          placeholder={`Paste ${activeTab} content here...`}
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                        />
                      )}
                    </div>
                  </Tabs>
                ) : (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                    <div className={`p-4 rounded-xl border-2 ${getStatusColor(result.verdict)}`}>
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(result.verdict)}
                          <span className="font-black text-xl tracking-tight">{result.verdict}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-black">{result.confidence_score}%</span>
                          <p className="text-[10px] font-bold uppercase opacity-60">Truth Score</p>
                        </div>
                      </div>
                      
                      {/* Score Breakdown */}
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        <div className="bg-white/40 p-2 rounded-lg text-[10px]">
                          <p className="uppercase font-bold opacity-60">Fact-Check (50%)</p>
                          <p className="text-sm font-black">{result.fact_check?.score_contribution}%</p>
                        </div>
                        <div className="bg-white/40 p-2 rounded-lg text-[10px]">
                          <p className="uppercase font-bold opacity-60">Absurdity (50%)</p>
                          <p className="text-sm font-black">{result.linguisticAnalysis?.score_contribution}%</p>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full h-2 bg-black/5 rounded-full mb-4 overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${result.confidence_score}%` }}
                          className={`h-full ${
                            result.confidence_score > 70 ? 'bg-green-500' : 
                            result.confidence_score > 40 ? 'bg-orange-400' : 'bg-red-500'
                          }`}
                        />
                      </div>

                      <p className="text-sm font-semibold leading-snug">{result.explanation}</p>
                    </div>

                    <div className="text-sm prose prose-zinc max-w-none bg-zinc-50 p-3 rounded-lg border border-zinc-100">
                      <p className="font-medium" dangerouslySetInnerHTML={{ __html: result.marked_text?.replace(/~~(.*?)~~/g, '<del class="bg-red-100 text-red-900 px-1 rounded">$1</del>') }} />
                    </div>

                    {result.sources?.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Verified Sources</span>
                        <div className="grid grid-cols-1 gap-2">
                          {result.sources.map((source: string, i: number) => (
                            <a
                              key={i}
                              href={source}
                              target="_blank"
                              className="text-xs bg-white border border-zinc-100 hover:border-indigo-300 p-2 rounded-xl flex items-center justify-between group transition-all"
                            >
                              <span className="truncate flex-1 font-medium text-zinc-600">
                                {source.includes('pib.gov.in') ? '🇮🇳 PIB Fact Check' : source.replace('https://', '').split('/')[0]}
                              </span>
                              <ExternalLink className="h-3 w-3 text-zinc-400 group-hover:text-indigo-600 ml-2 flex-shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex gap-2 pb-6">
                {result ? (
                  <Button variant="outline" className="w-full rounded-xl border-2 h-12 font-bold" onClick={() => {
                    setResult(null);
                    setInput("");
                    setBase64Image(null);
                  }}>
                    Verify Another
                  </Button>
                ) : (
                    <Button
                      onClick={() => handleVerify()}
                      disabled={loading || (!input && !base64Image)}
                      className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 h-12 font-bold shadow-lg shadow-indigo-200"
                    >
                    {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Send className="h-5 w-5 mr-2" />}
                    {loading ? "Analyzing..." : "Check Truth"}
                  </Button>
                )}
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
