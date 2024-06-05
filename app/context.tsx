"use client"

import { FirebaseAppContext } from "@/stores/FirebaseAppStores";
import { FirebaseApp } from "firebase/app";
import { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import { firebaseConfig } from "@/config/firebase";
import { Analytics, getAnalytics } from "firebase/analytics";
import { FirebaseAnalyticsContext } from "@/stores/FirebaseAnalyticsStore";
import { Auth, User, getAuth, onAuthStateChanged } from "firebase/auth";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

export default function Context({ children }: {
    children: React.ReactNode;
}) {
    const [firebaseApp, setFirebaseApp] = useState<FirebaseApp | null>(null);
    const [firebaseAnalytics, setFirebaseAnalytics] = useState<Analytics | null>(null);
    const [firebaseAuth, setFirebaseAuth] = useState<Auth | null>(null);
    const [firebaseUser, setFirebaseUser] = useState<User | null>(null);

    useEffect(() => {
        if (!firebaseApp) {
            const app = initializeApp(firebaseConfig);

            setFirebaseApp(app);
        }
    }, [])

    useEffect(() => {
        if (firebaseApp && !firebaseAnalytics) {
            const analytics = getAnalytics(firebaseApp);

            setFirebaseAnalytics(analytics);
        }

        if (firebaseApp && !firebaseAuth) {
            const auth = getAuth(firebaseApp);

            setFirebaseAuth(auth);
        }

        if (firebaseAuth) {
            const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
                setFirebaseUser(user);
            });

            return unsubscribe;
        }
    }, [
        firebaseApp,
        firebaseAnalytics,
        firebaseAuth,
        firebaseUser
    ])

    return (
        <FirebaseAppContext.Provider value={firebaseApp}>
            <FirebaseAuthContext.Provider value={firebaseAuth}>
                <FirebaseAnalyticsContext.Provider value={firebaseAnalytics}>
                    <FirebaseUserContext.Provider value={firebaseUser}>
                        {children}
                    </FirebaseUserContext.Provider>
                </FirebaseAnalyticsContext.Provider>
            </FirebaseAuthContext.Provider>
        </FirebaseAppContext.Provider>
    );
}