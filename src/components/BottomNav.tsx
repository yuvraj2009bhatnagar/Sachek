"use client";

import * as React from "react";
import { Home, History, User, Shield, ChevronUp, Bot, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter, usePathname } from "next/navigation";

type Tab = "home" | "rectify" | "aiScan" | "history" | "profile";

export function BottomNav({
  activeTab,
  onTabChange,
  onShieldPress,
}: {
  activeTab: Tab;
  onTabChange: (t: Tab) => void;
  onShieldPress: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const handleTabClick = (t: Tab) => {
    if (t === "profile") {
      router.push("/profile");
    } else if (t === "home" && pathname !== "/") {
      router.push("/");
    } else if (t === "history") {
      router.push("/chat");
    } else if (t === "aiScan") {
      router.push("/ai-scan");
    }
    onTabChange(t);
  };

  return (
    <div className="fixed inset-x-0 bottom-6 z-50">
      <div className="mx-auto max-w-lg px-6">
        <div className="relative glass-morphism rounded-[2.5rem] p-2 border-border/50 shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <div className="grid grid-cols-6 items-center gap-1">
            <button
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 rounded-3xl py-3 transition-all duration-300 group relative",
                activeTab === "home" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
              onClick={() => handleTabClick("home")}
              type="button"
            >
              <Home className={cn("h-5 w-5 transition-all duration-500", activeTab === "home" ? "scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" : "group-hover:scale-110")} />
              <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Safe</span>
              {activeTab === "home" && <div className="absolute bottom-1 w-1 h-1 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,1)]" />}
            </button>

            <button
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 rounded-3xl py-3 transition-all duration-300 group relative",
                activeTab === "rectify" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
              onClick={() => handleTabClick("rectify")}
              type="button"
            >
              <Pencil className={cn("h-5 w-5 transition-all duration-500", activeTab === "rectify" ? "scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" : "group-hover:scale-110")} />
              <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Rectify</span>
              {activeTab === "rectify" && <div className="absolute bottom-1 w-1 h-1 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,1)]" />}
            </button>

            <button
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 rounded-3xl py-3 transition-all duration-300 group relative",
                activeTab === "aiScan" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
              onClick={() => handleTabClick("aiScan")}
              type="button"
            >
              <Bot className={cn("h-5 w-5 transition-all duration-500", activeTab === "aiScan" ? "scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" : "group-hover:scale-110")} />
              <span className="text-[10px] font-bold uppercase tracking-widest leading-none">AI Scan</span>
              {activeTab === "aiScan" && <div className="absolute bottom-1 w-1 h-1 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,1)]" />}
            </button>

            <button
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 rounded-3xl py-3 transition-all duration-300 group relative",
                activeTab === "history" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
              onClick={() => handleTabClick("history")}
              type="button"
            >
              <History className={cn("h-5 w-5 transition-all duration-500", activeTab === "history" ? "scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" : "group-hover:scale-110")} />
              <span className="text-[10px] font-semibold uppercase tracking-widest leading-none">Logs</span>
              {activeTab === "history" && <div className="absolute bottom-1 w-1 h-1 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,1)]" />}
            </button>

            <button
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 rounded-3xl py-3 transition-all duration-300 group relative",
                activeTab === "profile" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
              onClick={() => handleTabClick("profile")}
              type="button"
            >
              <User className={cn("h-5 w-5 transition-all duration-500", activeTab === "profile" ? "scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" : "group-hover:scale-110")} />
              <span className="text-[10px] font-bold uppercase tracking-widest leading-none">User</span>
              {activeTab === "profile" && <div className="absolute bottom-1 w-1 h-1 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,1)]" />}
            </button>

            {/* Verification Trigger - Moved to extreme right */}
            <div className="flex items-center justify-center relative -mt-8">
              <button
                type="button"
                onClick={onShieldPress}
                className="flex flex-col items-center justify-center w-16 h-16 rounded-full bg-blue-600 hover:bg-blue-500 text-white shadow-[0_10px_30px_rgba(59,130,246,0.4)] transition-all duration-500 hover:scale-110 hover:-translate-y-2 border-4 border-background group"
                aria-label="Open verifier"
              >
                <div className="relative">
                  <Shield className="h-7 w-7 transition-all duration-500 group-hover:rotate-12" />
                  <ChevronUp className="absolute -top-1 -right-2 h-4 w-4 animate-bounce" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

