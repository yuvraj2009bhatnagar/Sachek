"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LoginDialog } from "./LoginDialog";
import { User, LogOut, Shield, Activity, Settings } from "lucide-react";

export function UserNav() {
    const { user, logout, loading } = useAuth();
    const [loginOpen, setLoginOpen] = useState(false);

    if (loading) {
        return <div className="h-10 w-24 bg-muted animate-pulse rounded-xl" />;
    }

    if (!user) {
        return (
            <>
                <Button
                    onClick={() => setLoginOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl px-6 shadow-md shadow-blue-500/20"
                >
                    Login / Sign Up
                </Button>
                <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
            </>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full border-2 border-blue-100 dark:border-blue-900 overflow-hidden hover:scale-105 transition-transform">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 rounded-2xl p-2 border border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1 p-2">
                        <p className="text-sm font-black leading-none">{user.name}</p>
                        <div className="flex items-center justify-between gap-4 mt-1">
                            <p className="text-[10px] leading-none text-muted-foreground font-medium truncate max-w-[120px]">
                                {user.email}
                            </p>
                            <div className="flex items-center gap-1 bg-blue-600/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                                <Shield className="h-2.5 w-2.5 text-blue-600" />
                                <span className="text-[10px] font-black text-blue-600">{user.truthScore || 0}</span>
                            </div>
                        </div>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border/50" />
                <DropdownMenuItem asChild className="rounded-xl cursor-pointer p-2.5 font-bold focus:bg-blue-50 dark:focus:bg-blue-900/20">
                    <Link href="/profile" className="flex items-center w-full">
                        <User className="mr-2 h-4 w-4 text-blue-500" />
                        <span>Profile Dashboard</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-xl cursor-pointer p-2.5 font-bold focus:bg-blue-50 dark:focus:bg-blue-900/20">
                    <Activity className="mr-2 h-4 w-4 text-purple-500" />
                    <span>My Activity</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-xl cursor-pointer p-2.5 font-bold focus:bg-blue-50 dark:focus:bg-blue-900/20">
                    <Settings className="mr-2 h-4 w-4 text-zinc-500" />
                    <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border/50" />
                <DropdownMenuItem
                    onClick={() => logout()}
                    className="rounded-xl cursor-pointer p-2.5 font-bold text-red-600 focus:bg-red-50 dark:focus:bg-red-900/20"
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
