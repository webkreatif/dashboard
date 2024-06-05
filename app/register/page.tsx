"use client"

import { Card, CardHeader, CardBody, CardFooter } from "@nextui-org/card";
import { Input } from "@nextui-org/input";
import { Button } from "@nextui-org/button";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EyeSlashFilledIcon } from "@/components/icons/EyeSlashFilledIcon";
import { EyeFilledIcon } from "@/components/icons/EyeFilledIco";

export default function Page() {
    const [passwordVisible, setPasswordVisible] = useState(false)
    const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false)

    return (
        <main className="flex justify-center items-center min-h-screen pt-6">
            <Card shadow="md" className="px-6 py-4 rounded-none w-full max-w-screen-sm">
                <CardHeader className="flex flex-col gap-y-6">
                    <Image src="/logo-transparent.png" width={100} height={100} alt="Logo" />
                    <h1 className="text-xl md:text-3xl font-semibold text-center mb-3">
                        Buat Akun Baru
                    </h1>
                </CardHeader>
                <CardBody className="flex flex-col gap-y-12">
                    <div>
                        <h2 className="text-base md:text-lg">Informasi Pengguna</h2>
                        <div className="md:flex gap-x-4">
                            <Input label="Nama Pengguna" radius="none" variant="faded" labelPlacement="outside" />
                            <Input label="Nama Lengkap" radius="none" variant="faded" labelPlacement="outside" />
                        </div>
                        <div className="md:flex gap-x-4">
                            <Input label="Email" radius="none" variant="faded" labelPlacement="outside" />
                            <Input label="Nomor Telepon" radius="none" variant="faded" labelPlacement="outside" />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-base md:text-lg">Alamat Pembayaran</h2>
                        <div className="md:flex gap-x-4">
                            <Input label="Alamat" radius="none" variant="faded" labelPlacement="outside" />
                            <Input label="Kota" radius="none" variant="faded" labelPlacement="outside" />
                        </div>
                        <div className="md:flex gap-x-4">
                            <Input label="Provinsi" radius="none" variant="faded" labelPlacement="outside" />
                            <Input label="Kode Pos" radius="none" variant="faded" labelPlacement="outside" />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-base md:text-lg">Informasi Akun</h2>
                        <div className="md:flex gap-x-4">
                            <Input label="Password" radius="none" variant="faded" labelPlacement="outside" endContent={
                                <button className="focus:outline-none" type="button" onClick={() => setPasswordVisible(!passwordVisible)}>
                                    {passwordVisible ? (
                                        <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                                    ) : (
                                        <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                                    )}
                                </button>
                            }
                                type={passwordVisible ? "text" : "password"} />
                            <Input label="Konfirmasi Password" radius="none" variant="faded" labelPlacement="outside" endContent={
                                <button className="focus:outline-none" type="button" onClick={() => setConfirmPasswordVisible(!confirmPasswordVisible)}>
                                    {confirmPasswordVisible ? (
                                        <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                                    ) : (
                                        <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                                    )}
                                </button>
                            }
                                type={confirmPasswordVisible ? "text" : "password"} />
                        </div>
                    </div>
                </CardBody>
                <CardFooter className="mt-10 flex flex-col gap-y-4">
                    <Button color="primary" radius="none" className="w-full">Masuk Kembali</Button>
                    <Link href={"/login"} className="w-full">
                        <Button color="default" radius="none" className="w-full">Masuk Akun</Button>
                    </Link>
                </CardFooter>
            </Card>
        </main>
    )
}