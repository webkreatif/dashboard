"use client";

import { Card, Form, Button, Input, message, Result } from "antd";
import Image from "next/image";
import React, { useContext, useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { useRouter } from "next/navigation";

import { authErrorMessage } from "@/config/errorMessage";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import Link from "next/link";

export default function Page() {
  const [messageApi, contextHolder] = message.useMessage();
  const auth = useContext(FirebaseAuthContext);
  const [sent, setSent] = useState(false);

  function resetPass(v: FormData) {
    const values = v as unknown as {
      email: string;
    };

    sendPasswordResetEmail(auth!, values.email)
      .then(() => {
        setSent(true);
      })
      .catch((err: FirebaseError) => {
        messageApi.error(
          authErrorMessage[err.code as keyof typeof authErrorMessage] ||
          "Terjadi kesalahan saat mengirim email reset password"
        );
      });
  }

  const firstPage = () => {
    return (
      <main className="flex justify-center items-center min-h-screen">
        {contextHolder}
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
              Reset Password Akun
            </h1>
            <p className="text-center text-sm w-1/2 text-default-400">
              Lupa password akun anda?, masukkan alamat email anda untuk memulai
              reset password.
            </p>

            <Form onFinish={resetPass} className="mt-10 flex flex-col items-center">
              <Form.Item name={"email"} rules={[{ required: true, message: "Email harus diisi" }]}>
                <Input
                  name="email"
                  placeholder="Email"
                />
              </Form.Item>

              <Button htmlType="submit" type="primary" className="mt-5">
                Reset Password
              </Button>
            </Form>
          </section>
        </Card>
      </main>
    );
  };

  const sentPage = () => {
    return (
      <main className="min-h-screen flex justify-center items-center">
        <Result
          extra={
            <Link href="/login">
              <Button type="primary">Kembali</Button>
            </Link>
          }
          status="success"
          subTitle="Silahkan cek email anda untuk melanjutkan proses reset password"
          title="Email Terkirim"
        />
      </main>
    );
  };

  return <>{sent ? sentPage() : firstPage()}</>;
}
