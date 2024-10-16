"use client";

import { Button, Card, Divider, Form, Input, message } from "antd";
import { useContext } from "react";
import PhoneInput from "antd-phone-input";
import { AuthCredential, reauthenticateWithCredential, sendEmailVerification, sendPasswordResetEmail, signOut, updateEmail, verifyBeforeUpdateEmail } from "firebase/auth";
import { FirebaseError } from "firebase/app";

import { updateAccount } from "./actions";

import Loading from "@/components/loading";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { UserDataContext } from "@/stores/UserDataStore";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { authErrorMessage } from "@/config/errorMessage";

export default function Page() {
  const [userData] = useContext(UserDataContext);
  const firebaseUser = useContext(FirebaseUserContext);
  const [messageApi, contextHolder] = message.useMessage();
  const firebaseAuth = useContext(FirebaseAuthContext);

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
        isoCode: string;
        valid: () => boolean;
      };
      city: string;
      province: string;
      postalCode: string;
      street: string;
    };

    if (!data.phoneNumber.valid()) {
      return messageApi.error("Nomor handphone tidak valid");
    }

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
          country: data.phoneNumber.isoCode.toUpperCase(),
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

  function changeEmail(e: FormData) {
    const data = e as unknown as {
      email: string;
    };

    verifyBeforeUpdateEmail(firebaseUser!, data.email).then(() => {
      messageApi.success("Email terkirim, cek email untuk verifikasi email baru");
    })
      .catch((err: FirebaseError) => {
        if (err.code === "auth/requires-recent-login") {
          messageApi.error("Demi keamanan, silahkan login kembali");

          signOut(firebaseAuth!).then(() => {
            location.reload();
          })
        }

        messageApi.error(
          authErrorMessage[err.code as keyof typeof authErrorMessage] ||
          "Terjadi kesalahan saat mengubah email",
        );
      });
  }

  return (
    <main className="text-foreground">
      {contextHolder}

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
        <Card className="h-fit order-first lg:-order-first">
          <Form
            initialValues={{
              email: firebaseUser?.email!,
            }}
            onFinish={changeEmail}
          >
            <Form.Item
              name="email"
              rules={[{ required: true, message: "Email harus diisi" }]}
            >
              <Input placeholder="Email" type="email" />
            </Form.Item>

            <Button className="w-full" htmlType="submit" type="primary">
              Ubah Email
            </Button>
          </Form>

          <Divider className="my-5" />

          <Button
            className="w-full"
            type="default"
            onClick={() => {
              sendPasswordResetEmail(firebaseAuth!, firebaseUser?.email!).then(
                () => {
                  messageApi.success("Email reset password telah dikirim");
                },
              );
            }}
          >
            Ganti Password
          </Button>
        </Card>
      </section>
    </main>
  );
}
