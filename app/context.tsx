"use client";

import { FirebaseApp } from "firebase/app";
import { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import { Analytics, getAnalytics } from "firebase/analytics";
import {
  Auth,
  User,
  browserLocalPersistence,
  inMemoryPersistence,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
} from "firebase/auth";
import { usePathname, useRouter } from "next/navigation";

import { fetchUserData } from "./actions";

import { firebaseConfig } from "@/config/firebase";
import { FirebaseAnalyticsContext } from "@/stores/FirebaseAnalyticsStore";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { UserDataContext } from "@/stores/UserDataStore";
import { FirebaseAppContext } from "@/stores/FirebaseAppStores";

export default function Context({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [firebaseApp, setFirebaseApp] = useState<FirebaseApp | null>(null);
  const [firebaseAnalytics, setFirebaseAnalytics] = useState<Analytics | null>(
    null,
  );
  const [firebaseAuth, setFirebaseAuth] = useState<Auth | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<Map<string, any> | null>(null);

  useEffect(() => {
    if (!firebaseApp) {
      const app = initializeApp(firebaseConfig);

      setFirebaseApp(app);
    }
  }, []);

  useEffect(() => {
    if (firebaseApp && !firebaseAnalytics) {
      const analytics = getAnalytics(firebaseApp);

      setFirebaseAnalytics(analytics);
    }

    if (firebaseApp && !firebaseAuth) {
      const auth = initializeAuth(firebaseApp, {
        persistence:
          typeof window === "undefined"
            ? inMemoryPersistence
            : [indexedDBLocalPersistence, browserLocalPersistence],
      });

      if (auth) {
        onAuthStateChanged(auth, (user) => {
          if (path.includes("/auth") || path.includes("/hosting")) return;

          if (!user && path !== "/login" && path !== "/register") {
            return router.push("/login");
          }

          user?.getIdToken().then((token) => {
            fetchUserData(token).then((data) => {
              if (!data) {
                return router.push("/register/information");
              }

              setUserData(data);
            });
          });
          setFirebaseUser(user);
        });
      }

      setFirebaseAuth(auth);
    }
  }, [firebaseApp, firebaseAnalytics, firebaseAuth, path]);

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
