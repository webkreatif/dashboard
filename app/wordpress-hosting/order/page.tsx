"use client";

import {
  Badge,
  Button,
  Card,
  Descriptions,
  DescriptionsProps,
  Form,
  Input,
  message,
  Select,
  Steps,
} from "antd";
import { useContext, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { getPaymentMethod } from "../../order/hosting/[slug]/actions";

import {
  checkDomainAvailable,
  checkUser,
  createCheckout,
  createWordPressTrial,
  getGross,
  getWordPressProduct,
} from "./actions";

import { formatCurrency } from "@/lib/formatCurrency";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import Loading from "@/components/loading";
import { Method, Pack } from "@/types";

export default function Page() {
  const router = useRouter();
  const user = useContext(FirebaseUserContext);
  const [currentStep, setCurrentStep] = useState(0);

  const methods = useQuery({
    queryKey: ["payment-method"],
    queryFn: async () => {
      const token = await user?.getIdToken();

      return getPaymentMethod(token!);
    },
    enabled: !!user,
  });

  const pckgs = useQuery({
    queryKey: ["wordpress-product"],
    queryFn: async () => {
      return getWordPressProduct();
    },
    enabled: !!user,
  });

  const [messageApi, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<{
    package?: Pack;
    duration: number;
    payment?: Method;
    gross?: {
      tax: number;
      amount: number;
    };
    domain?: string;
    user?: string;
    password?: string;
  }>({
    duration: 1,
  });

  const [selectedDomain, setSelectedDomain] =
    useState<string>(".punyaweb.my.id");

  useEffect(() => {
    if (pckgs.isPending || !details.payment || !details.package) return;

    getGross(
      pckgs.data?.find((pkg) => pkg.id === details.package?.id)?.price!,
      details.duration,
      details.payment!.code,
    ).then((data) => {
      setDetails({
        ...details,
        gross: {
          amount: data.grossAmount,
          tax: data.tax,
        },
      });
    });
  }, [details.payment, details.package, details.duration]);

  function rewindStep() {
    setCurrentStep((prev) => prev - 1);
    window.scrollTo(0, 0);
  }

  function nextStep() {
    if (
      (!details.duration || !details.package || !details.payment) &&
      details.package?.id !== "free"
    )
      return messageApi.error("Data wajib diisi");

    setCurrentStep((prev) => prev + 1);
    window.scrollTo(0, 0);
  }

  function checkout() {
    if (!details.domain || !details.user || !details.password)
      return messageApi.error("Data wajib diisi");

    setLoading(true);

    user
      ?.getIdToken()
      .then(async (token) => {
        if (details.package?.id === "free") {
          return await createWordPressTrial(token, {
            domain: details.domain!,
            password: details.password!,
            username: details.user!,
          }).then((data) => {
            if (!data) return messageApi.error("Gagal membuat order");
            router.push("/wordpress-hosting");
          });
        }

        await createCheckout(
          token,
          {
            data: {
              domain: details.domain!,
              password: details.password!,
              username: details.user!,
            },
            duration: details.duration,
            method: details.payment!.code,
          },
          details.package!.id.toString(),
        ).then((data) => {
          router.push(data.redirectUrl);
        });
      })
      .finally(() => setLoading(false));
  }

  if (!user || methods.isPending || pckgs.isPending) {
    return <Loading />;
  }

  async function setConfiguration(form: FormData) {
    const values = form as unknown as {
      domain: string;
      user: string;
      password: string;
    };

    setDetails({
      ...details,
      domain: values.domain + selectedDomain,
      user: values.user,
      password: values.password,
    });

    nextStep();
    window.scrollTo(0, 0);
  }

  function Step1() {
    if (pckgs.isPending || methods.isPending) return <Loading />;

    const descItem: DescriptionsProps["items"] = [
      {
        label: "Nama Paket",
        children: details.package?.name || "-",
      },
      {
        label: "Durasi hosting",
        children: `${details.duration} Bulan`,
      },
      {
        label: "Metode pembayaran",
        children: details.payment?.name,
      },
      {
        label: "Harga perbulan",
        children:
          pckgs && details.package
            ? formatCurrency(
              pckgs.data?.find((pkg) => pkg.id === details.package?.id)
                ?.price!,
            )
            : "-",
      },
      {
        label: "Estimasi",
        children: details.gross ? formatCurrency(details.gross.amount) : "-",
      },
      {
        label: "Fee",
        children: details.gross ? formatCurrency(details.gross.tax) : "-",
      },
      {
        label: "Total pembayaran",
        children: details.gross
          ? formatCurrency(details.gross.amount + details.gross.tax)
          : "-",
      },
    ];

    return (
      <Card>
        <Card>
          <h1 className="text-2xl font-semibold">WordPress Hosting</h1>
          <p className="mt-2">Pilih Paket Hosting Anda</p>
        </Card>

        <h2 className="font-semibold text-xl mt-10">1. Pilih paket</h2>

        <div className="grid lg:grid-cols-3 mt-5 gap-3">
          {pckgs.data?.map((pkg) => (
            <Badge.Ribbon
              key={pkg.id}
              className={
                pkg.name.toLowerCase().includes("rekomendasi")
                  ? "font-semibold"
                  : "hidden"
              }
              text={"Rekomendasi"}
            >
              <Card
                actions={[
                  <Button
                    key={pkg.id}
                    className="font-semibold w-3/4"
                    type={
                      details.package?.id === pkg.id ? "primary" : "default"
                    }
                    onClick={() => setDetails({ ...details, package: pkg })}
                  >
                    {details.package?.id === pkg.id
                      ? "Paket ini dipilih"
                      : "Pilih paket ini"}
                  </Button>,
                ]}
                className={
                  pkg.name.toLowerCase().includes("rekomendasi")
                    ? "border-primary"
                    : ""
                }
                title={pkg.name}
              >
                <ul className="*:capitalize space-y-2 *:text-center">
                  {pkg.feature.map((feature) => (
                    <li key={feature} className="font-semibold">
                      {feature}
                    </li>
                  ))}
                </ul>

                <p className="text-center font-semibold mt-10">
                  Harga/bulan {formatCurrency(pkg.price)}
                </p>
              </Card>
            </Badge.Ribbon>
          ))}
        </div>
        <Card actions={[,]} className="w-full mt-3" title={"Mini"}>
          <div className="flex">
            <ul className="*:capitalize space-y-2 *:font-">
              <li>1 Website WordPress</li>
              <li>500Mb SSD</li>
              <li>1 Database</li>
              <li>Subdomain Gratis</li>
            </ul>
          </div>

          <div className="flex justify-between items-center mt-10 flex-col lg:flex-row gap-y-5">
            <p className="font-semibold">Gratis untuk 2 hari pertama</p>
            <Button
              className="font-semibold"
              type={
                details.package?.id.toString() === "free"
                  ? "primary"
                  : "default"
              }
              onClick={() =>
                setDetails({
                  ...details,
                  package: {
                    date_updated: null,
                    feature: [],
                    id: "free",
                    name: "Free",
                    price: 0,
                  },
                })
              }
            >
              {details.package?.id.toString() === "free"
                ? "Paket ini dipilih"
                : "Pilih paket ini"}
            </Button>
          </div>
        </Card>

        {details.package?.id !== "free" && (
          <>
            <div className="mt-10">
              <h2 className="font-semibold text-xl">2. Pilih durasi hosting</h2>

              <div className="flex flex-wrap gap-3 mt-5">
                {Array.from({ length: 12 }, (_, index) => {
                  return (
                    <Button
                      key={index}
                      type={
                        details.duration === index + 1 ? "primary" : "default"
                      }
                      onClick={() =>
                        setDetails({ ...details, duration: index + 1 })
                      }
                    >
                      {index + 1} Bulan
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10">
              <h2 className="font-semibold text-xl">
                3. Pilih metode pembayaran
              </h2>

              <div className="flex flex-wrap gap-3 mt-5">
                {methods.data?.map((method) => (
                  <Button
                    key={method.code}
                    type={
                      details.payment?.code === method.code
                        ? "primary"
                        : "default"
                    }
                    onClick={() => setDetails({ ...details, payment: method })}
                  >
                    <Image
                      alt=""
                      className="w-5"
                      height={1000}
                      src={method.icon_url}
                      width={1000}
                    />
                    {method.name}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mt-10">
              <h2 className="font-semibold text-xl">Rincian pembayaran</h2>

              <div className="flex flex-wrap gap-3 mt-5">
                <Descriptions items={descItem} />
              </div>
            </div>
          </>
        )}

        <div className="flex justify-end">
          <Button className="mt-10" type="primary" onClick={() => nextStep()}>
            Lanjut
          </Button>
        </div>
      </Card>
    );
  }

  function Step2() {
    return (
      <Card>
        <h1 className="text-2xl font-semibold">WordPress Hosting</h1>
        <p className="mt-2">Konfigurasi Hosting Anda</p>

        <Form
          initialValues={{
            domain: details.domain,
            user: details.user,
            password: details.password,
          }}
          onFinish={setConfiguration}
        >
          <Card className="mt-10">
            <h2 className="font-semibold">Nama Domain</h2>
            <p>Nama domain yang akan digunakan</p>
            <Form.Item
              hasFeedback
              required
              className="mt-2"
              name={"domain"}
              rules={[
                {
                  required: true,
                  message: "Nama domain harus diisi",
                },
                {
                  min: 3,
                  message: "Nama domain minimal 3 karakter",
                },
                {
                  pattern: /^(?!-)[a-zA-Z0-9-]{1,63}(?<!-)$/g,
                  message: "Nama domain tidak valid",
                },
                {
                  transform: (value) => value + selectedDomain,
                  validator: async (_, value) => {
                    if (!value || value === "") return;

                    const available = await checkDomainAvailable(value);

                    if (!available) {
                      return Promise.reject("Nama domain tidak tersedia");
                    }
                  },
                },
              ]}
              validateDebounce={1000}
            >
              <div className="grid lg:grid-cols-5 gap-3 items-center">
                <Input className="col-span-4" placeholder="domain" />
                <Select
                  defaultValue={selectedDomain}
                  onChange={(value) => setSelectedDomain(value)}
                >
                  <Select.Option value=".punyaweb.my.id">
                    .punyaweb.my.id
                  </Select.Option>
                </Select>
              </div>
            </Form.Item>
            <p className="">
              Nama domain dapat diubah sesuai keinginan di panel hosting
            </p>
          </Card>

          <Card className="mt-5">
            <div>
              <h2 className="font-semibold">Nama User</h2>
              <p>Nama user untuk login ke panel hosting</p>

              <Form.Item
                hasFeedback
                required
                className="mt-2"
                name={"user"}
                rules={[
                  {
                    required: true,
                    message: "Nama user harus diisi",
                  },
                  {
                    min: 3,
                    message: "Nama user minimal 3 karakter",
                  },
                  {
                    pattern: /^[a-zA-Z0-9-]+$/g,
                    message: "Nama user tidak valid",
                  },
                  {
                    validator: async (_, value) => {
                      if (!value) return;

                      if (
                        value.toLowerCase() ===
                        selectedDomain.split(".")[1].toLowerCase()
                      ) {
                        return Promise.reject("Nama user tidak valid");
                      }

                      if (/^[A-Za-z]+$/.test(value)) {
                        return Promise.reject("Nama user tidak valid");
                      }

                      const token = await user?.getIdToken();

                      const available = await checkUser({
                        username: value,
                        token: token!,
                      });

                      if (!available) {
                        return Promise.reject("Nama user sudah digunakan");
                      }
                    },
                  },
                ]}
                validateDebounce={1000}
              >
                <Input placeholder="Nama user" />
              </Form.Item>
            </div>

            <div className="mt-5">
              <h2 className="font-semibold">Password User</h2>
              <p>Password user untuk login ke panel hosting</p>

              <Form.Item
                hasFeedback
                required
                className="mt-2"
                name={"password"}
                rules={[
                  {
                    required: true,
                    message: "Password user harus diisi",
                  },
                  {
                    pattern:
                      /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/g,
                    message:
                      "Password harus mengandung huruf, angka, dan karakter spesial",
                  },
                ]}
              >
                <Input.Password placeholder="Password" />
              </Form.Item>
            </div>
          </Card>

          <div className="flex justify-between mt-10">
            <Button
              className="mr-3"
              type="default"
              onClick={() => rewindStep()}
            >
              Kembali
            </Button>
            <Button
              className=""
              htmlType="submit"
              loading={loading}
              type="primary"
            >
              Lanjut
            </Button>
          </div>
        </Form>
      </Card>
    );
  }

  function Step3() {
    const descItem: DescriptionsProps["items"] = [
      {
        label: "Nama Paket",
        children: details.package?.name || "-",
      },
      {
        label: "Durasi hosting",
        children:
          details.package?.id === "free"
            ? "2 Hari"
            : `${details.duration} Bulan`,
      },
      {
        label: "Metode pembayaran",
        children: details.payment?.name,
        className: details.package?.id === "free" ? "hidden" : "",
      },
      {
        label: "Harga perbulan",
        children:
          pckgs && details.package
            ? formatCurrency(
              pckgs.data?.find((pkg) => pkg.id === details.package?.id)
                ?.price!,
            )
            : "-",
        className: details.package?.id === "free" ? "hidden" : "",
      },
      {
        label: "Estimasi",
        children: details.gross ? formatCurrency(details.gross.amount) : "-",
        className: details.package?.id === "free" ? "hidden" : "",
      },
      {
        label: "Fee",
        children: details.gross ? formatCurrency(details.gross.tax) : "-",
        className: details.package?.id === "free" ? "hidden" : "",
      },
      {
        label: "Total pembayaran",
        children: details.gross
          ? formatCurrency(details.gross.amount + details.gross.tax)
          : "-",
        span: 3,
        className: details.package?.id === "free" ? "hidden" : "",
      },
      {
        label: null,
        children: null,
        span: 3,
      },
      {
        label: "Username panel",
        children: details.user,
        span: 3,
      },
      {
        label: "Password panel",
        children: (
          <Input.Password
            readOnly
            className="w-fit"
            type="password"
            value={details.password}
            variant="borderless"
          />
        ),
        span: 3,
      },
      {
        label: "Domain",
        children: details.domain,
      },
    ];

    return (
      <Card>
        <h1 className="text-xl font-semibold">Detail Order</h1>

        <Descriptions className="mt-10" items={descItem} />

        <div className="mt-20">
          <Descriptions
            className={
              details.package?.id === "free" ? "hidden" : "font-semibold"
            }
            items={[
              {
                label: "Metode pembayaran",
                children: details.payment?.name,
              },
              {
                label: "Total pembayaran",
                children: details.gross
                  ? formatCurrency(details.gross!.amount + details.gross!.tax)
                  : "-",
              },
            ]}
            layout="vertical"
          />

          <div className="mt-10 flex justify-between">
            <Button type="default" onClick={() => rewindStep()}>
              Kembali
            </Button>

            <Button loading={loading} type="primary" onClick={checkout}>
              Bayar Sekarang
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  const orderSteps = [
    {
      title: "Pilih Paket",
      content: <Step1 />,
    },
    {
      title: "Konfigurasi",
      content: <Step2 />,
    },
    {
      title: "Detail",
      content: <Step3 />,
    },
  ];

  const items = orderSteps.map((item) => ({
    key: item.title,
    title: item.title,
  }));

  return (
    <main className="relative">
      {contextHolder}

      <Card className="mb-10 lg:sticky top-6 z-10">
        <Steps current={currentStep} items={items} />
      </Card>

      {orderSteps[currentStep].content}
    </main>
  );
}
