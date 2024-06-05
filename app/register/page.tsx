"use client"

import { Card, CardHeader, CardBody, CardFooter } from "@nextui-org/card";
import { Input } from "@nextui-org/input";
import { Button } from "@nextui-org/button";
import Image from "next/image";
import Link from "next/link";
import { useContext, useState } from "react";
import { EyeSlashFilledIcon } from "@/components/icons/EyeSlashFilledIcon";
import { EyeFilledIcon } from "@/components/icons/EyeFilledIco";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { authErrorMessage } from "@/config/errorMessage";
import { FirebaseError } from "firebase/app";
import { Select, SelectSection, SelectItem } from "@nextui-org/select";
import { registerAccount } from "./actions";
import { useRouter } from "next/navigation";

export default function Page() {
    const router = useRouter()
    const [passwordVisible, setPasswordVisible] = useState(false)
    const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const firebaseAuth = useContext(FirebaseAuthContext)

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

        const email = e.currentTarget.email.value

        const password = e.currentTarget.password.value
        const confirmPassword = e.currentTarget.confirmPassword.value

        setErrorMessage(null)

        if (password !== confirmPassword) {
            setErrorMessage("Password dan konfirmasi password tidak sama")
            return
        }

        createUserWithEmailAndPassword(firebaseAuth!, email, password).then(res => {
            registerAccount({
                username,
                fullName,
                phoneNumber,
                address,
                city,
                state,
                zip,
                country
            }, res.user.uid).then((success) => {
                if (success) {
                    router.push("/")
                } else {
                    setErrorMessage("Terjadi kesalahan saat membuat akun Anda")
                }
            })
        }).catch((err: FirebaseError) => {
            setErrorMessage(authErrorMessage[err.code as keyof typeof authErrorMessage] || "Terjadi kesalahan saat membuat akun Anda")
        })
    }

    return (
        <main className="flex justify-center items-center min-h-screen pt-6">
            <Card shadow="md" className="px-6 py-4 rounded-none w-full max-w-screen-sm">
                <CardHeader className="flex flex-col gap-y-6">
                    <Image src="/logo-transparent.png" width={100} height={100} alt="Logo" />
                    <h1 className="text-xl md:text-3xl font-semibold text-center mb-3">
                        Buat Akun Baru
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
                                <Input isRequired required name="email" label="Email" radius="none" variant="faded" labelPlacement="outside" />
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
                        <div>
                            <h2 className="text-base md:text-lg">Informasi Akun</h2>
                            <div className="md:flex gap-x-4">
                                <Input isRequired required name="password" label="Password" radius="none" variant="faded" labelPlacement="outside" endContent={
                                    <button className="focus:outline-none" type="button" onClick={() => setPasswordVisible(!passwordVisible)}>
                                        {passwordVisible ? (
                                            <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                                        ) : (
                                            <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                                        )}
                                    </button>
                                }
                                    type={passwordVisible ? "text" : "password"} />
                                <Input isRequired required name="confirmPassword" label="Konfirmasi Password" radius="none" variant="faded" labelPlacement="outside" endContent={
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
                        <Button type="submit" color="primary" radius="none" className="w-full">Buat Akun</Button>
                        <Link href={"/login"} className="w-full">
                            <Button color="default" radius="none" className="w-full">Masuk Akun</Button>
                        </Link>
                    </CardFooter>
                </form>
            </Card>
        </main>
    )
}