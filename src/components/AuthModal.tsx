"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Mail, Lock, User, Key, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface AuthModalProps {
    defaultMode?: "login" | "signup";
    trigger?: React.ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function AuthModal({ defaultMode = "login", trigger, open, onOpenChange }: AuthModalProps) {
    const { login, emailLogin, emailSignUp, resetPassword } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [mode, setMode] = useState<"login" | "signup" | "reset">(defaultMode);

    // Form states
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        try {
            await login();
            toast.success("Welcome back!");
            onOpenChange?.(false);
            router.push("/profile");
        } catch (error: any) {
            console.error("Google Login Error:", error);
            toast.error(error.message || "Failed to sign in with Google");
        } finally {
            setIsLoading(false);
        }
    };

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (mode === "login") {
                await emailLogin(email, password);
                toast.success("Signed in successfully!");
            } else if (mode === "signup") {
                if (!name) throw new Error("Please enter your name");
                await emailSignUp(email, password, name);
                toast.success("Account created successfully!");
            } else if (mode === "reset") {
                await resetPassword(email);
                toast.success("Password reset email sent!");
                setMode("login");
            }
            onOpenChange?.(false);
            if (mode !== "reset") {
                router.push("/profile");
            }
        } catch (error: any) {
            console.error("Email Auth Error:", error);
            let msg = error.message || "Authentication failed";
            if (error.code === 'auth/operation-not-allowed') {
                msg = "Email/Password sign-in is not enabled in Firebase Console.";
            } else if (error.code === 'auth/invalid-api-key') {
                msg = "Invalid Firebase API Key. Please check your .env file.";
            }
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
            <DialogContent className="sm:max-w-[400px] bg-background border-border text-foreground p-0 overflow-hidden rounded-3xl">
                <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                    <ShieldCheck className="h-32 w-32" />
                </div>

                <div className="p-8 pb-4">
                    <DialogHeader className="mb-6">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="bg-primary p-1.5 rounded-lg">
                                <Sparkles className="h-5 w-5 text-white" />
                            </div>
                            <DialogTitle className="text-2xl font-bold tracking-tight text-foreground">
                                {mode === "reset" ? "Reset Password" : mode === "login" ? "Welcome Back" : "Join Sachek"}
                            </DialogTitle>
                        </div>
                        <DialogDescription className="text-muted-foreground font-medium">
                            {mode === "reset"
                                ? "Enter your email to receive a recovery link."
                                : "The global platform for AI Truth Intelligence."}
                        </DialogDescription>
                    </DialogHeader>

                    {mode !== "reset" ? (
                        <div className="space-y-6">
                            <Button
                                variant="outline"
                                className="w-full h-12 rounded-xl bg-muted/50 border-border hover:bg-muted text-foreground font-bold transition-all flex gap-3"
                                onClick={handleGoogleLogin}
                                disabled={isLoading}
                            >
                                <svg className="h-5 w-5" viewBox="0 0 24 24">
                                    <path
                                        fill="currentColor"
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    />
                                    <path
                                        fill="currentColor"
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    />
                                    <path
                                        fill="currentColor"
                                        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z"
                                    />
                                    <path
                                        fill="currentColor"
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                    />
                                </svg>
                                Continue with Google
                            </Button>

                            <div className="relative flex items-center py-2">
                                <div className="flex-grow border-t border-border"></div>
                                <span className="flex-shrink mx-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">or</span>
                                <div className="flex-grow border-t border-border"></div>
                            </div>

                            <form onSubmit={handleEmailAuth} className="space-y-4">
                                {mode === "signup" && (
                                    <div className="space-y-2">
                                        <Label htmlFor="name" className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">Full Name</Label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                id="name"
                                                placeholder="Enter your name"
                                                className="h-12 bg-muted/30 border-border rounded-xl pl-10 focus:ring-primary focus:border-primary border-2 transition-all"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                required={mode === "signup"}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">Email Address</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="you@example.com"
                                            className="h-12 bg-muted/30 border-border rounded-xl pl-10 focus:ring-primary focus:border-primary border-2 transition-all"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between items-center px-1">
                                        <Label htmlFor="password" className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Password</Label>
                                        {mode === "login" && (
                                            <button
                                                type="button"
                                                onClick={() => setMode("reset")}
                                                className="text-[10px] font-bold text-primary hover:underline uppercase tracking-widest"
                                            >
                                                Forgot?
                                            </button>
                                        )}
                                    </div>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="password"
                                            type="password"
                                            placeholder="••••••••"
                                            className="h-12 bg-muted/30 border-border rounded-xl pl-10 focus:ring-primary focus:border-primary border-2 transition-all"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/20 transition-all mt-4"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            {mode === "login" ? "Sign In" : "Create Account"}
                                            <ArrowRight className="h-4 w-4" />
                                        </div>
                                    )}
                                </Button>
                            </form>
                        </div>
                    ) : (
                        <form onSubmit={handleEmailAuth} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="reset-email" className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Email Address</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                    <Input
                                        id="reset-email"
                                        type="email"
                                        placeholder="you@example.com"
                                        className="h-12 bg-white/5 border-slate-800 rounded-xl pl-10 focus:ring-primary focus:border-primary border-2 transition-all"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-black transition-all"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    "Send Recovery Link"
                                )}
                            </Button>

                            <button
                                type="button"
                                onClick={() => setMode("login")}
                                className="w-full text-xs font-bold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest"
                            >
                                Back to login
                            </button>
                        </form>
                    )}
                </div>

                <div className="p-8 pt-0 bg-muted/30 border-t border-border text-center">
                    <p className="text-sm text-muted-foreground font-medium">
                        {mode === "login" ? "Don't have an account?" : "Already have an account?"}
                        <button
                            type="button"
                            onClick={() => setMode(mode === "login" ? "signup" : "login")}
                            className="ml-2 text-primary font-bold hover:underline"
                        >
                            {mode === "login" ? "Sign Up" : "Sign In"}
                        </button>
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    );
}
