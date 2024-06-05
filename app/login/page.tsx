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

    return (
        <main className="flex justify-center items-center min-h-screen">
            <Card shadow="md" className="px-6 py-4 rounded-none w-full max-w-screen-sm">
                <CardHeader className="flex flex-col gap-y-6">
                    <Image src="/logo-transparent.png" width={100} height={100} alt="Logo" />
                    <h1 className="text-xl md:text-3xl font-semibold text-center mb-3">
                        Masuk Kembali ke Akun Mu
                    </h1>
                </CardHeader>
                <CardBody className="flex flex-col gap-y-4">
                    <Input label="Email" radius="none" variant="faded" labelPlacement="outside" />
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
                </CardBody>
                <CardFooter className="mt-10 flex flex-col gap-y-4">
                    <Button color="primary" radius="none" className="w-full">Masuk Kembali</Button>
                    <Link href={"/register"} className="w-full">
                        <Button color="default" radius="none" className="w-full">Buat Akun</Button>
                    </Link>
                </CardFooter>
            </Card>
        </main>
    )
}