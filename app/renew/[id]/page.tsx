"use client";

import { useContext, useEffect, useState } from "react";
import { Divider, Button, Card, message, Form, Select as Sel } from "antd";
import { useParams, useRouter } from "next/navigation";
import Turnstile, { useTurnstile } from "react-turnstile";
import Image from "next/image";

import { getDetail, renew } from "./actions";

import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { getGross, getPaymentMethod, getVariantData } from "@/app/order/hosting/[slug]/actions";
import { turnstileSiteKey } from "@/config/turnstile";
import { formatCurrency } from "@/lib/formatCurrency";

export default function Page() {
  const [messageApi, contextHolder] = message.useMessage();
  const turnstile = useTurnstile();
  const router = useRouter();
  const user = useContext(FirebaseUserContext);
  const { id } = useParams() as { id: string };
  const [data, setData] = useState<any>(null);
  const [paymentMethods, setPaymentMethods] = useState<any[]>();
  const [variantData, setVariantData] = useState<any>();

  const [price, setPrice] = useState<{
    tax: number;
    gross: number;
  }>({ tax: 0, gross: 0 });
  const [captchaToken, setCaptchaToken] = useState<string | null>();
  const [hostingDuration, setHostingDuration] = useState<string>("1");

  useEffect(() => {
    user?.getIdToken().then((token) => {
      getDetail(id, token).then((res) => {
        setData(res);
        getVariantData(res.variant).then((variantRes) => {
          console.log(variantRes);
          setVariantData(variantRes);
        })
      });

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

    if (!user || !data) return;

    const values = form as unknown as {
      duration: string;
      paymentMethod: string;
      env: { name: string; value: string }[];
    };

    if (!values.duration || !values.paymentMethod) return;

    setHostingDuration(values.duration);

    user?.getIdToken().then((token) => {
      getGross(
        variantData.price_per_day,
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

  function makeRenew(form: FormData) {
    const values = form as unknown as {
      duration: string;
      paymentMethod: string;
    };

    if (!captchaToken) return captchaInvalid();

    if (!values.duration || !values.paymentMethod) return;

    user?.getIdToken().then((token) => {
      renew(
        id,
        values.paymentMethod,
        parseInt(values.duration),
        captchaToken,
        token,
      ).then((res) => {
        if (!res) return messageApi.error("Gagal melakukan perpanjangan");

        router.push(res.redirectUrl);
      });
    });
  }

  return (
    <main className="py-10 text-foreground">
      {contextHolder}

      <Navbar />

      <Divider className="my-5" />

      {data && variantData ? (
        <Form
          className="grid md:grid-cols-3 lg:grid-cols-4 gap-5"
          onFinish={makeRenew}
          onValuesChange={getPrice}
        >
          <div className="md:col-span-2">
            <h1 className="text-2xl font-semibold capitalize">
              Perpanjang {data.type.toLowerCase()}
            </h1>
            <p className="mt-2">{data.name}</p>

            <div className="mt-10">
              <h2 className="font-semibold text-xl">
                1. Pilih durasi perpanjangan
              </h2>
              <Form.Item
                name="duration"
                rules={[
                  {
                    required: true,
                    message: "Durasi perpanjangan wajib diisi",
                  },
                ]}
              >
                <Sel
                  showSearch
                  className="mt-5"
                  notFoundContent={null}
                  options={Array.from({ length: 30 }, (_, index) => ({
                    value: (index + 1).toString(),
                    label: (index + 1).toString() + " Hari",
                  }))}
                  placeholder="Pilih durasi perpanjangan"
                />
              </Form.Item>

              <h2 className="font-semibold text-xl">
                2. Pilih metode pembayaran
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
                  <Sel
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

              <Turnstile
                className="mt-10"
                refreshExpired="auto"
                sitekey={turnstileSiteKey}
                onExpire={() => setCaptchaToken(null)}
                onVerify={(token) => setCaptchaToken(token)}
              />
            </div>
          </div>

          <div className="hidden lg:block" />

          <Card className="h-fit" title="Informasi Perpanjangan">
            <div className="space-y-2">
              <p className="font-semibold">Nama Produk: {data.name}</p>
            </div>
            <Divider className="my-5" />
            <div className="space-y-2">
              <p>
                Harga:{" "}
                {formatCurrency(variantData.price_per_day)}{" "}
                / Hari
              </p>
              <p>Pajak: {formatCurrency(price.tax)}</p>
              <p className="font-semibold">
                Durasi perpanjangan: {hostingDuration} Hari
              </p>
            </div>

            <p className="font-semibold mt-5 text-xl">
              Total: {formatCurrency(price.gross + price.tax)}
            </p>

            <Button
              className="w-full font-semibold mt-10"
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
    </main>
  );
}
