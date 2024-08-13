"use client";

import { useRouter } from "next/navigation";
import { useContext, useEffect } from "react";

import Loading from "@/components/loading";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";

export default function Page() {
  const firebaseUser = useContext(FirebaseAuthContext);
  const router = useRouter();

  useEffect(() => {
    if (firebaseUser?.currentUser) {
      firebaseUser.signOut().then(() => {
        router.push("/login");
      });
    }
  }, [firebaseUser]);

  return <Loading />;
}
