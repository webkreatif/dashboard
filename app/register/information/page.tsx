"use client"

import { Card, CardHeader, CardBody, CardFooter } from "@nextui-org/card";
import { Input } from "@nextui-org/input";
import { Button } from "@nextui-org/button";
import Image from "next/image";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { use, useContext, useEffect, useState } from "react";
import { registerAccount } from "../actions";
import { useRouter, useSearchParams } from "next/navigation";

export default function Page() {
    const router = useRouter()
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const user = useContext(FirebaseUserContext)

    useEffect(() => {
        if (!user) {
            router.push("/login")
        }
    }, [user])

    function register(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()

        const username = e.currentTarget.username.value
        const fullName = e.currentTarget.fullName.value
        const phoneNumber = e.currentTarget.phoneNumber.value
        const address = e.currentTarget.address.value
        const city = e.currentTarget.city.value
        const state = e.currentTarget.state.value
        const zip = e.currentTarget.zip.value
        const country = "ID"

        setErrorMessage(null)
        registerAccount({
            username,
            fullName,
            phoneNumber,
            address,
            city,
            state,
            zip,
            country
        }, user?.uid!).then((success) => {
            if (success) {
                router.push("/")
            } else {
                setErrorMessage("Terjadi kesalahan saat menambahkan data pengguna")
            }
        })
    }

    return (
        <main className="flex justify-center items-center min-h-screen pt-6">
            <Card shadow="md" className="px-6 py-4 rounded-none w-full max-w-screen-sm">
                <CardHeader className="flex flex-col gap-y-6">
                    <Image src="/logo-transparent.png" width={100} height={100} alt="Logo" />
                    <h1 className="text-xl md:text-3xl font-semibold text-center mb-3">
                        Masukkan Informasi Anda
                    </h1>
                    {errorMessage && (
                        <p className="text-red-500 text-sm text-center">{errorMessage}</p>
                    )}
                </CardHeader>
                <form onSubmit={register}>
                    <CardBody className="flex flex-col gap-y-12">
                        <div>
                            <h2 className="text-base md:text-lg">Informasi Pengguna</h2>
                            <div className="md:flex gap-x-4">
                                <Input isRequired required name="username" label="Nama Pengguna" radius="none" variant="faded" labelPlacement="outside" />
                                <Input isRequired required name="fullName" label="Nama Lengkap" radius="none" variant="faded" labelPlacement="outside" />
                            </div>
                            <div className="md:flex gap-x-4">
                                <Input isRequired required name="phoneNumber" label="Nomor Telepon" radius="none" variant="faded" labelPlacement="outside" />
                            </div>
                        </div>
                        <div>
                            <h2 className="text-base md:text-lg">Alamat Pembayaran</h2>
                            <div className="md:flex gap-x-4">
                                <Input isRequired required name="address" label="Alamat" radius="none" variant="faded" labelPlacement="outside" />
                                <Input isRequired required name="city" label="Kota" radius="none" variant="faded" labelPlacement="outside" />
                            </div>
                            <div className="md:flex gap-x-4">
                                <Input isRequired required name="state" label="Provinsi" radius="none" variant="faded" labelPlacement="outside" />
                                <Input isRequired required name="zip" label="Kode Pos" radius="none" variant="faded" labelPlacement="outside" />
                            </div>
                        </div>
                    </CardBody>
                    <CardFooter className="mt-10 flex flex-col gap-y-4">
                        <Button type="submit" color="primary" radius="none" className="w-full">Konfirmasi</Button>
                    </CardFooter>
                </form>
            </Card>
        </main>
    )
}