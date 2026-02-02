"use client";

import * as React from "react";
import { ExternalLink, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

export type VerificationHistoryItem = {
  id: string;
  createdAt: number;
  inputType: string;
  verdict: string;
  confidenceScore?: number;
  explanation?: string;
  sources?: string[];
  markedText?: string;
};

export function HistoryDrawer({
  open,
  onOpenChange,
  items,
  onClear,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: VerificationHistoryItem[];
  onClear: () => void;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[85vh] bg-background border-border">
        <DrawerHeader className="border-b border-border pb-6">
          <DrawerTitle className="text-2xl font-black uppercase tracking-widest text-foreground">Verification Logs</DrawerTitle>
          <DrawerDescription className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em]">Archived Reality Nodes</DrawerDescription>
        </DrawerHeader>

        <div className="px-6 pb-6 overflow-y-auto mt-6">
          {items.length === 0 ? (
            <div className="rounded-[2.5rem] glass-morphism border-border p-10 text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground/40">Empty Trace History</p>
            </div>
          ) : (
            <div className="space-y-6">
              {items.map((it) => (
                <div key={it.id} className="rounded-[2.5rem] glass-morphism border-border p-6 relative overflow-hidden group hover:border-blue-500/30 transition-all">
                  <div className="flex items-start justify-between gap-4 relative z-10">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                          {new Date(it.createdAt).toLocaleDateString()} • {new Date(it.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <div className="h-1 w-1 rounded-full bg-border" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                          {it.inputType}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-4 mb-3">
                        <span className={cn(
                          "text-3xl font-black tracking-tighter",
                          it.verdict.toLowerCase().includes("true") ? "text-emerald-600 dark:text-green-400" :
                            it.verdict.toLowerCase().includes("false") || it.verdict.toLowerCase().includes("fake") ? "text-red-600 dark:text-red-400" :
                              "text-blue-600 dark:text-blue-400"
                        )}>
                          {it.verdict}
                        </span>
                        {typeof it.confidenceScore === "number" && (
                          <div className="flex flex-col">
                            <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">Confidence</span>
                            <span className="text-sm font-bold text-foreground/60">{it.confidenceScore}%</span>
                          </div>
                        )}
                      </div>

                      {it.explanation && (
                        <p className="text-sm text-muted-foreground font-medium line-clamp-2 mb-4 leading-relaxed italic">
                          "{it.explanation}"
                        </p>
                      )}

                      {it.sources && it.sources.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {it.sources.slice(0, 2).map((s, idx) => (
                            <a
                              key={idx}
                              href={s}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] glass-morphism border-border hover:border-blue-500/30 px-3 py-1.5 rounded-full flex items-center gap-2 group transition-all text-muted-foreground hover:text-foreground"
                            >
                              <span className="truncate max-w-[120px] font-bold uppercase tracking-tighter">
                                {s.replace("https://", "").split("/")[0]}
                              </span>
                              <ExternalLink className="h-3 w-3 opacity-50 group-hover:opacity-100" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <DrawerFooter className="border-t border-border p-6">
          <Button
            variant="outline"
            className="rounded-2xl h-14 border-border glass-morphism font-bold uppercase tracking-widest text-[10px] hover:bg-red-500/10 hover:border-red-500/50 hover:text-red-600 dark:hover:text-red-400 transition-all text-muted-foreground"
            onClick={onClear}
            disabled={items.length === 0}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Purge History Nodes
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

