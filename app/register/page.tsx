"use client";

import { Card, Form, Input, Button, Divider, message } from "antd";
import Image from "next/image";
import Link from "next/link";
import { useContext, useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { useRouter, useSearchParams } from "next/navigation";
import PhoneInput from "antd-phone-input";

import { registerAccount } from "./actions";

import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { authErrorMessage } from "@/config/errorMessage";

export default function Page() {
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();
  const searchParams = useSearchParams();
  const firebaseAuth = useContext(FirebaseAuthContext);
  const [loading, setLoading] = useState(false);

  function register(v: FormData) {
    const values = v as unknown as {
      username: string;
      fullName: string;
      phoneNumber: {
        countryCode: number;
        areaCode: string;
        phoneNumber: string;
        isoCode: string;
        valid: () => boolean;
      };
      address: string;
      city: string;
      state: string;
      zip: string;
      country: string;
      email: string;
      password: string;
      confirmPassword: string;
    };

    if (!values.phoneNumber.valid()) {
      return messageApi.error("Nomor handphone tidak valid");
    }

    if (values.password !== values.confirmPassword) {
      return messageApi.error("Konfirmasi password tidak cocok");
    }

    setLoading(true);
    createUserWithEmailAndPassword(firebaseAuth!, values.email, values.password)
      .then((res) => {
        registerAccount(
          {
            username: values.username,
            fullName: values.fullName,
            phoneNumber: `+${values.phoneNumber.countryCode}${values.phoneNumber.areaCode}${values.phoneNumber.phoneNumber}`,
            address: values.address,
            city: values.city,
            state: values.state,
            zip: values.zip,
            country: values.phoneNumber.isoCode.toUpperCase(),
          },
          res.user.uid,
        ).then((success) => {
          if (success) {
            if (searchParams.get("redirect")) {
              router.push(searchParams.get("redirect") as string);

              return;
            }
            router.push("/");
          } else {
            messageApi.error(
              "Terjadi kesalahan saat menambahkan data pengguna",
            );
          }
        });
      })
      .catch((err: FirebaseError) => {
        messageApi.error(
          authErrorMessage[err.code as keyof typeof authErrorMessage] ||
            "Terjadi kesalahan saat membuat akun Anda",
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
              name="username"
              rules={[{ required: true, message: "Nama pengguna harus diisi" }]}
            >
              <Input placeholder="Nama Pengguna" />
            </Form.Item>
            <Form.Item
              name="fullName"
              rules={[{ required: true, message: "Nama lengkap harus diisi" }]}
            >
              <Input placeholder="Nama Lengkap" />
            </Form.Item>
            <Form.Item
              name="phoneNumber"
              rules={[{ required: true, message: "Nomor telepon harus diisi" }]}
            >
              <PhoneInput
                enableSearch
                country="id"
                placeholder="Nomor Telepon"
                preferredCountries={["id", "us"]}
                searchNotFound="Negara tidak ditemukan"
              />
            </Form.Item>

            <Divider className="my-10">Informasi Alamat</Divider>

            <Form.Item
              name="address"
              rules={[{ required: true, message: "Alamat harus diisi" }]}
            >
              <Input placeholder="Alamat" />
            </Form.Item>
            <Form.Item
              name="city"
              rules={[{ required: true, message: "Kota harus diisi" }]}
            >
              <Input placeholder="Kota" />
            </Form.Item>
            <Form.Item
              name="state"
              rules={[{ required: true, message: "Provinsi harus diisi" }]}
            >
              <Input placeholder="Provinsi" />
            </Form.Item>
            <Form.Item
              name="zip"
              rules={[{ required: true, message: "Kode pos harus diisi" }]}
            >
              <Input placeholder="Kode Pos" />
            </Form.Item>
            <Divider className="my-10">Informasi Akun</Divider>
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
