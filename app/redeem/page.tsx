"use client";

import { Button, Card, Form, Input, message, Modal } from "antd";
import { useSearchParams } from "next/navigation";
import { useContext, useState } from "react";
import Link from "next/link";

import { getCode, redeemCode } from "./actions";

import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

export default function Page() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const user = useContext(FirebaseUserContext);

  function getCodeData(form: FormData) {
    const values = form as unknown as {
      code: string;
    };

    setLoading(true);
    getCode(values.code)
      .then((data) => {
        if (!data) {
          return messageApi.error("Kode tidak ditemukan");
        }
        setData(data);
      })
      .finally(() => {
        setLoading(false);
      });
  }

  function redeem() {
    if (!data) {
      return;
    }

    setLoading(true);
    user
      ?.getIdToken()
      .then((token) => {
        redeemCode(data.code, token).then((res) => {
          if (!res) {
            return messageApi.error("Gagal mengambil kode");
          }
          messageApi.success("Kode berhasil diambil");
          setData(null);
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <main className="flex justify-center items-center min-h-screen">
      {contextHolder}
      <Modal
        centered
        footer={[]}
        open={data}
        title="Rincian Kode"
        onCancel={() => setData(null)}
      >
        <p className="mt-5">Kamu akan menerima</p>
        <p className="font-semibold text-xl">{data?.title}</p>
        <div className="flex justify-end">
          <Button className="mt-5" type="primary" onClick={redeem}>
            Ambil
          </Button>
        </div>
      </Modal>
      <Card title="Redeem Code">
        <Form
          initialValues={{
            code: searchParams.get("code")!,
          }}
          onFinish={getCodeData}
        >
          <p className="font-semibold">
            Masukkan Kode unik untuk menerima Kode tersebut
          </p>
          <Form.Item
            name={"code"}
            rules={[
              {
                required: true,
                message: "Kode tidak boleh kosong",
              },
            ]}
          >
            <Input className="mt-5" placeholder="Kode" title="Code" />
          </Form.Item>
          <div className="flex justify-between mt-5">
            <Link href={"/"}>
              <Button type="default">Batal</Button>
            </Link>
            <Button htmlType="submit" loading={loading} type="primary">
              Ambil
            </Button>
          </div>
        </Form>
      </Card>
    </main>
  );
}
