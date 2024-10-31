"use client";

import { Card, Form, Input, Button, message } from "antd";
import Image from "next/image";
import Link from "next/link";
import { useContext, useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { useSearchParams } from "next/navigation";

import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { authErrorMessage } from "@/config/errorMessage";

export default function Page() {
  const [messageApi, contextHolder] = message.useMessage();
  const searchParams = useSearchParams();
  const firebaseAuth = useContext(FirebaseAuthContext);
  const [loading, setLoading] = useState(false);

  function register(v: FormData) {
    const values = v as unknown as {
      email: string;
      password: string;
      confirmPassword: string;
    };

    if (values.password !== values.confirmPassword) {
      return messageApi.error("Konfirmasi password tidak cocok");
    }

    setLoading(true);
    createUserWithEmailAndPassword(firebaseAuth!, values.email, values.password)
      .finally(() => {
        setLoading(false);
      })
      .catch((err: FirebaseError) => {
        messageApi.error(
          authErrorMessage[err.code as keyof typeof authErrorMessage] ||
            "Terjadi kesalahan saat membuat akun Anda",
        );
      });
  }

  return (
    <main className="py-10 md:px-24 lg:px-32">
      {contextHolder}
      <Card bordered={false}>
        <Card.Grid
          className="w-full lg:w-1/2 px-6 md:px-12 py-5 md:py-10"
          hoverable={false}
        >
          <Image
            priority
            alt="Logo"
            height={50}
            src="/logo-transparent.png"
            width={50}
          />

          <h1 className="font-semibold text-2xl mt-5">Selamat datang</h1>
          <p className="text-default-400 text-sm">Buat akun baru</p>

          <Form className="mt-10" onFinish={register}>
            <Form.Item
              name="email"
              rules={[{ required: true, message: "Email harus diisi" }]}
            >
              <Input placeholder="Email" type="email" />
            </Form.Item>
            <Form.Item
              name="password"
              rules={[{ required: true, message: "Password harus diisi" }]}
            >
              <Input.Password placeholder="Password" />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              rules={[
                { required: true, message: "Konfirmasi password harus diisi" },
              ]}
            >
              <Input.Password placeholder="Konfirmasi Password" />
            </Form.Item>

            <Button
              className="w-full"
              htmlType="submit"
              loading={loading}
              type="primary"
            >
              Buat Akun
            </Button>
          </Form>

          <p className="text-center mt-10">
            Sudah punya akun?
            <Link
              className="text-primary"
              href={`/login?redirect=${searchParams.get("redirect")}`}
            >
              {" "}
              Masuk sekarang
            </Link>
          </p>
        </Card.Grid>
        <Card.Grid
          className="bg-primary w-1/2 hidden lg:block"
          hoverable={false}
        />
      </Card>
    </main>
  );
}
