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
  const { slug } = useParams() as { slug: string };
  const router = useRouter();
  const turnstile = useTurnstile();
  const user = useContext(FirebaseUserContext);

  const [field, setField] = useState<any | null>();
  const [data, setData] = useState<{
    duration: string,
    paymentMethod: string,
    env: { name: string; value: string }[];
    captchaToken?: string;
  }>({
    duration: "1",
    paymentMethod: "Qris",
    env: [],
  })

  const [paymentMethods, setPaymentMethods] = useState<
    { key: string; label: string }[] | null
  >();

  const [formDisabled, setFormDisabled] = useState<boolean>(true);

  const [price, setPrice] = useState<{
    tax: number;
    gross: number;
  }>({ tax: 0, gross: 0 });

  useEffect(() => {
    if (!field) {
      getVariantData(slug).then((res) => {
        if (res.status.toLowerCase() !== "published")
          return router.push("/hosting");

        setField(res);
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
    if (!user || !data || !field) return;
    user?.getIdToken().then((token) => {
      setFormDisabled(true);
      getGross(
        field.price_per_day,
        parseInt(data?.duration!),
        data?.paymentMethod!.toLowerCase()!,
        token,
      ).then((res) => {
        setPrice({ gross: res.grossAmount, tax: res.tax });
        setFormDisabled(false);
      });
    });
  }, [user, data.duration, data.paymentMethod, field]);

  function captchaInvalid() {
    toast.custom(
      () => (
        <Card className="border-red-500 border">
          <CardBody className="font-semibold">❌ Captcha tidak valid</CardBody>
        </Card>
      ),
      {
        position: "bottom-right",
      },
    );
    turnstile.reset();
    setFormDisabled(false);
  }

  function updateEnv(name: string, value: string) {
    const newEnv = [...data?.env!];
    const index = newEnv.findIndex((item) => item.name === name);

    newEnv[index] = { name, value };

    setData((prev) => {
      return {
        ...prev,
        env: newEnv,
      };
    })
  }

  function lockForm(form: FormData) {
    if (!form.get("cf-turnstile-response") || form.get("cf-turnstile-response") === '') return;

    setData({ ...data, captchaToken: form.get("cf-turnstile-response") as string });

    setFormDisabled(true);
    document.getElementById("order-card")?.scrollIntoView();
  }

  function makeOrder() {
    user?.getIdToken().then((token) => {
      createOrder({
        slug,
        captchaToken: data.captchaToken!,
        userToken: token,
        env: data.env,
        method: data.paymentMethod,
        duration: parseInt(data.duration)
      }).then((res) => {
        if (!res) return captchaInvalid();

        switch (data?.paymentMethod?.toLowerCase()) {
          case "qris":
            router.push(res.redirectUrl + "#/other-qris");
            break;

          default:
            router.push(
              res.redirectUrl +
              `#/bank-transfer/${data?.paymentMethod?.toLowerCase()}-va`,
            );
            break;
        }
      });
    });
  }

  return (
    <main className="py-10">
      <Navbar />

      <Divider className="my-5" />

      <section>
        {field ? (
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-5">
            <div className="md:col-span-2">
              <h1 className="font-semibold text-3xl">{field.title}</h1>

              <div className="mt-5">
                <h2 className="font-semibold">Spesifikasi</h2>
                <ul className="mt-2">
                  <li>
                    ▪ Cpu <span className="font-semibold">{field.cpu}</span>
                  </li>
                  <li>
                    ▪ Ram <span className="font-semibold">{field.ram} MB</span>
                  </li>
                  <li>
                    ▪ Storage{" "}
                    <span className="font-semibold">{field.storage} GB</span>
                  </li>
                </ul>
              </div>

              <Divider className="my-5" />

              <form
                className="space-y-5"
                action={lockForm}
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
                      onChange={(item) => setData({ ...data, duration: item.target.value })}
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
                    {field.env && field.env.length > 0 ? (
                      field.env.map((env: any) => (
                        <div key={env.name}>
                          <Input
                            isRequired
                            required
                            className="mt-5"
                            defaultValue={env.default_value}
                            description={env.description}
                            isDisabled={formDisabled}
                            label={env.name}
                            name={"env"}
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
                        name="paymentMethod"
                        placeholder="Pilih metode pembayaran"
                        scrollShadowProps={{
                          isEnabled: false,
                        }}
                        selectionMode="single"
                        onChange={(item) => setData({ ...data, paymentMethod: item.target.value })}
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
                    <p className="font-semibold">Nama Produk: {field.title}</p>
                    <span>
                      <p className="font-semibold">Spesifikasi:</p>
                      <ul className="mt-1">
                        <li>▪ vCpu: {field.cpu}</li>
                        <li>▪ Ram: {field.ram} MB</li>
                        <li>▪ Storage: {field.storage} GB</li>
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
                      }).format(field.price_per_day)}{" "}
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
                      Durasi hosting: {data.duration} Hari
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
                  isDisabled={data.captchaToken ? false : true}
                  onClick={() => makeOrder()}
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
