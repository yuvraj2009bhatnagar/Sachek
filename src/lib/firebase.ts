import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Robust Initialization
let app;
let auth: any;
let db: any;
let googleProvider: any;

try {
    // Check if config is valid (at least apiKey must exist)
    if (!firebaseConfig.apiKey || firebaseConfig.apiKey === "undefined") {
        console.warn("Firebase configuration missing. Using mock instances.");
        throw new Error("Missing Firebase keys");
    }

    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();

} catch (error) {
    console.warn("Firebase initialization failed (expected if .env missing):", error);
    // Create dummy instances to prevent generic crashes
    // These will just fail gracefully when methods are called
    const mockAuth = {
        currentUser: null,
        onAuthStateChanged: (cb: any) => {
            // Immediately trigger callback with null to stop loading state
            if (typeof cb === 'function') cb(null);
            return () => { };
        },
        signOut: async () => { },
        signInWithPopup: async () => { throw new Error("Firebase not configured"); }
    };

    const mockDb = {
        type: 'mock',
    };

    auth = mockAuth;
    db = mockDb;
    googleProvider = {};
}

export { auth, db, googleProvider };
