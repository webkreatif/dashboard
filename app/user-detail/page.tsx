"use client"

import Loading from "@/components/loading"
import Navbar from "@/components/navbar"
import { FirebaseUserContext } from "@/stores/FirebaseUserStore"
import { UserDataContext } from "@/stores/UserDataStore"
import { Button, Card, Divider, Form, Input, message } from "antd"
import { useContext } from "react"
import { updateAccount } from "./actions"

export default function Page() {
    const [userData] = useContext(UserDataContext)
    const firebaseUser = useContext(FirebaseUserContext)
    const [messageApi, contextHolder] = message.useMessage();

    if (!userData) {
        return <Loading />
    }

    function formHandle(e: FormData) {
        const data = e as unknown as {
            username: string,
            fullName: string,
            phoneNumber: string,
            city: string,
            province: string,
            postalCode: string,
            street: string
        }

        firebaseUser?.getIdToken().then(token => {
            updateAccount({
                username: data.username,
                fullName: data.fullName,
                phoneNumber: data.phoneNumber,
                address: data.street,
                city: data.city,
                state: data.province,
                zip: data.postalCode,
                country: "ID"
            }, token).then(success => {
                if (success) {
                    messageApi.success('Perubahan telah disimpan');
                } else {
                    messageApi.error('Terjadi kesalahan saat menyimpan perubahan');
                }
            })
        })
    }

    return (
        <main className="py-10 text-foreground">
            {contextHolder}

            <Navbar />

            <Divider className="my-5" />

            <section className="grid md:grid-cols-4 gap-5">
                <Card title="Detail User" className="col-span-3">
                    <Form onFinish={formHandle} initialValues={{
                        username: userData.username,
                        fullName: userData.fullName,
                        phoneNumber: userData.phoneNumber,
                        city: userData.address.city,
                        province: userData.address.state,
                        postalCode: userData.address.zip,
                        street: userData.address.street
                    }} className="grid gap-y-5">
                        <Form.Item label="Username" name={"username"} layout="vertical" rules={[{ required: true, message: "Username harus diisi" }]}>
                            <Input />
                        </Form.Item>
                        <Form.Item label="Nama Lengkap" name={"fullName"} layout="vertical" rules={[{ required: true, message: "Nama lengkap harus diisi" }]}>
                            <Input />
                        </Form.Item>
                        <Form.Item label="Nomor Handphone" name={"phoneNumber"} layout="vertical" rules={[{ required: true, message: "Nomor handphone harus diisi" }]}>
                            <Input type="number" />
                        </Form.Item>

                        <Divider >
                            Alamat
                        </Divider>

                        <Form.Item label="Kota" name={"city"} layout="vertical" rules={[{ required: true, message: "Kota harus diisi" }]}>
                            <Input />
                        </Form.Item>
                        <Form.Item label="Provinsi" name={"province"} layout="vertical" rules={[{ required: true, message: "Provinsi harus diisi" }]}>
                            <Input />
                        </Form.Item>
                        <Form.Item label="Kode Pos" name={"postalCode"} layout="vertical" rules={[{ required: true, message: "Kode pos harus diisi" }]}>
                            <Input type="number" />
                        </Form.Item>
                        <Form.Item label="Jalan" name={"street"} layout="vertical" rules={[{ required: true, message: "Jalan harus diisi" }]}>
                            <Input />
                        </Form.Item>

                        <Button type="primary" htmlType="submit" className="mt-5 w-fit ml-auto">
                            Simpan
                        </Button>
                    </Form>
                </Card>
            </section>
        </main>
    )
}