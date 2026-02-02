"use client";

import React, { useState, useEffect } from "react";
import { Verifier } from "@/components/Verifier";
import { ChatSidebar } from "@/components/ChatSidebar";
import { ShieldCheck, ArrowLeft, Menu } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, addDoc, collection } from "firebase/firestore";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function ChatPage() {
    const { user } = useAuth();
    const [currentChatId, setCurrentChatId] = useState<string | undefined>(undefined);
    const [initialInput, setInitialInput] = useState("");
    const [initialResult, setInitialResult] = useState<any>(null);
    const [initialChatHistory, setInitialChatHistory] = useState<any[]>([]);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const loadChat = async (chatId: string) => {
        if (!user) return;
        try {
            const chatDoc = await getDoc(doc(db, "chats", chatId));
            if (chatDoc.exists()) {
                const data = chatDoc.data();
                setInitialInput(data.initialInput || "");
                setInitialResult(data.result || null);
                setInitialChatHistory(data.chatHistory || []);
                setCurrentChatId(chatId);
                setMobileMenuOpen(false);
            }
        } catch (e) {
            console.error("Failed to load chat:", e);
        }
    };

    const handleNewChat = () => {
        setCurrentChatId(undefined);
        setInitialInput("");
        setInitialResult(null);
        setInitialChatHistory([]);
        setMobileMenuOpen(false);
    };

    const handleVerified = async (result: any, meta: { inputType: string; inputPreview: string }) => {
        if (!user) return;

        // If it's a new chat, create it in Firestore
        if (!currentChatId) {
            try {
                const newChatRef = await addDoc(collection(db, "chats"), {
                    userId: user.uid,
                    title: meta.inputPreview.slice(0, 50) || "New Verification",
                    createdAt: Date.now(),
                    initialInput: typeof meta.inputPreview === 'string' ? meta.inputPreview : "",
                    verdict: result.verdict,
                    lastMessage: result.explanation.slice(0, 100),
                    result: result // Store full result
                });
                setCurrentChatId(newChatRef.id);
            } catch (e) {
                console.error("Failed to save new chat:", e);
            }
        }
    };

    const handleChatUpdated = async (chatId: string, messages: any[]) => {
        if (!user) return;
        try {
            await setDoc(doc(db, "chats", chatId), {
                chatHistory: messages,
                lastMessage: messages[messages.length - 1]?.content.slice(0, 100),
                updatedAt: Date.now()
            }, { merge: true });
        } catch (e) {
            console.error("Failed to update chat history:", e);
        }
    };

    return (
        <div className="h-screen bg-background text-foreground flex overflow-hidden">
            {/* Sidebar (Desktop) */}
            <ChatSidebar
                currentChatId={currentChatId}
                onSelectChat={loadChat}
                onNewChat={handleNewChat}
            />

            <div className="flex-1 flex flex-col h-full w-full">
                {/* Header */}
                <header className="border-b border-border bg-card/50 backdrop-blur-md p-4 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon" className="md:hidden">
                                    <Menu className="h-5 w-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="p-0 w-72">
                                <ChatSidebar
                                    currentChatId={currentChatId}
                                    onSelectChat={loadChat}
                                    onNewChat={handleNewChat}
                                />
                            </SheetContent>
                        </Sheet>

                        <Link href="/">
                            <Button variant="ghost" size="icon" className="rounded-full">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="h-6 w-6 text-primary" />
                            <h1 className="text-xl font-bold tracking-tight hidden sm:block">Sachek Chat</h1>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 p-4 md:p-6 overflow-hidden flex flex-col relative">
                    {/* Verifier Component in Full Page Mode */}
                    <div className="flex-1 h-full w-full max-w-5xl mx-auto">
                        <Verifier
                            key={currentChatId || "new"} // Force reset on chat change
                            isInline={true}
                            hideHeader={true}
                            initialInput={initialInput}
                            initialResult={initialResult}
                            initialChatHistory={initialChatHistory}
                            chatId={currentChatId}
                            onVerified={handleVerified}
                            onChatUpdated={handleChatUpdated}
                        />
                    </div>
                </main>
            </div>
        </div>
    );
}
