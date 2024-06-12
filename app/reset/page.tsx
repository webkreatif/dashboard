"use client"

import { Card, CardHeader, CardBody, CardFooter } from "@nextui-org/card";
import { Input } from "@nextui-org/input";
import { Button } from "@nextui-org/button";
import Image from "next/image";
import Link from "next/link";
import React, { useContext, useState } from "react";
import { EyeSlashFilledIcon } from "@/components/icons/EyeSlashFilledIcon";
import { EyeFilledIcon } from "@/components/icons/EyeFilledIco";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { authErrorMessage } from "@/config/errorMessage";
import { useRouter } from "next/navigation";

export default function Page() {
    const router = useRouter()
    const auth = useContext(FirebaseAuthContext)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [sent, setSent] = useState(false)

    function resetPass(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()

        const email = e.currentTarget.email.value

        setErrorMessage(null)

        sendPasswordResetEmail(auth!, email).then(() => {
            setSent(true)
        }).catch((err: FirebaseError) => {
            setErrorMessage(authErrorMessage[err.code as keyof typeof authErrorMessage] || "Terjadi kesalahan saat mengirim email reset password")
        })
    }

    const firstPage = () => {
        return (
            <main className="flex justify-center items-center min-h-screen">
                <Card shadow="md" className="px-6 py-4 rounded-none w-full max-w-screen-sm">
                    <CardHeader className="flex flex-col gap-y-6">
                        <Image priority src="/logo-transparent.png" width={100} height={100} alt="Logo" />
                        <h1 className="text-xl md:text-3xl font-semibold text-center mb-3">
                            Reset Password Akun
                        </h1>
                        <p className="text-center text-sm w-1/2 text-default-400">Lupa password akun anda?, masukkan alamat email anda untuk memulai reset password.</p>
                        {errorMessage && (
                            <p className="text-red-500 text-sm text-center">{errorMessage}</p>
                        )}
                    </CardHeader>
                    <form onSubmit={resetPass}>
                        <CardBody className="flex flex-col gap-y-4">
                            <Input isRequired required name="email" label="Email" radius="none" variant="faded" labelPlacement="outside" />
                        </CardBody>
                        <CardFooter className="mt-10 flex flex-col gap-y-4">
                            <Button type="submit" color="primary" radius="none" className="w-full">Reset Password</Button>
                        </CardFooter>
                    </form>
                </Card>
            </main>
        )
    }

    const sentPage = () => {
        return (
            <main className="flex justify-center items-center min-h-screen">
                <Card shadow="md" className="px-6 py-4 rounded-none w-full max-w-screen-sm">
                    <CardHeader className="flex flex-col gap-y-6">
                        <Image priority src="/logo-transparent.png" width={100} height={100} alt="Logo" />
                        <h1 className="text-xl md:text-3xl font-semibold text-center mb-3">
                            Email Terkirim
                        </h1>
                        <p className="text-center text-sm w-1/2 text-default-400">Email reset password telah terkirim, silahkan cek email anda untuk melanjutkan proses reset password.</p>
                    </CardHeader>
                    <CardFooter className="mt-10 flex flex-col gap-y-4">
                        <Button onClick={() => router.push("/login")} color="primary" radius="none" className="w-full">Kembali</Button>
                    </CardFooter>
                </Card>
            </main>
        )
    }

    return (
        <>
            {sent ? sentPage() : firstPage()}
        </>
    )

}