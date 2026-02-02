"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, where, orderBy, onSnapshot, limit, deleteDoc, doc as firestoreDoc } from "firebase/firestore";
import { MessageSquare, Clock, Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";

export interface ChatSession {
    id: string;
    title: string;
    createdAt: number;
    lastMessage: string;
}

interface ChatSidebarProps {
    currentChatId?: string;
    onSelectChat: (chatId: string) => void;
    onNewChat: () => void;
}

export function ChatSidebar({ currentChatId, onSelectChat, onNewChat }: ChatSidebarProps) {
    const { user } = useAuth();
    const [chats, setChats] = useState<ChatSession[]>([]);
    const [loading, setLoading] = useState(true);

    const handleDeleteChat = async (e: React.MouseEvent, chatId: string) => {
        e.stopPropagation();
        if (!confirm("Delete this verification log?")) return;
        try {
            await deleteDoc(firestoreDoc(db, "chats", chatId));
        } catch (e) {
            console.error("Failed to delete chat:", e);
        }
    };

    useEffect(() => {
        if (!user) {
            setChats([]);
            setLoading(false);
            return;
        }

        // Safety check for DB
        if (!db || typeof db.collection !== 'function' && !db.type /* check our mock prop */ && !db._app /* check real firebase instance */) {
            // In v9 modular SDK, db is an object. We check if it looks valid.
            // Our mock db has { type: 'mock' }.
            if (db.type === 'mock') {
                console.warn("Using mock DB, no history available.");
                setChats([]);
                setLoading(false);
                return;
            }
        }

        try {
            const q = query(
                collection(db, "chats"),
                where("userId", "==", user.uid),
                orderBy("createdAt", "desc"),
                limit(50)
            );

            const unsubscribe = onSnapshot(q, (snapshot) => {
                const chatData = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as ChatSession[];
                setChats(chatData);
                setLoading(false);
            }, (error) => {
                console.error("Chat history fetch failed:", error);
                setLoading(false);
            });

            return () => unsubscribe();
        } catch (e) {
            console.error("Error setting up chat listener:", e);
            setLoading(false);
        }
    }, [user]);


    return (
        <aside className="w-80 h-full border-r border-border bg-card/30 backdrop-blur-3xl flex-col hidden md:flex shrink-0">
            <div className="p-6 border-b border-border">
                <Button
                    onClick={onNewChat}
                    className="w-full justify-center gap-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl h-12 font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all active:scale-95 group"
                >
                    <Plus className="h-5 w-5 group-hover:rotate-90 transition-transform" />
                    New Logic
                </Button>
            </div>

            <ScrollArea className="flex-1 px-3">
                <div className="py-6 space-y-2">
                    <div className="px-3 mb-4">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">Verification Logs</span>
                    </div>
                    {!user ? (
                        <div className="text-center p-12 space-y-4 opacity-50">
                            <MessageSquare className="h-10 w-10 mx-auto text-blue-400" />
                            <p className="text-[10px] font-bold uppercase tracking-wider">Login to save history</p>
                        </div>
                    ) : loading ? (
                        <div className="flex flex-col items-center justify-center p-12 space-y-4 opacity-50">
                            <Loader2 className="h-6 w-6 animate-spin text-blue-400" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Syncing History...</span>
                        </div>
                    ) : chats.length === 0 ? (
                        <div className="text-center p-12 space-y-4 opacity-30">
                            <MessageSquare className="h-10 w-10 mx-auto text-blue-400" />
                            <p className="text-[10px] font-bold uppercase tracking-wider">Storage Empty</p>
                        </div>
                    ) : (
                        chats.map((chat) => (
                            <button
                                key={chat.id}
                                onClick={() => onSelectChat(chat.id)}
                                className={`w-full text-left p-4 rounded-2xl text-sm transition-all group relative overflow-hidden border
                                    ${currentChatId === chat.id
                                        ? "bg-primary/10 border-primary/50 shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                                        : "hover:bg-muted border-transparent hover:border-border"}`}
                            >
                                <div className={`font-bold uppercase tracking-tight truncate pr-4 ${currentChatId === chat.id ? "text-primary" : "text-foreground/80"}`}>
                                    {chat.title || "Untitled Fragment"}
                                </div>
                                <div className="text-[10px] mt-2 flex items-center justify-between">
                                    <div className="flex items-center gap-2 font-bold text-muted-foreground/60 group-hover:text-muted-foreground transition-colors">
                                        <Clock className="h-3 w-3" />
                                        {formatDistanceToNow(chat.createdAt, { addSuffix: true })}
                                    </div>
                                    <button
                                        onClick={(e) => handleDeleteChat(e, chat.id)}
                                        className="p-1.5 rounded-lg hover:bg-rose-500/10 text-muted-foreground/0 group-hover:text-rose-500/50 hover:text-rose-500 transition-all"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                                {currentChatId === chat.id && (
                                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-primary shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                                )}
                            </button>
                        ))
                    )}
                </div>
            </ScrollArea>
        </aside>
    );
}
