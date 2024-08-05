"use client";

import { useContext, useEffect, useState } from "react";
import { Divider } from "@nextui-org/divider";
import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { getDetail, renew } from "./actions";
import { useParams, useRouter } from "next/navigation";
import { Select, SelectItem } from "@nextui-org/select";
import { getGross, getPaymentMethod } from "@/app/order/hosting/[slug]/actions";
import { Card, CardBody, CardHeader } from "@nextui-org/card";
import Turnstile, { useTurnstile } from "react-turnstile";
import { Button } from "@nextui-org/button";
import toast from "react-hot-toast";
import { turnstileSiteKey } from "@/config/turnstile";

export default function Page() {
    const turnstile = useTurnstile();
    const router = useRouter();
    const user = useContext(FirebaseUserContext);
    const { id } = useParams() as { id: string };
    const [data, setData] = useState<any>(null);
    const [paymentMethods, setPaymentMethods] = useState<
        { key: string; label: string }[] | null
    >();
    const [price, setPrice] = useState<{
        tax: number;
        gross: number;
    }>({ tax: 0, gross: 0 });
    const [extendData, setExntendData] = useState<{
        duration: string,
        paymentMethod: string,
        captchaToken?: string;
    }>({
        duration: "1",
        paymentMethod: "Qris",
    })

    useEffect(() => {
        user?.getIdToken().then(token => {
            getDetail(id, token).then(res => {
                setData(res);
                console.log(res);
            })

            getPaymentMethod(token).then((res) => {
                setPaymentMethods(res.map((item: any) => ({ key: item, label: item })));
            });
        })
    }, [user])

    useEffect(() => {
        if (!user || !data) return;
        user?.getIdToken().then((token) => {
            getGross(
                data.checkouts.filter((cOut: { productId: string }) => cOut.productId === id)[0].price,
                parseInt(extendData?.duration!),
                extendData?.paymentMethod!.toLowerCase()!,
                token,
            ).then((res) => {
                setPrice({ gross: res.grossAmount, tax: res.tax });
                console.log(res);
            });
        });
    }, [user, extendData.duration, extendData.paymentMethod, data]);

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
    }

    function makeRenew() {
        user?.getIdToken().then((token) => {
            renew(
                id,
                extendData.paymentMethod,
                parseInt(extendData.duration),
                turnstile.token,
                token,
            ).then((res) => {
                if (!res) return captchaInvalid();

                switch (extendData?.paymentMethod?.toLowerCase()) {
                    case "qris":
                        router.push(res.redirectUrl + "#/other-qris");
                        break;

                    default:
                        router.push(
                            res.redirectUrl +
                            `#/bank-transfer/${extendData?.paymentMethod?.toLowerCase()}-va`,
                        );
                        break;
                }
            });
        });
    }

    return (
        <main className="py-10 text-foreground">
            <Navbar />

            <Divider className="my-5" />

            {data ? (
                <section className="grid md:grid-cols-3 lg:grid-cols-4 gap-5">
                    <div className="md:col-span-2">
                        <h1 className="text-2xl font-semibold capitalize">Perpanjang {data.type.toLowerCase()}</h1>
                        <p className="mt-2">{data.name}</p>

                        <div className="mt-10">
                            <h2 className="font-semibold text-xl mb-5">
                                1. Pilih durasi perpanjangan
                            </h2>
                            <Select
                                isRequired
                                required
                                className="text-white"
                                defaultSelectedKeys={["1"]}
                                items={Array.from({ length: 30 }, (_, index) => ({
                                    key: (index + 1).toString(),
                                    label: (index + 1).toString() + " Hari",
                                }))}
                                label="Durasi perpanjangan"
                                name="duration"
                                placeholder="Pilih durasi perpanjangan"
                                scrollShadowProps={{
                                    isEnabled: false,
                                }}
                                selectionMode="single"
                                onChange={(item) => setExntendData({ ...extendData, duration: item.target.value })}
                            >
                                {(day) => (
                                    <SelectItem key={day.key} className="text-white">
                                        {day.label}
                                    </SelectItem>
                                )}
                            </Select>

                            <h2 className="font-semibold text-xl my-5">
                                2. Pilih metode pembayaran
                            </h2>
                            {paymentMethods && paymentMethods.length > 0 ? (
                                <Select
                                    isRequired
                                    required
                                    className="text-white"
                                    classNames={{
                                        value: "capitalize",
                                    }}
                                    defaultSelectedKeys={["qris"]}
                                    items={paymentMethods}
                                    label="Metode pembayaran"
                                    name="paymentMethod"
                                    placeholder="Pilih metode pembayaran"
                                    scrollShadowProps={{
                                        isEnabled: false,
                                    }}
                                    selectionMode="single"
                                    onChange={(item) => setExntendData({ ...extendData, paymentMethod: item.target.value })}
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

                            <Turnstile
                                className="mt-10"
                                refreshExpired="auto"
                                sitekey={turnstileSiteKey}
                                onVerify={(token) => setExntendData({ ...extendData, captchaToken: token })}
                            />
                        </div>
                    </div>

                    <div className="hidden lg:block">

                    </div>

                    <Card className="h-fit">
                        <CardHeader className="w-full">
                            <h1 className="text-center font-semibold md:text-2xl w-full">
                                Informasi Perpanjangan
                            </h1>
                        </CardHeader>
                        <CardBody>
                            <div className="space-y-2">
                                <p className="font-semibold">Nama Produk: {data.name}</p>
                            </div>
                            <Divider className="my-5" />
                            <div className="space-y-2">
                                <p>
                                    Harga:{" "}
                                    {new Intl.NumberFormat("id-ID", {
                                        style: "currency",
                                        currency: "IDR",
                                    }).format(data.checkouts.filter((cOut: { productId: string }) => cOut.productId === id)[0].price)}{" "}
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
                                    Durasi perpanjangan: {extendData.duration} Hari
                                </p>
                            </div>

                            <p className="font-semibold mt-5 text-xl">
                                Total:{" "}
                                {new Intl.NumberFormat("id-ID", {
                                    style: "currency",
                                    currency: "IDR",
                                }).format(price.gross)}
                            </p>

                            <Button
                                className="w-full font-semibold mt-10"
                                color="primary"
                                isDisabled={!extendData.captchaToken}
                                onClick={() => makeRenew()}
                            >
                                Bayar{" "}
                                {new Intl.NumberFormat("id-ID", {
                                    style: "currency",
                                    currency: "IDR",
                                }).format(price.gross)}
                            </Button>
                        </CardBody>
                    </Card>
                </section>
            ) :
                <Loading fullScreen={false} />
            }
        </main>
    );
}
