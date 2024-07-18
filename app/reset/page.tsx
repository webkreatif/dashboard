"use client";

import { Card, CardHeader, CardBody, CardFooter } from "@nextui-org/card";
import { Input } from "@nextui-org/input";
import { Button } from "@nextui-org/button";
import Image from "next/image";
import React, { useContext, useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { useRouter } from "next/navigation";

import { authErrorMessage } from "@/config/errorMessage";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";

export default function Page() {
  const router = useRouter();
  const auth = useContext(FirebaseAuthContext);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function resetPass(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const email = e.currentTarget.email.value;

    setErrorMessage(null);

    sendPasswordResetEmail(auth!, email)
      .then(() => {
        setSent(true);
      })
      .catch((err: FirebaseError) => {
        setErrorMessage(
          authErrorMessage[err.code as keyof typeof authErrorMessage] ||
            "Terjadi kesalahan saat mengirim email reset password",
        );
      });
  }

  const firstPage = () => {
    return (
      <main className="flex justify-center items-center min-h-screen">
        <Card
          className="px-6 py-4 rounded-none w-full max-w-screen-sm"
          shadow="md"
        >
          <CardHeader className="flex flex-col gap-y-6">
            <Image
              priority
              alt="Logo"
              height={100}
              src="/logo-transparent.png"
              width={100}
            />
            <h1 className="text-xl md:text-3xl font-semibold text-center mb-3">
              Reset Password Akun
            </h1>
            <p className="text-center text-sm w-1/2 text-default-400">
              Lupa password akun anda?, masukkan alamat email anda untuk memulai
              reset password.
            </p>
            {errorMessage && (
              <p className="text-red-500 text-sm text-center">{errorMessage}</p>
            )}
          </CardHeader>
          <form onSubmit={resetPass}>
            <CardBody className="flex flex-col gap-y-4">
              <Input
                isRequired
                required
                label="Email"
                labelPlacement="outside"
                name="email"
                radius="none"
                variant="faded"
              />
            </CardBody>
            <CardFooter className="mt-10 flex flex-col gap-y-4">
              <Button
                className="w-full font-semibold"
                color="primary"
                radius="none"
                type="submit"
              >
                Reset Password
              </Button>
            </CardFooter>
          </form>
        </Card>
      </main>
    );
  };

  const sentPage = () => {
    return (
      <main className="flex justify-center items-center min-h-screen">
        <Card
          className="px-6 py-4 rounded-none w-full max-w-screen-sm"
          shadow="md"
        >
          <CardHeader className="flex flex-col gap-y-6">
            <Image
              priority
              alt="Logo"
              height={100}
              src="/logo-transparent.png"
              width={100}
            />
            <h1 className="text-xl md:text-3xl font-semibold text-center mb-3">
              Email Terkirim
            </h1>
            <p className="text-center text-sm w-1/2 text-default-400">
              Email reset password telah terkirim, silahkan cek email anda untuk
              melanjutkan proses reset password.
            </p>
          </CardHeader>
          <CardFooter className="mt-10 flex flex-col gap-y-4">
            <Button
              className="w-full font-semibold"
              color="primary"
              radius="none"
              onClick={() => router.push("/login")}
            >
              Kembali
            </Button>
          </CardFooter>
        </Card>
      </main>
    );
  };

  return <>{sent ? sentPage() : firstPage()}</>;
}
