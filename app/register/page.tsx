"use client";

import { Card, CardHeader, CardBody, CardFooter } from "@nextui-org/card";
import { Input } from "@nextui-org/input";
import { Button } from "@nextui-org/button";
import Image from "next/image";
import Link from "next/link";
import { useContext, useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { useRouter } from "next/navigation";

import { registerAccount } from "./actions";

import { EyeSlashFilledIcon } from "@/components/icons/EyeSlashFilledIcon";
import { EyeFilledIcon } from "@/components/icons/EyeFilledIco";
import { FirebaseAuthContext } from "@/stores/FirebaseAuthStore";
import { authErrorMessage } from "@/config/errorMessage";

export default function Page() {
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const firebaseAuth = useContext(FirebaseAuthContext);

  function register(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const username = e.currentTarget.username.value;
    const fullName = e.currentTarget.fullName.value;
    const phoneNumber = e.currentTarget.phoneNumber.value;
    const address = e.currentTarget.address.value;
    const city = e.currentTarget.city.value;
    const state = e.currentTarget.state.value;
    const zip = e.currentTarget.zip.value;
    const country = "ID";

    const email = e.currentTarget.email.value;

    const password = e.currentTarget.password.value;
    const confirmPassword = e.currentTarget.confirmPassword.value;

    setErrorMessage(null);

    if (password !== confirmPassword) {
      setErrorMessage("Password dan konfirmasi password tidak sama");

      return;
    }

    createUserWithEmailAndPassword(firebaseAuth!, email, password)
      .then((res) => {
        registerAccount(
          {
            username,
            fullName,
            phoneNumber,
            address,
            city,
            state,
            zip,
            country,
          },
          res.user.uid,
        ).then((success) => {
          if (success) {
            router.push("/");
          } else {
            setErrorMessage("Terjadi kesalahan saat membuat akun Anda");
          }
        });
      })
      .catch((err: FirebaseError) => {
        setErrorMessage(
          authErrorMessage[err.code as keyof typeof authErrorMessage] ||
            "Terjadi kesalahan saat membuat akun Anda",
        );
      });
  }

  return (
    <main className="flex justify-center items-center min-h-screen pt-6">
      <Card
        className="px-6 py-4 rounded-none w-full max-w-screen-sm"
        shadow="md"
      >
        <CardHeader className="flex flex-col gap-y-6">
          <Image
            alt="Logo"
            height={100}
            src="/logo-transparent.png"
            width={100}
          />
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
                <Input
                  isRequired
                  required
                  label="Nama Pengguna"
                  labelPlacement="outside"
                  name="username"
                  radius="none"
                  variant="faded"
                />
                <Input
                  isRequired
                  required
                  label="Nama Lengkap"
                  labelPlacement="outside"
                  name="fullName"
                  radius="none"
                  variant="faded"
                />
              </div>
              <div className="md:flex gap-x-4">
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
                  label="Nomor Telepon"
                  labelPlacement="outside"
                  name="phoneNumber"
                  radius="none"
                  variant="faded"
                />
              </div>
            </div>
            <div>
              <h2 className="text-base md:text-lg">Alamat Pembayaran</h2>
              <div className="md:flex gap-x-4">
                <Input
                  isRequired
                  required
                  label="Alamat"
                  labelPlacement="outside"
                  name="address"
                  radius="none"
                  variant="faded"
                />
                <Input
                  isRequired
                  required
                  label="Kota"
                  labelPlacement="outside"
                  name="city"
                  radius="none"
                  variant="faded"
                />
              </div>
              <div className="md:flex gap-x-4">
                <Input
                  isRequired
                  required
                  label="Provinsi"
                  labelPlacement="outside"
                  name="state"
                  radius="none"
                  variant="faded"
                />
                <Input
                  isRequired
                  required
                  label="Kode Pos"
                  labelPlacement="outside"
                  name="zip"
                  radius="none"
                  variant="faded"
                />
              </div>
            </div>
            <div>
              <h2 className="text-base md:text-lg">Informasi Akun</h2>
              <div className="md:flex gap-x-4">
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
                <Input
                  isRequired
                  required
                  endContent={
                    <button
                      className="focus:outline-none"
                      type="button"
                      onClick={() =>
                        setConfirmPasswordVisible(!confirmPasswordVisible)
                      }
                    >
                      {confirmPasswordVisible ? (
                        <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                      ) : (
                        <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                      )}
                    </button>
                  }
                  label="Konfirmasi Password"
                  labelPlacement="outside"
                  name="confirmPassword"
                  radius="none"
                  type={confirmPasswordVisible ? "text" : "password"}
                  variant="faded"
                />
              </div>
            </div>
          </CardBody>
          <CardFooter className="mt-10 flex flex-col gap-y-4">
            <Button
              className="w-full font-semibold"
              color="primary"
              radius="none"
              type="submit"
            >
              Buat Akun
            </Button>
            <Link className="w-full" href={"/login"}>
              <Button className="w-full" color="default" radius="none">
                Masuk Akun
              </Button>
            </Link>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
