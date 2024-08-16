"use client";

import { Button, message, Result } from "antd";
import {
  applyActionCode,
  checkActionCode,
  sendPasswordResetEmail,
} from "firebase/auth";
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

    let email: string | null = null;

    checkActionCode(auth, code)
      .then((info) => {
        email = info.data.email!;

        return applyActionCode(auth, code);
      })
      .then(() => {
        sendPasswordResetEmail(auth, email!)
          .then(() => {
            setDone(true);
          })
          .catch(() => {
            messageApi.error("Terjadi kesalahan saat mengirim reset password");
          });
      })
      .catch(() => {
        messageApi.error("Terjadi kesalahan saat memulikan email");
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
          subTitle="Email sudah dipulihkan dan email reset password terkirim"
          title="Sukses"
        />
      ) : (
        <Loading />
      )}
      {/* <Card>
                <section className="flex flex-col items-center justify-center">
                    <Image
                        priority
                        alt="Logo"
                        height={100}
                        src="/logo-transparent.png"
                        width={100}
                    />

                    <h1 className="text-xl md:text-3xl font-semibold text-center mb-3">
                        Pemulihan Email
                    </h1>
                    <p className="text-center text-sm w-1/2 text-default-400">
                        Lupa password akun anda?, masukkan alamat email anda untuk memulai
                        reset password.
                    </p>

                    <Form
                        className="mt-10 flex flex-col items-center"
                    // onFinish={resetPass}
                    >
                        <Form.Item
                            name={"email"}
                            rules={[{ required: true, message: "Email harus diisi" }]}
                        >
                            <Input name="email" placeholder="Email" />
                        </Form.Item>

                        <Button className="mt-5" htmlType="submit" type="primary">
                            Reset Password
                        </Button>
                    </Form>
                </section>
            </Card> */}
    </main>
  );
}
