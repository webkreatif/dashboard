"use client";

import { Button, Card, Form, Input, message, Result } from "antd";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useState } from "react";

import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";

export default function Page() {
  const auth = useContext(FirebaseAuthContext);
  const params = useSearchParams();
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();
  const [done, setDone] = useState(false);
  const [code, setCode] = useState<string>();
  const [email, setEmail] = useState<string>();

  useEffect(() => {
    const code = params.get("code");

    if (!auth) return;

    if (!code) {
      return router.push("/login");
    }

    verifyPasswordResetCode(auth, code)
      .then((email) => {
        setEmail(email);
        setCode(code);
      })
      .catch(() => {
        messageApi.error("Terjadi kesalahan saat memverifikasi code");
      });
  }, [params, auth]);

  function changePassword(form: FormData) {
    if (!auth || !code) return;

    const values = form as unknown as {
      password: string;
      confirmPassword: string;
    };

    if (values.password !== values.confirmPassword)
      return messageApi.error("Password tidak sama");

    confirmPasswordReset(auth, code, values.password)
      .then(() => {
        setDone(true);
      })
      .catch(() => {
        messageApi.error("Terjadi kesalahan saat mereset password");
      });
  }

  return (
    <main className="flex justify-center items-center min-h-screen">
      {contextHolder}
      {done ? (
        <Result
          extra={
            <Link href="/login">
              <Button type="primary">Kembali</Button>
            </Link>
          }
          status="success"
          subTitle="Password sudah diganti"
          title="Sukses"
        />
      ) : (
        <Card>
          <section className="flex flex-col items-center justify-center">
            <Image
              priority
              alt="Logo"
              height={100}
              src="/logo-transparent.png"
              width={100}
            />

            <h1 className="text-xl md:text-3xl font-semibold text-center mb-3">
              Masukkan Password Baru untuk {email}
            </h1>
            <p className="text-center text-sm w-2/3 text-default-400">
              Pastikan untuk mengingat password atau menyimpan password anda
            </p>

            <Form
              className="mt-10 flex flex-col items-center"
              onFinish={changePassword}
            >
              <Form.Item
                name={"password"}
                rules={[{ required: true, message: "Password harus diisi" }]}
              >
                <Input.Password
                  name="password"
                  placeholder="Password"
                  type="password"
                />
              </Form.Item>

              <Form.Item
                name={"confirmPassword"}
                rules={[
                  {
                    required: true,
                    message: "Konfirmasi password harus diisi",
                  },
                ]}
              >
                <Input.Password
                  placeholder="Konfirmasi Password"
                  type="password"
                />
              </Form.Item>

              <Button className="mt-5" htmlType="submit" type="primary">
                Reset Password
              </Button>
            </Form>
          </section>
        </Card>
      )}
    </main>
  );
}
