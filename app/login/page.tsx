"use client";

import { Card, Checkbox, Form, Input, Button, Divider, message } from "antd";
import Image from "next/image";
import Link from "next/link";
import React, { useContext, useState } from "react";
import { signInWithEmailAndPassword, setPersistence } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { useRouter, useSearchParams } from "next/navigation";

import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { authErrorMessage } from "@/config/errorMessage";

export default function Page() {
  const [messageApi, contextHolder] = message.useMessage();
  const searchParams = useSearchParams();
  const router = useRouter();
  const auth = useContext(FirebaseAuthContext);
  const [loading, setLoading] = useState(false);

  function login(v: FormData) {
    const values = v as unknown as {
      email: string;
      password: string;
      remember: boolean;
    };

    if (!values.remember) {
      setPersistence(auth!, {
        type: "SESSION",
      });
    }

    setLoading(true);
    signInWithEmailAndPassword(auth!, values.email, values.password)
      .then(() => {
        if (searchParams.get("redirect")) {
          router.push(searchParams.get("redirect") as string);

          return;
        }
        router.push("/");
      })
      .catch((err: FirebaseError) => {
        messageApi.error(
          authErrorMessage[err.code as keyof typeof authErrorMessage] ||
            "Terjadi kesalahan saat masuk ke akun Anda",
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <main className="py-10 md:px-24 lg:px-32">
      {contextHolder}
      <Card bordered={false}>
        <Card.Grid
          className="bg-[url('/server.jpg')] bg-cover bg-center w-1/2 hidden lg:block"
          hoverable={false}
        />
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
          <p className="text-default-400 text-sm">Masuk kembali ke akun Anda</p>

          <Form
            className="mt-10"
            initialValues={{
              remember: true,
            }}
            onFinish={login}
          >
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
              <Input.Password placeholder="Password" type="password" />
            </Form.Item>
            <div className="flex justify-between items-center">
              <Form.Item name={"remember"} valuePropName="checked">
                <Checkbox>Ingat saya</Checkbox>
              </Form.Item>
              <Form.Item>
                <Link className="text-default-400" href="/reset">
                  Lupa password?
                </Link>
              </Form.Item>
            </div>
            <Button
              className="w-full"
              htmlType="submit"
              loading={loading}
              type="primary"
            >
              Masuk kembali
            </Button>
          </Form>

          <Divider className="my-10">Atau</Divider>

          <p className="text-center">
            Belum punya akun?
            <Link
              className="text-primary"
              href={`/register?redirect=${searchParams.get("redirect")}`}
            >
              {" "}
              Daftar sekarang
            </Link>
          </p>
        </Card.Grid>
      </Card>
    </main>
  );
}
