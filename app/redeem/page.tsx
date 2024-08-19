"use client"

import { Button, Card, Descriptions, DescriptionsProps, Form, Input, message, Modal, Result } from "antd";
import { useSearchParams } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { getCode, redeemCode } from "./actions";
import Link from "next/link";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

export default function Page() {
    const searchParams = useSearchParams()
    const [data, setData] = useState<any>(null)
    const [loading, setLoading] = useState(false)
    const [messageApi, contextHolder] = message.useMessage();
    const user = useContext(FirebaseUserContext);

    function getCodeData(form: FormData) {
        const values = form as unknown as {
            code: string;
        };

        setLoading(true)
        getCode(values.code).then((data) => {
            if (!data) {
                return messageApi.error("Kode tidak ditemukan")
            }
            console.log(data)
            setData(data)
        }).finally(() => {
            setLoading(false)
        })
    }

    function redeem() {
        if (!data) {
            return
        }

        setLoading(true)
        user?.getIdToken().then((token) => {
            redeemCode(data.code, token).then((res) => {
                if (!res) {
                    return messageApi.error("Gagal mengambil kode")
                }
                messageApi.success("Kode berhasil diambil")
                setData(null)
            })
        }).finally(() => {
            setLoading(false)
        })
    }

    return (
        <main className="flex justify-center items-center min-h-screen">
            {contextHolder}
            <Modal footer={[]} onCancel={() => setData(null)} open={data} centered title="Rincian Kode">
                <p className="mt-5">Kamu akan menerima</p>
                <p className="font-semibold text-xl">{data?.title}</p>
                <div className="flex justify-end">
                    <Button
                        onClick={redeem}
                        type="primary"
                        className="mt-5"
                    >
                        Ambil
                    </Button>
                </div>
            </Modal>
            <Card title="Redeem Code">
                <Form onFinish={getCodeData} initialValues={{
                    code: searchParams.get("code")!
                }}>
                    <p className="font-semibold">Masukkan Kode unik untuk menerima Kode tersebut</p>
                    <Form.Item name={"code"} rules={[{
                        required: true,
                        message: "Kode tidak boleh kosong"
                    }]}>
                        <Input
                            className="mt-5"
                            title="Code"
                            placeholder="Kode"
                        />
                    </Form.Item>
                    <div className="flex justify-between mt-5">
                        <Link href={"/"}>
                            <Button
                                type="default"
                            >
                                Batal
                            </Button>
                        </Link>
                        <Button htmlType="submit" type="primary" loading={loading}>Ambil</Button>
                    </div>
                </Form>
            </Card>
        </main>
    )
}