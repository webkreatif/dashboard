"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import Loading from "@/components/loading";

export default function Page() {
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const mode = params.get("mode");
    const code = params.get("oobCode");

    if (!mode || !code) {
      return router.push("/login");
    }

    switch (mode) {
      case "resetPassword":
        router.push(`/auth/reset?code=${code}`);
        break;

      case "recoverEmail":
        router.push(`/auth/recover?code=${code}`);
        break;

      case "verifyEmail":
        router.push(`/auth/verify?code=${code}`);
        break;

      default:
        router.push("/login");
        break;
    }
  }, [params]);

  return <Loading />;
}
