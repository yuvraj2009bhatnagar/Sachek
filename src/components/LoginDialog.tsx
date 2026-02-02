"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Shield, Loader2, Mail, Lock, UserPlus, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const { login, emailLogin } = useAuth();
    const [isAuthenticating, setIsAuthenticating] = useState(false);
    const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleGoogleLogin = async () => {
        setIsAuthenticating(true);
        try {
            await login();
            toast.success("Successfully signed in with Google!");
            onOpenChange(false);
        } catch (error) {
            toast.error("Authentication failed. Please try again.");
        } finally {
            setIsAuthenticating(false);
        }
    };

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error("Please fill in all fields.");
            return;
        }
        setIsAuthenticating(true);
        try {
            await emailLogin(email);
            toast.success(authMode === 'signin' ? "Welcome back!" : "Account created successfully!");
            onOpenChange(false);
        } catch (error) {
            toast.error("Authentication failed. Please check your credentials.");
        } finally {
            setIsAuthenticating(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[420px] rounded-3xl p-8 border-none bg-card/95 backdrop-blur-xl shadow-2xl overflow-y-auto max-h-[90vh]">
                <DialogHeader className="flex flex-col items-center justify-center text-center space-y-4">
                    <div className="bg-primary text-primary-foreground p-3 rounded-2xl shadow-lg shadow-primary/20">
                        <Shield className="h-8 w-8" />
                    </div>
                    <div className="space-y-1">
                        <DialogTitle className="text-2xl font-black tracking-tight cursor-default">
                            {authMode === 'signin' ? 'Welcome to SACHEK' : 'Create Account'}
                        </DialogTitle>
                        <DialogDescription className="text-muted-foreground font-medium">
                            {authMode === 'signin'
                                ? 'Sign in to track your verification history and earn badges.'
                                : 'Join the force of truth-seekers and help keep the digital space clean.'}
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <div className="grid gap-6 py-4 mt-2">
                    {/* Google Login Button */}
                    <Button
                        onClick={handleGoogleLogin}
                        disabled={isAuthenticating}
                        variant="outline"
                        className="h-12 rounded-2xl border-2 border-border font-bold text-sm flex items-center justify-center gap-3 hover:bg-muted transition-all group"
                    >
                        {isAuthenticating ? (
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        ) : (
                            <svg className="h-5 w-5" viewBox="0 0 24 24">
                                <path
                                    fill="currentColor"
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    style={{ fill: "#4285F4" }}
                                />
                                <path
                                    fill="currentColor"
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    style={{ fill: "#34A853" }}
                                />
                                <path
                                    fill="currentColor"
                                    d="M5.84 14.09c-.22-.67-.35-1.39-.35-2.09s.13-1.42.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                                    style={{ fill: "#FBBC05" }}
                                />
                                <path
                                    fill="currentColor"
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                    style={{ fill: "#EA4335" }}
                                />
                            </svg>
                        )}
                        Continue with Google
                    </Button>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-border" />
                        </div>
                        <div className="relative flex justify-center text-[10px] uppercase">
                            <span className="bg-card px-3 text-muted-foreground font-black tracking-widest">or continue with email</span>
                        </div>
                    </div>

                    {/* Email/Password Form */}
                    <form onSubmit={handleEmailAuth} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Email Address</Label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    className="pl-11 h-12 rounded-2xl border-none bg-muted font-bold focus-visible:ring-2 focus-visible:ring-primary"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={isAuthenticating}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Password</Label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    className="pl-11 h-12 rounded-2xl border-none bg-muted font-bold focus-visible:ring-2 focus-visible:ring-primary"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={isAuthenticating}
                                    required
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={isAuthenticating}
                            className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black text-sm tracking-tight transition-all"
                        >
                            {isAuthenticating ? (
                                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                            ) : authMode === 'signin' ? (
                                <LogIn className="h-4 w-4 mr-2" />
                            ) : (
                                <UserPlus className="h-4 w-4 mr-2" />
                            )}
                            {authMode === 'signin' ? 'Sign In' : 'Create Account'}
                        </Button>
                    </form>

                    <div className="flex flex-col gap-3">
                        <Button
                            variant="ghost"
                            className="h-10 rounded-2xl font-bold text-muted-foreground hover:text-primary hover:bg-primary/10 text-xs"
                            onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                        >
                            {authMode === 'signin'
                                ? "Don't have an account? Sign Up"
                                : "Already have an account? Sign In"}
                        </Button>

                        <Button variant="ghost" className="h-10 rounded-2xl font-bold text-muted-foreground hover:text-foreground text-[10px] uppercase tracking-widest" onClick={() => onOpenChange(false)}>
                            Continue as Guest
                        </Button>
                    </div>
                </div>

                <p className="text-[9px] text-center text-muted-foreground font-medium px-6 leading-relaxed">
                    By continuing, you agree to our <span className="underline underline-offset-4 cursor-pointer hover:text-foreground transition-colors">Terms of Service</span> and <span className="underline underline-offset-4 cursor-pointer hover:text-foreground transition-colors">Privacy Policy</span>.
                </p>
            </DialogContent>
        </Dialog>
    );
}
