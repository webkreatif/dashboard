"use client"

import { FirebaseUserContext } from "@/stores/FirebaseUserStore"
import { useQuery } from "@tanstack/react-query"
import { Button, Card, Descriptions, DescriptionsProps, message, Steps } from "antd"
import { useRouter, useSearchParams } from "next/navigation"
import { useContext, useEffect, useState } from "react"
import { getPaymentMethod } from "../order/hosting/[slug]/actions"
import Image from "next/image"
import { Method } from "@/types"
import { getProductDetail, renew } from "./actions"
import { getDetail } from "../wordpress-hosting/detail/actions"
import Loading from "@/components/loading"
import { formatCurrency } from "@/lib/formatCurrency"
import { getGross } from "../wordpress-hosting/order/actions"

export default function Page() {
    const [messageApi, contextHolder] = message.useMessage()
    const [current, setCurrent] = useState(0)
    const user = useContext(FirebaseUserContext)
    const searchParams = useSearchParams()
    const router = useRouter()

    const [details, setDetails] = useState<{
        duration: number
        payment: Method | null
        gross?: {
            amount: number
            tax: number
        }
    }>({
        duration: 1,
        payment: null,
    })

    const renewProduct = useQuery({
        queryKey: ["renew-product", searchParams.get("id")],
        queryFn: async () => {
            const token = await user?.getIdToken()
            return getDetail({
                id: searchParams.get("id")!,
                token: token!
            })
        },
        enabled: !!user
    })

    const productDetail = useQuery({
        queryKey: ["product-detail", searchParams.get("id")],
        queryFn: async () => {
            return getProductDetail(renewProduct.data?.variant!, renewProduct.data?.type!)
        },
        enabled: !!renewProduct.data
    })

    useEffect(() => {
        if (!details.payment || !details.duration) return;

        getGross(
            productDetail.data!.price,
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
    }, [details.payment, details.duration]);

    function nextStep() {
        if (!details.duration || !details.payment)
            return messageApi.error("Data wajib diisi");

        setCurrent((prev) => prev + 1);
        window.scrollTo(0, 0);
    }

    const methods = useQuery({
        queryKey: ["payment-method"],
        queryFn: async () => {
            const token = await user?.getIdToken()
            return getPaymentMethod(token!)
        },
        enabled: !!user
    })

    if (!user || methods.isPending || productDetail.isPending) {
        return <Loading />;
    }

    const descItem: DescriptionsProps["items"] = [
        {
            label: "Nama Paket",
            children: productDetail.data?.name || "-",
        },
        {
            label: "Durasi hosting",
            children: `${details.duration} Bulan`,
        },
        {
            label: "Metode pembayaran",
            children: details.payment?.name || "-",
        },
        {
            label: "Harga perbulan",
            children: productDetail.data ? formatCurrency(productDetail.data.price) : "-",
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

    function renewProductAction() {
        user!.getIdToken().then((token) => {
            renew(
                searchParams.get("id")!,
                details.payment!.code,
                details.duration,
                token
            ).then((data) => {
                if (!data) {
                    messageApi.error("Pembayaran gagal");
                    return;
                }

                router.push(data.redirectUrl);
            })
        })
    }

    function Step1() {
        if (methods.isPending || productDetail.isPending) return <Loading />

        return (
            <Card className="mt-10">
                <div>
                    <h2 className="font-semibold text-xl">1. Pilih durasi hosting</h2>

                    <div className="flex flex-wrap gap-3 mt-5">
                        {Array.from({ length: 12 }, (_, index) => {
                            return (
                                <Button
                                    key={index}
                                    type={details.duration === index + 1 ? "primary" : "default"}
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
                    <h2 className="font-semibold text-xl">2. Pilih metode pembayaran</h2>

                    <div className="flex flex-wrap gap-3 mt-5">
                        {methods.data?.map((method) => (
                            <Button
                                key={method.code}
                                type={
                                    details.payment?.code === method.code ? "primary" : "default"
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

                <Descriptions className="mt-10" items={descItem} />

                <div className="flex justify-end">
                    <Button className="mt-10" type="primary" onClick={() => nextStep()}>
                        Lanjut
                    </Button>
                </div>
            </Card>
        )
    }

    function Step2() {
        return (
            <Card>
                <Descriptions items={descItem} />

                <div className="justify-between items-center flex">
                    <Button
                        className="mt-10"
                        onClick={() => setCurrent((prev) => prev - 1)}
                    >
                        Kembali
                    </Button>
                    <Button
                        className="mt-10"
                        type="primary"
                        onClick={renewProductAction}
                    >
                        Bayar
                    </Button>
                </div>
            </Card>
        )
    }

    const orderSteps = [
        {
            title: "Konfigurasi",
            content: <Step1 />,
        },
        {
            title: "Detail",
            content: <Step2 />,
        }
    ];

    return (
        <main>
            {contextHolder}

            <Card className="mb-10 lg:sticky top-6 z-10">
                <Steps items={orderSteps} current={current} />
            </Card>

            {
                orderSteps[current].content
            }
        </main>
    )
}