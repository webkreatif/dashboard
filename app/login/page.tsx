"use client";

import { Card, CardHeader, CardBody, CardFooter } from "@nextui-org/card";
import { Input } from "@nextui-org/input";
import { Button } from "@nextui-org/button";
import Image from "next/image";
import Link from "next/link";
import React, { useContext, useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { useRouter } from "next/navigation";

import { EyeSlashFilledIcon } from "@/components/icons/EyeSlashFilledIcon";
import { EyeFilledIcon } from "@/components/icons/EyeFilledIco";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { authErrorMessage } from "@/config/errorMessage";

export default function Page() {
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const auth = useContext(FirebaseAuthContext);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const email = e.currentTarget.email.value;
    const password = e.currentTarget.password.value;

    setErrorMessage(null);

    signInWithEmailAndPassword(auth!, email, password)
      .then(() => {
        router.push("/");
      })
      .catch((err: FirebaseError) => {
        setErrorMessage(
          authErrorMessage[err.code as keyof typeof authErrorMessage] ||
            "Terjadi kesalahan saat masuk ke akun Anda",
        );
      });
  }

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
            Masuk Kembali ke Akun Mu
          </h1>
          {errorMessage && (
            <p className="text-red-500 text-sm text-center">{errorMessage}</p>
          )}
        </CardHeader>
        <form onSubmit={login}>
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
            <Input
              isRequired
              required
              endContent={
                <button
                  className="focus:outline-none"
                  type="button"
                  onClick={() => setPasswordVisible(!passwordVisible)}
                >
                  {passwordVisible ? (
                    <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                  ) : (
                    <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                  )}
                </button>
              }
              label="Password"
              labelPlacement="outside"
              name="password"
              radius="none"
              type={passwordVisible ? "text" : "password"}
              variant="faded"
            />
            <Link
              className="text-sm text-center text-default-400"
              href={"/reset"}
            >
              Lupa Password?
            </Link>
          </CardBody>
          <CardFooter className="mt-10 flex flex-col gap-y-4">
            <Button
              className="w-full font-semibold"
              color="primary"
              radius="none"
              type="submit"
            >
              Masuk Kembali
            </Button>
            <Link className="w-full" href={"/register"}>
              <Button className="w-full" color="default" radius="none">
                Buat Akun
              </Button>
            </Link>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
