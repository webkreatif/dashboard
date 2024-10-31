"use client";

import { Card, Input, Button, Form, Divider, message } from "antd";
import Image from "next/image";
import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import PhoneInput from "antd-phone-input";

import { registerAccount } from "../actions";

import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

export default function Page() {
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();
  const user = useContext(FirebaseUserContext);

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user]);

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
    };

    if (!values.phoneNumber.valid()) {
      return messageApi.error("Nomor handphone tidak valid");
    }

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
      user?.uid!,
    ).then((success) => {
      if (success) {
        router.push("/");
      } else {
        messageApi.error(
          "Terjadi kesalahan saat menyimpan informasi akun Anda",
        );
      }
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

          <h1 className="font-semibold text-2xl mt-5">
            Informasi akun belum lengkap
          </h1>
          <p className="text-default-400 text-sm">
            Ayo lengkapi informasi akun Anda
          </p>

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

            <Button className="w-full" htmlType="submit" type="primary">
              Simpan
            </Button>
          </Form>
        </Card.Grid>
      </Card>
    </main>
  );
}
