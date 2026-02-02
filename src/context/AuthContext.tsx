"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { auth, googleProvider, db } from "@/lib/firebase";
import {
    signInWithPopup,
    signOut,
    onAuthStateChanged,
    User,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    updateProfile
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

export type UserProfile = {
    uid: string;
    name: string;
    email: string;
    avatar: string;
    checks: number;
    streak: number;
    accuracy: number;
    truthScore: number;
    aiHunterPoints: number;
};

type AuthContextType = {
    user: UserProfile | null;
    loading: boolean;
    login: () => Promise<void>;
    emailLogin: (email: string, password: string) => Promise<void>;
    emailSignUp: (email: string, password: string, name: string) => Promise<void>;
    resetPassword: (email: string) => Promise<void>;
    logout: () => void;
    updateStats: (wasTrue: boolean, moderationPoints?: number) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Safe check for onAuthStateChanged
        // onAuthStateChanged is imported, auth is the instance
        if (!auth) {
            console.warn("Auth not initialized, skipping observer.");
            setUser(null);
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
            if (firebaseUser) {
                // Initial fallback data from Firebase Auth
                const fallbackProfile: UserProfile = {
                    uid: firebaseUser.uid,
                    name: firebaseUser.displayName || "Anonymous User",
                    email: firebaseUser.email || "",
                    avatar: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`,
                    checks: 0,
                    streak: 0,
                    accuracy: 0,
                    truthScore: 0,
                    aiHunterPoints: 0,
                };

                // Fetch user profile from Firestore or create one
                if (!db || db.type === 'mock') {
                    setUser(fallbackProfile);
                    setLoading(false);
                    return;
                }

                const userRef = doc(db, "users", firebaseUser.uid);
                try {
                    const userSnap = await getDoc(userRef);
                    if (userSnap.exists()) {
                        setUser(userSnap.data() as UserProfile);
                    } else {
                        // Create new profile
                        await setDoc(userRef, fallbackProfile);
                        setUser(fallbackProfile);
                    }
                } catch (e) {
                    console.error("Firestore error - using fallback:", e);
                    // Critical: if Firestore fails (e.g. permission denied), 
                    // still allow the user to see the page with auth data
                    setUser(fallbackProfile);
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = async () => {
        try {
            if (!auth) {
                throw new Error("Firebase not initialized");
            }
            await signInWithPopup(auth, googleProvider);
        } catch (error: any) {
            console.error("Login failed:", error);
            // Assuming toast is not imported here, but we should let user know. 
            // Since we can't add imports easily without breaking line refs, let's just log for now.
            // Ideally we check if toast is available or use alert if critical.
            if (error.message.includes("Firebase not configured")) {
                alert("Firebase is not configured. Creating a demo session...");
                // Create a temporary mock user for demo purposes
                setUser({
                    uid: "demo-user",
                    name: "Demo User",
                    email: "demo@example.com",
                    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=demo",
                    checks: 0,
                    streak: 0,
                    accuracy: 0,
                    truthScore: 0,
                    aiHunterPoints: 0
                });
            }
        }
    };

    const emailLogin = async (email: string, password: string) => {
        if (!auth) throw new Error("Firebase not initialized");
        await signInWithEmailAndPassword(auth, email, password);
    };

    const emailSignUp = async (email: string, password: string, name: string) => {
        if (!auth) throw new Error("Firebase not initialized");
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });

        // Initial profile creation is handled by onAuthStateChanged observer
    };

    const resetPassword = async (email: string) => {
        if (!auth) throw new Error("Firebase not initialized");
        await sendPasswordResetEmail(auth, email);
    };

    const logout = async () => {
        await signOut(auth);
        setUser(null);
    };

    const updateStats = async (wasTrue: boolean, moderationPoints: number = 0) => {
        if (!user) return;
        const newChecks = user.checks + 1;
        const newTruthScore = user.truthScore + (wasTrue ? 10 : 5) + moderationPoints;
        const newAiHunterPoints = user.aiHunterPoints + moderationPoints;

        const updatedUser = {
            ...user,
            checks: newChecks,
            truthScore: newTruthScore,
            aiHunterPoints: newAiHunterPoints
        };
        setUser(updatedUser);

        // Sync to Firestore
        try {
            await setDoc(doc(db, "users", user.uid), updatedUser, { merge: true });
        } catch (e) {
            console.error("Failed to sync stats:", e);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, emailLogin, emailSignUp, resetPassword, logout, updateStats }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
