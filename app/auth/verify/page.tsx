"use client";

import { Button, message, Result } from "antd";
import { applyActionCode } from "firebase/auth";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useState } from "react";

import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import Loading from "@/components/loading";

export default function Page() {
  const auth = useContext(FirebaseAuthContext);
  const params = useSearchParams();
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();
  const [done, setDone] = useState(false);

  useEffect(() => {
    const code = params.get("code");

    if (!auth) return;

    if (!code) {
      return router.push("/login");
    }

    applyActionCode(auth, code)
      .then(() => {
        setDone(true);
      })
      .catch(() => {
        messageApi.error("Terjadi kesalahan saat memverifikasi email");
      });
  }, [params, auth]);

  return (
    <main className="flex justify-center items-center min-h-screen">
      {contextHolder}
      {done ? (
        <Result
          extra={
            <Link href="/">
              <Button type="primary">Kembali</Button>
            </Link>
          }
          status="success"
          subTitle="Email sudah diverifikasi"
          title="Sukses"
        />
      ) : (
        <Loading />
      )}
    </main>
  );
}
