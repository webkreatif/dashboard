import Loading from "@/components/loading";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { useRouter } from "next/navigation";
import { useContext, useEffect } from "react";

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

    return (
        <Loading />
    )
}