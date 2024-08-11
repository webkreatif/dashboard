"use client";

import { Button, Card, Divider, Form, Input, message } from "antd";
import { useContext } from "react";
import PhoneInput from "antd-phone-input";

import { updateAccount } from "./actions";

import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { UserDataContext } from "@/stores/UserDataStore";

export default function Page() {
  const [userData] = useContext(UserDataContext);
  const firebaseUser = useContext(FirebaseUserContext);
  const [messageApi, contextHolder] = message.useMessage();

  if (!userData) {
    return <Loading />;
  }

  function formHandle(e: FormData) {
    const data = e as unknown as {
      username: string;
      fullName: string;
      phoneNumber: {
        countryCode: number;
        areaCode: string;
        phoneNumber: string;
      };
      city: string;
      province: string;
      postalCode: string;
      street: string;
    };

    firebaseUser?.getIdToken().then((token) => {
      updateAccount(
        {
          username: data.username,
          fullName: data.fullName,
          phoneNumber: `+${data.phoneNumber.countryCode}${data.phoneNumber.areaCode}${data.phoneNumber.phoneNumber}`,
          address: data.street,
          city: data.city,
          state: data.province,
          zip: data.postalCode,
          country: "ID",
        },
        token,
      ).then((success) => {
        if (success) {
          messageApi.success("Perubahan telah disimpan");
        } else {
          messageApi.error("Terjadi kesalahan saat menyimpan perubahan");
        }
      });
    });
  }

  return (
    <main className="py-10 text-foreground">
      {contextHolder}

      <Navbar />

      <Divider className="my-5" />

      <section className="grid md:grid-cols-4 gap-5">
        <Card className="col-span-3" title="Detail User">
          <Form
            className="grid gap-y-5"
            initialValues={{
              username: userData.username,
              fullName: userData.fullName,
              phoneNumber: userData.phoneNumber,
              city: userData.address.city,
              province: userData.address.state,
              postalCode: userData.address.zip,
              street: userData.address.street,
            }}
            onFinish={formHandle}
          >
            <Form.Item
              label="Username"
              layout="vertical"
              name={"username"}
              rules={[{ required: true, message: "Username harus diisi" }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Nama Lengkap"
              layout="vertical"
              name={"fullName"}
              rules={[{ required: true, message: "Nama lengkap harus diisi" }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Nomor Handphone"
              layout="vertical"
              name={"phoneNumber"}
              rules={[
                { required: true, message: "Nomor handphone harus diisi" },
              ]}
            >
              <PhoneInput
                enableSearch
                country="id"
                placeholder="Nomor Telepon"
                preferredCountries={["id", "us"]}
                searchNotFound="Negara tidak ditemukan"
              />
            </Form.Item>

            <Divider>Alamat</Divider>

            <Form.Item
              label="Kota"
              layout="vertical"
              name={"city"}
              rules={[{ required: true, message: "Kota harus diisi" }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Provinsi"
              layout="vertical"
              name={"province"}
              rules={[{ required: true, message: "Provinsi harus diisi" }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Kode Pos"
              layout="vertical"
              name={"postalCode"}
              rules={[{ required: true, message: "Kode pos harus diisi" }]}
            >
              <Input type="number" />
            </Form.Item>
            <Form.Item
              label="Jalan"
              layout="vertical"
              name={"street"}
              rules={[{ required: true, message: "Jalan harus diisi" }]}
            >
              <Input />
            </Form.Item>

            <Button
              className="mt-5 w-fit ml-auto"
              htmlType="submit"
              type="primary"
            >
              Simpan
            </Button>
          </Form>
        </Card>
      </section>
    </main>
  );
}
