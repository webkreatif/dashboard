"use client"

import { formatCurrency } from "@/lib/formatCurrency";
import { Button, Card, Descriptions, DescriptionsProps, Form, Input, message, Steps } from "antd";
import { useContext, useEffect, useState } from "react";
import { getPaymentMethod } from "../../order/hosting/[slug]/actions";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import Loading from "@/components/loading";
import Image from "next/image";
import { checkDomainAvailable, getGross, getWordPressProduct } from "./actions";
import { Method, Pack } from "@/types";
import { DescriptionsItemProps } from "antd/es/descriptions/Item";

export default function Page() {
    const [currentStep, setCurrentStep] = useState(0);
    const [methods, setMethods] = useState<Method[]>()
    const [messageApi, contextHolder] = message.useMessage();
    const user = useContext(FirebaseUserContext)
    const [pckgs, setPackage] = useState<Pack[]>()
    const [loading, setLoading] = useState(false)
    const [details, setDetails] = useState<{
        package?: string,
        duration: number,
        payment?: Method,
        gross?: {
            tax: number,
            amount: number
        },
        domain?: string,
        user?: string,
        password?: string
    }>({
        duration: 1
    })

    useEffect(() => {
        if (!user) return

        user?.getIdToken().then(token => {
            getPaymentMethod(token).then(methods => {
                setMethods(methods)
            })
            getWordPressProduct().then(data => {
                setPackage(data)
            })
        })

    }, [user])

    useEffect(() => {
        if (!pckgs || !details.payment || !details.package) return

        getGross(pckgs.find(pkg => pkg.name === details.package)?.price!, details.duration, details.payment!.code).then(data => {
            setDetails({
                ...details, gross: {
                    amount: data.grossAmount,
                    tax: data.tax
                }
            })
        })
    }, [details.payment, details.package, details.duration])

    function rewindStep() {
        setCurrentStep(prev => prev - 1)
        window.scrollTo(0, 0)
    }

    function nextStep() {
        if (!details.duration || !details.package || !details.payment) return messageApi.error("Data wajib diisi")

        setCurrentStep(prev => prev + 1)
        window.scrollTo(0, 0)
    }

    if (!user || !methods || !pckgs) {
        return <Loading />
    }

    async function setConfiguration(form: FormData) {
        const values = form as unknown as {
            domain: string;
            user: string;
            password: string;
        };

        setLoading(true)

        const domainAvailable = await checkDomainAvailable(values.domain).finally(() => setLoading(false))

        if (!domainAvailable) {
            messageApi.error("Nama domain sudah digunakan")
            return
        }

        setDetails({
            ...details,
            domain: values.domain,
            user: values.user,
            password: values.password
        })

        nextStep()
        window.scrollTo(0, 0)
    }

    function Step1() {
        if (!pckgs || !methods) return <Loading />

        const descItem: DescriptionsProps["items"] = [
            {
                label: "Nama Paket",
                children: details.package || "-"
            },
            {
                label: "Durasi hosting",
                children: `${details.duration} Bulan`
            },
            {
                label: "Metode pembayaran",
                children: details.payment?.name
            },
            {
                label: "Harga perbulan",
                children: pckgs && details.package ? formatCurrency(pckgs.find(pkg => pkg.name === details.package)?.price!) : "-"
            },
            {
                label: "Estimasi",
                children: details.gross ? formatCurrency(details.gross.amount) : "-"
            },
            {
                label: "Fee",
                children: details.gross ? formatCurrency(details.gross.tax) : "-"
            },
            {
                label: "Total pembayaran",
                children: details.gross ? formatCurrency(details.gross.amount + details.gross.tax) : "-"
            }
        ]

        return (
            <Card>
                <Card>
                    <h1 className="text-2xl font-semibold">
                        WordPress Hosting
                    </h1>
                    <p className="mt-2">
                        Pilih Paket Hosting Anda
                    </p>
                </Card>

                <h2 className="font-semibold text-xl mt-10">1. Pilih paket</h2>

                <div className="grid lg:grid-cols-3 mt-5 gap-3">
                    {
                        pckgs.map(pkg => (
                            <Card title={pkg.name} className={pkg.name.toLowerCase().includes("rekomendasi") ? "border-primary" : ""} actions={[
                                <Button onClick={() => setDetails({ ...details, package: pkg.name })} type={details.package === pkg.name ? "primary" : "default"} className="font-semibold w-3/4">
                                    {
                                        details.package === pkg.name ? "Paket ini dipilih" : "Pilih paket ini"
                                    }
                                </Button>
                            ]}>
                                <ul className="*:capitalize space-y-2 *:text-center">
                                    {
                                        pkg.feature.map(feature => (
                                            <li className="font-semibold">{feature}</li>
                                        ))
                                    }
                                </ul>

                                <p className="text-center font-semibold mt-10">Harga/bulan {formatCurrency(pkg.price)}</p>
                            </Card>
                        ))
                    }
                </div>

                <div className="mt-10">
                    <h2 className="font-semibold text-xl">2. Pilih durasi hosting</h2>

                    <div className="flex flex-wrap gap-3 mt-5">
                        {
                            Array.from({ length: 12 }, (_, index) => {
                                return (
                                    <Button onClick={() => setDetails({ ...details, duration: index + 1 })} type={details.duration === index + 1 ? "primary" : "default"}>
                                        {index + 1} Bulan
                                    </Button>
                                )
                            })
                        }
                    </div>
                </div>

                <div className="mt-10">
                    <h2 className="font-semibold text-xl">3. Pilih metode pembayaran</h2>

                    <div className="flex flex-wrap gap-3 mt-5">
                        {
                            methods.map(method => (
                                <Button onClick={() => setDetails({ ...details, payment: method })} type={details.payment?.code === method.code ? "primary" : "default"}>
                                    <Image src={method.icon_url} width={1000} height={1000} alt="" className="w-5" />
                                    {method.name}
                                </Button>
                            ))
                        }
                    </div>
                </div>

                <div className="mt-10">
                    <h2 className="font-semibold text-xl">Rincian pembayaran</h2>

                    <div className="flex flex-wrap gap-3 mt-5">
                        <Descriptions items={descItem} />
                    </div>
                </div>

                <div className="flex justify-end">
                    <Button onClick={() => nextStep()} type="primary" className="mt-10">
                        Lanjut
                    </Button>
                </div>
            </Card>
        )
    }

    function Step2() {
        return (
            <Card>
                <h1 className="text-2xl font-semibold">
                    WordPress Hosting
                </h1>
                <p className="mt-2">
                    Konfigurasi Hosting Anda
                </p>

                <Form onFinish={setConfiguration} initialValues={{
                    domain: details.domain,
                    user: details.user,
                    password: details.password
                }}>
                    <Card className="mt-10">
                        <h2 className="font-semibold">
                            Nama Domain
                        </h2>
                        <p>
                            Nama domain yang akan digunakan
                        </p>
                        <Form.Item hasFeedback validateDebounce={1000} required name={"domain"} className="mt-2" rules={[
                            {
                                required: true,
                                message: "Nama domain harus diisi"
                            },
                            {
                                min: 3,
                                message: "Nama domain minimal 3 karakter"
                            },
                            {
                                pattern: /^(?!-)[a-zA-Z0-9-]{1,63}(?<!-)$/g,
                                message: "Nama domain tidak valid",
                            },
                            {
                                transform: (value) => value + ".websiteku.com",
                                validator: async (_, value) => {
                                    if (!value) return

                                    const available = await checkDomainAvailable(value)

                                    if (!available) {
                                        return Promise.reject("Nama domain tidak tersedia")
                                    }
                                }
                            }
                        ]}>
                            <Input placeholder="domain" suffix=".websiteku.com" />
                        </Form.Item>
                        <p className="">
                            Nama domain dapat diubah sesuai keinginan di panel hosting
                        </p>
                    </Card>

                    <Card className="mt-5">
                        <div>
                            <h2 className="font-semibold">
                                Nama User
                            </h2>
                            <p>
                                Nama user untuk login ke panel hosting
                            </p>

                            <Form.Item hasFeedback required name={"user"} className="mt-2" rules={[
                                {
                                    required: true,
                                    message: "Nama user harus diisi"
                                },
                                {
                                    min: 3,
                                    message: "Nama user minimal 3 karakter"
                                }
                            ]}>
                                <Input placeholder="Nama user" />
                            </Form.Item>
                        </div>

                        <div className="mt-5">
                            <h2 className="font-semibold">
                                Password User
                            </h2>
                            <p>
                                Password user untuk login ke panel hosting
                            </p>

                            <Form.Item hasFeedback required name={"password"} className="mt-2" rules={[
                                {
                                    required: true,
                                    message: "Password user harus diisi",
                                },
                                {
                                    pattern: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/g,
                                    message: "Password harus mengandung huruf, angka, dan karakter spesial"
                                }
                            ]}>
                                <Input.Password placeholder="Password" />
                            </Form.Item>
                        </div>
                    </Card>

                    <div className="flex justify-between mt-10">
                        <Button onClick={() => rewindStep()} type="default" className="mr-3">
                            Kembali
                        </Button>
                        <Button loading={loading} htmlType="submit" type="primary" className="">
                            Lanjut
                        </Button>
                    </div>
                </Form>
            </Card>
        )
    }

    function Step3() {
        const descItem: DescriptionsProps["items"] = [
            {
                label: "Nama Paket",
                children: details.package || "-"
            },
            {
                label: "Durasi hosting",
                children: `${details.duration} Bulan`
            },
            {
                label: "Metode pembayaran",
                children: details.payment?.name
            },
            {
                label: "Harga perbulan",
                children: pckgs && details.package ? formatCurrency(pckgs.find(pkg => pkg.name === details.package)?.price!) : "-"
            },
            {
                label: "Estimasi",
                children: details.gross ? formatCurrency(details.gross.amount) : "-"
            },
            {
                label: "Fee",
                children: details.gross ? formatCurrency(details.gross.tax) : "-"
            },
            {
                label: "Total pembayaran",
                children: details.gross ? formatCurrency(details.gross.amount + details.gross.tax) : "-",
                span: 3
            },
            {
                label: null,
                children: null,
                span: 3
            },
            {
                label: "Username panel",
                children: details.user,
                span: 3
            },
            {
                label: "Password panel",
                children: <Input.Password className="w-fit" variant="borderless" value={details.password} type="password" readOnly />,
                span: 3
            },
            {
                label: "Domain",
                children: details.domain,
            }
        ]

        return (
            <Card>
                <h1 className="text-xl font-semibold">Detail Order</h1>

                <Descriptions items={descItem} className="mt-10" />

                <div className="mt-20">
                    <Descriptions className="font-semibold" layout="vertical" items={[
                        {
                            label: "Metode pembayaran",
                            children: details.payment?.name
                        },
                        {
                            label: "Total pembayaran",
                            children: formatCurrency(details.gross!.amount + details.gross!.tax)
                        }
                    ]} />

                    <div className="mt-10 flex justify-between">
                        <Button onClick={() => rewindStep()} type="default">
                            Kembali
                        </Button>

                        <Button onClick={() => messageApi.success("Order berhasil")} type="primary">
                            Bayar Sekarang
                        </Button>
                    </div>
                </div>
            </Card>
        )
    }

    const orderSteps = [
        {
            title: 'Pilih Paket',
            content: <Step1 />,
        },
        {
            title: 'Konfigurasi',
            content: <Step2 />,
        },
        {
            title: 'Detail',
            content: <Step3 />,
        },
    ]

    const items = orderSteps.map((item) => ({ key: item.title, title: item.title }));

    return (
        <main className="relative">
            {contextHolder}

            <Card className="mb-10 lg:sticky top-6 z-10">
                <Steps current={currentStep} items={items} />
            </Card>

            {
                orderSteps[currentStep].content
            }

        </main>
    )
}