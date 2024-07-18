"use client";

import { useContext, useEffect, useState } from "react";
import { Divider } from "@nextui-org/divider";
import { Card, CardBody, CardFooter, CardHeader } from "@nextui-org/card";
import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Select, SelectItem } from "@nextui-org/select";
import Turnstile, { useTurnstile } from "react-turnstile";
import toast from "react-hot-toast";

import {
  createOrder,
  getGross,
  getPaymentMethod,
  getVariantData,
} from "./actions";

import Loading from "@/components/loading";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import Navbar from "@/components/navbar";

export default function Page() {
  const router = useRouter();
  const turnstile = useTurnstile();
  const [data, setData] = useState<any | null>();
  const [paymentMethods, setPaymentMethods] = useState<
    { key: string; label: string }[] | null
  >();
  const { slug } = useParams() as { slug: string };
  const user = useContext(FirebaseUserContext);

  const [duration, setDuration] = useState<string | null>("1");
  const [paymentMethod, setPaymentMethod] = useState<string | null>("Qris");
  const [envData, setEnvData] = useState<{ name: string; value: string }[]>([]);
  const [price, setPrice] = useState<{
    tax: number;
    gross: number;
  }>({ tax: 0, gross: 0 });

  const [formDisabled, setFormDisabled] = useState<boolean>(true);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaDone, setCaptchaDone] = useState<boolean>(false);

  useEffect(() => {
    if (!data) {
      getVariantData(slug).then((res) => {
        if (res.status.toLowerCase() !== "published")
          return router.push("/hosting");

        setData(res);
        setEnvData(
          res.env.map((env: any) => ({
            name: env.name,
            value: env.default_value,
          })),
        );
      });
    }
  }, []);

  useEffect(() => {
    user?.getIdToken().then((token) => {
      getPaymentMethod(token).then((res) => {
        setPaymentMethods(res.map((item: any) => ({ key: item, label: item })));
      });
    });
  }, [user]);

  useEffect(() => {
    if (!user || !duration || !paymentMethod || !data) return;
    user?.getIdToken().then((token) => {
      setFormDisabled(true);
      getGross(
        data.price_per_day,
        parseInt(duration!),
        paymentMethod!.toLowerCase(),
        token,
      ).then((res) => {
        setPrice({ gross: res.grossAmount, tax: res.tax });
        setFormDisabled(false);
      });
    });
  }, [user, duration, paymentMethod, data]);

  function handleOrder() {
    user?.getIdToken().then((token) => {
      setCaptchaDone(false);
      createOrder(
        slug,
        captchaToken!,
        token,
        envData!,
        paymentMethod!.toLowerCase(),
        parseInt(duration!),
      ).then((res) => {
        if (!res) return captchaInvalid();

        switch (paymentMethod?.toLowerCase()) {
          case "qris":
            router.push(res.redirectUrl + "#/other-qris");
            break;

          default:
            router.push(
              res.redirectUrl +
                `#/bank-transfer/${paymentMethod?.toLowerCase()}-va`,
            );
            break;
        }
      });
    });
  }

  function captchaInvalid() {
    toast.custom(
      () => (
        <Card className="border-red-500 border">
          <CardBody className="font-semibold">❌ Captcha tidak valid</CardBody>
        </Card>
      ),
      {
        position: "top-right",
      },
    );
    turnstile.reset();
    setCaptchaDone(false);
    setFormDisabled(false);
  }

  function updateEnv(name: string, value: string) {
    const newEnv = [...envData!];
    const index = newEnv.findIndex((item) => item.name === name);

    newEnv[index] = { name, value };
    setEnvData(newEnv);
  }

  function handlePlaceOrder() {
    setCaptchaDone(true);
    setFormDisabled(true);

    document.getElementById("order-card")?.scrollIntoView();
  }

  return (
    <main className="py-10">
      <Navbar />

      <Divider className="my-5" />

      <section>
        {data ? (
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-5">
            <div className="md:col-span-2">
              <h1 className="font-semibold text-3xl">{data.title}</h1>

              <div className="mt-5">
                <h2 className="font-semibold">Spesifikasi</h2>
                <ul className="mt-2">
                  <li>
                    ▪ Cpu <span className="font-semibold">{data.cpu}</span>
                  </li>
                  <li>
                    ▪ Ram <span className="font-semibold">{data.ram} MB</span>
                  </li>
                  <li>
                    ▪ Storage{" "}
                    <span className="font-semibold">{data.storage} GB</span>
                  </li>
                </ul>
              </div>

              <Divider className="my-5" />

              <form
                className="space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  handlePlaceOrder();
                }}
              >
                <h1 className="text-2xl font-semibold mb-5">Mulai order</h1>

                <div className="space-y-10">
                  <div>
                    <h2 className="font-semibold text-xl">
                      1. Masukkan durasi hosting
                    </h2>
                    <Select
                      isRequired
                      required
                      className="mt-5 text-white"
                      defaultSelectedKeys={["1"]}
                      isDisabled={formDisabled}
                      items={Array.from({ length: 30 }, (_, index) => ({
                        key: (index + 1).toString(),
                        label: (index + 1).toString() + " Hari",
                      }))}
                      label="Durasi hosting"
                      name="duration"
                      placeholder="Pilih durasi hosting"
                      scrollShadowProps={{
                        isEnabled: false,
                      }}
                      selectionMode="single"
                      onChange={(item) => setDuration(item.target.value)}
                    >
                      {(day) => (
                        <SelectItem key={day.key} className="text-white">
                          {day.label}
                        </SelectItem>
                      )}
                    </Select>
                  </div>

                  <div>
                    <h2 className="font-semibold text-xl mb-5">
                      2. Masukkan konfigurasi hosting
                    </h2>
                    {data.env && data.env.length > 0 ? (
                      data.env.map((env: any) => (
                        <div key={env.name}>
                          <Input
                            isRequired
                            required
                            className="mt-5"
                            defaultValue={env.default_value}
                            description={env.description}
                            isDisabled={formDisabled}
                            label={env.name}
                            name={`env-${env.name}`}
                            placeholder={env.placeholder}
                            onValueChange={(v) => updateEnv(env.name, v)}
                          />
                        </div>
                      ))
                    ) : (
                      <p>Tidak ada konfigurasi diperlukan</p>
                    )}
                  </div>

                  <div>
                    <h2 className="font-semibold text-xl mb-5">
                      3. Pilih metode pembayaran
                    </h2>
                    {paymentMethods && paymentMethods.length > 0 ? (
                      <Select
                        isRequired
                        required
                        className="mt-5 text-white"
                        classNames={{
                          value: "capitalize",
                        }}
                        defaultSelectedKeys={["qris"]}
                        isDisabled={formDisabled}
                        items={paymentMethods}
                        label="Metode pembayaran"
                        placeholder="Pilih metode pembayaran"
                        scrollShadowProps={{
                          isEnabled: false,
                        }}
                        selectionMode="single"
                        onChange={(item) => setPaymentMethod(item.target.value)}
                      >
                        {(day) => (
                          <SelectItem
                            key={day.key}
                            className="text-white capitalize"
                          >
                            {day.label}
                          </SelectItem>
                        )}
                      </Select>
                    ) : (
                      <p>Metode pembayaran tidak tersedia</p>
                    )}
                  </div>
                </div>

                <div className="space-y-5 pt-10">
                  <Turnstile
                    refreshExpired="auto"
                    sitekey="1x00000000000000000000AA"
                    onVerify={(token) => setCaptchaToken(token)}
                  />
                  <Button
                    className="w-full font-semibold"
                    color="primary"
                    isDisabled={formDisabled}
                    type="submit"
                  >
                    Order Sekarang
                  </Button>
                  <p className="text-xs">
                    Dengan mengorder anda menyetujui{" "}
                    <Link className="text-blue-500" href="/tos">
                      Syarat dan Ketentuan
                    </Link>{" "}
                    yang berlaku*
                  </p>
                </div>
              </form>
            </div>

            <div className="hidden lg:block" />
            <Divider className="my-5 md:hidden" />

            <Card className="w-full h-fit md:sticky md:top-10" id="order-card">
              <CardHeader className="w-full">
                <h1 className="text-center font-semibold md:text-2xl w-full">
                  Informasi Order
                </h1>
              </CardHeader>
              <CardBody>
                <div className="">
                  <div className="space-y-2">
                    <p className="font-semibold">Nama Produk: {data.title}</p>
                    <span>
                      <p className="font-semibold">Spesifikasi:</p>
                      <ul className="mt-1">
                        <li>▪ vCpu: {data.cpu}</li>
                        <li>▪ Ram: {data.ram} MB</li>
                        <li>▪ Storage: {data.storage} GB</li>
                      </ul>
                    </span>
                  </div>
                  <Divider className="my-5" />
                  <div className="space-y-2">
                    <p>
                      Harga:{" "}
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                      }).format(data.price_per_day)}{" "}
                      / Hari
                    </p>
                    <p>
                      Pajak:{" "}
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                      }).format(price.tax)}
                    </p>
                    <p className="font-semibold">
                      Durasi hosting: {duration} Hari
                    </p>
                  </div>
                </div>
                <p className="font-semibold mt-5 text-xl">
                  Total:{" "}
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                  }).format(price.gross)}
                </p>
              </CardBody>
              <CardFooter>
                <Button
                  className="w-full font-semibold"
                  color="primary"
                  isDisabled={!captchaDone}
                  onClick={() => handleOrder()}
                >
                  Bayar{" "}
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                  }).format(price.gross)}
                </Button>
              </CardFooter>
            </Card>
          </div>
        ) : (
          <Loading fullScreen={false} />
        )}
      </section>
    </main>
  );
}
