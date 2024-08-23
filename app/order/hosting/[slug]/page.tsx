"use client";

import { useContext, useEffect, useState } from "react";
import { Divider, Card, Button, message, Form, Input, Select } from "antd";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Turnstile, { useTurnstile } from "react-turnstile";
import Image from "next/image";

import {
  createOrder,
  getGross,
  getPaymentMethod,
  getVariantData,
} from "./actions";

import Loading from "@/components/loading";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import Navbar from "@/components/navbar";
import { turnstileSiteKey } from "@/config/turnstile";
import { formatCurrency } from "@/lib/formatCurrency";

export default function Page() {
  const [messageApi, contextHolder] = message.useMessage();
  const { slug } = useParams() as { slug: string };
  const router = useRouter();
  const turnstile = useTurnstile();
  const user = useContext(FirebaseUserContext);

  const [captchaToken, setCaptchaToken] = useState<string | null>();
  const [field, setField] = useState<any | null>();

  const [paymentMethods, setPaymentMethods] = useState<any[]>();

  const [hostingDuration, setHostingDuration] = useState<string>("1");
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
        setPaymentMethods(res);
      });
    });
  }, [user]);

  function getPrice(value: Map<string, string>, form: FormData) {
    if (
      Object.keys(value)[0] !== "duration" &&
      Object.keys(value)[0] !== "paymentMethod"
    )
      return;

    if (!user || !field) return;

    const values = form as unknown as {
      duration: string;
      paymentMethod: string;
      env: { name: string; value: string }[];
    };

    if (!values.duration || !values.paymentMethod) return;

    setHostingDuration(values.duration);

    user?.getIdToken().then((token) => {
      getGross(
        field.price_per_day,
        parseInt(values?.duration!),
        values.paymentMethod,
        token,
      ).then((res) => {
        setPrice({ gross: res.grossAmount, tax: res.tax });
      });
    });
  }

  function captchaInvalid() {
    messageApi.error("Captcha tidak valid");
    turnstile.reset();
  }

  function placeOrder(form: FormData) {
    const values = form as unknown as {
      duration: string;
      paymentMethod: string;
      env: { name: string; value: string }[];
    };

    values.env = Object.keys(values.env).map((key) => {
      return {
        name: key,
        // @ts-ignore
        value: values.env[key],
      };
    });

    if (!captchaToken) return captchaInvalid();

    user?.getIdToken().then((token) => {
      createOrder({
        slug,
        userToken: token,
        captchaToken: captchaToken!,
        env: values.env,
        method: values.paymentMethod,
        duration: parseInt(values.duration),
      }).then((res) => {
        if (!res?.success) return messageApi.error(res?.message);
        router.push(res.redirectUrl);
      });
    });
  }

  return (
    <main className="py-10">
      {contextHolder}

      <Navbar />

      <Divider className="my-5" />

      <section>
        {field ? (
          <Form
            className="grid md:grid-cols-3 lg:grid-cols-4 gap-5"
            onFinish={placeOrder}
            onValuesChange={getPrice}
          >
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

              <div>
                <h1 className="text-2xl font-semibold mb-5">Mulai order</h1>

                <h2 className="font-semibold text-xl">
                  1. Masukkan durasi hosting
                </h2>
                <Form.Item
                  name={"duration"}
                  rules={[
                    {
                      required: true,
                      message: "Durasi hosting wajib diisi",
                    },
                  ]}
                >
                  <Select
                    showSearch
                    className="mt-5"
                    notFoundContent={null}
                    options={Array.from({ length: 30 }, (_, index) => ({
                      value: (index + 1).toString(),
                      label: (index + 1).toString() + " Hari",
                    }))}
                    placeholder="Pilih durasi hosting"
                  />
                </Form.Item>

                <h2 className="font-semibold text-xl mb-5">
                  2. Masukkan konfigurasi hosting
                </h2>
                {field.env && field.env.length > 0 ? (
                  field.env.map((env: any) => (
                    <Form.Item
                      key={env.name}
                      initialValue={env.default_value}
                      name={["env", env.name]}
                      rules={[
                        {
                          required: true,
                          message: `${env.name} wajib diisi`,
                        },
                      ]}
                    >
                      <Input
                        addonBefore={env.description}
                        className=""
                        placeholder={env.name}
                      />
                    </Form.Item>
                  ))
                ) : (
                  <p>Tidak ada konfigurasi diperlukan</p>
                )}

                <h2 className="font-semibold text-xl">
                  3. Pilih metode pembayaran
                </h2>
                <Form.Item
                  name={"paymentMethod"}
                  rules={[
                    {
                      required: true,
                      message: "Metode pembayaran wajib diisi",
                    },
                  ]}
                >
                  {paymentMethods && paymentMethods.length > 0 ? (
                    <Select
                      showSearch
                      className="mt-5"
                      labelRender={(label) => label.key}
                      notFoundContent={null}
                      options={paymentMethods?.map((method) => ({
                        value: method.code,
                        key: method.name,
                        label: (
                          <div className="flex items-center gap-x-3">
                            <Image
                              alt={method.name}
                              height={50}
                              src={method.icon_url}
                              width={50}
                            />
                            <div>
                              <p className="font-semibold">{method.name}</p>
                              <p>
                                Fee: {formatCurrency(method.fee_customer.flat)}{" "}
                                {method.fee_customer.percent
                                  ? `+ ${method.fee_customer.percent}%`
                                  : ""}
                              </p>
                            </div>
                          </div>
                        ),
                      }))}
                      placeholder="Pilih durasi hosting"
                    />
                  ) : (
                    <p>Metode pembayaran tidak tersedia</p>
                  )}
                </Form.Item>

                <div className="space-y-5">
                  <Turnstile
                    refreshExpired="auto"
                    sitekey={turnstileSiteKey}
                    onExpire={() => setCaptchaToken(null)}
                    onVerify={(token) => setCaptchaToken(token)}
                  />

                  <Button
                    className="w-full font-semibold"
                    htmlType="submit"
                    type="primary"
                  >
                    Order Sekarang
                  </Button>
                  <p className="text-xs">
                    Dengan mengorder anda menyetujui{" "}
                    <Link
                      className="text-blue-500"
                      href="https://www.webkreatif.id/tos"
                    >
                      Syarat dan Ketentuan
                    </Link>{" "}
                    yang berlaku*
                  </p>
                </div>
              </div>
            </div>

            <div className="hidden lg:block" />
            <Divider className="my-5 md:hidden" />

            <Card
              className="w-full h-fit md:sticky md:top-10"
              id="order-card"
              title="Informasi Order"
            >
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
                <p>Harga: {formatCurrency(field.price_per_day)} / Hari</p>
                <p>Pajak: {formatCurrency(price.tax)}</p>
                <p className="font-semibold">
                  Durasi hosting: {hostingDuration} Hari
                </p>
              </div>

              <p className="font-semibold mt-5 text-xl">
                Total: {formatCurrency(price.gross + price.tax)}
              </p>

              <Button
                className="w-full font-semibold mt-5"
                htmlType="submit"
                type="primary"
              >
                Bayar {formatCurrency(price.gross + price.tax)}
              </Button>
            </Card>
          </Form>
        ) : (
          <Loading fullScreen={false} />
        )}
      </section>
    </main>
  );
}
