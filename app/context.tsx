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
import { usePathname, useRouter } from "next/navigation";
import { UserDataContext } from "@/stores/UserDataStore";
import { fetchUserData } from "./actions";
import Loading from "@/components/loading";

export default function Context({ children }: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const path = usePathname();
    const [firebaseApp, setFirebaseApp] = useState<FirebaseApp | null>(null);
    const [firebaseAnalytics, setFirebaseAnalytics] = useState<Analytics | null>(null);
    const [firebaseAuth, setFirebaseAuth] = useState<Auth | null>(null);
    const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
    const [userData, setUserData] = useState<Map<string, any> | null>(null);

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

            if (auth) {
                onAuthStateChanged(auth, (user) => {
                    if (!user && (path !== "/login" && path !== "/register")) {
                        return router.push("/login");
                    }

                    user?.getIdToken().then(token => {
                        fetchUserData(token).then(data => {
                            if (!data) {
                                return router.push("/register/information")
                            }

                            setUserData(data)
                            console.log(data)
                        })
                    })
                    setFirebaseUser(user);
                });
            }

            setFirebaseAuth(auth);
        }
    }, [
        firebaseApp,
        firebaseAnalytics,
        firebaseAuth
    ])

    return (
        <FirebaseAppContext.Provider value={firebaseApp}>
            <FirebaseAuthContext.Provider value={firebaseAuth}>
                <FirebaseAnalyticsContext.Provider value={firebaseAnalytics}>
                    <FirebaseUserContext.Provider value={firebaseUser}>
                        <UserDataContext.Provider value={[userData, setUserData]}>
                            {children}
                        </UserDataContext.Provider>
                    </FirebaseUserContext.Provider>
                </FirebaseAnalyticsContext.Provider>
            </FirebaseAuthContext.Provider>
        </FirebaseAppContext.Provider>
    );
}