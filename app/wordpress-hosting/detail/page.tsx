"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter, useSearchParams } from "next/navigation"
import { getDetail } from "./actions"
import { useContext, useEffect, useRef, useState } from "react"
import { FirebaseUserContext } from "@/stores/FirebaseUserStore"
import Loading from "@/components/loading"
import { Button, Card, Tour, TourProps } from "antd"
import formatDate from "@/lib/formatDate"
import Link from "next/link"
import HelpContent from "@/components/helpContent"
import { hasCookie, setCookie } from 'cookies-next';

export default function Page() {
    const searchParams = useSearchParams()
    const user = useContext(FirebaseUserContext)
    const router = useRouter()
    const { data, isPending } = useQuery({
        queryFn: async () => {
            const token = await user?.getIdToken()

            return getDetail({
                id: searchParams.get("id")!,
                token: token!
            })
        },
        queryKey: ["detail", searchParams.get("id")],
        enabled: !!user
    })
    const [tour, setTour] = useState(false)

    useEffect(() => {
        if (!hasCookie("wordpress-hosting-tour")) {
            setTour(true)
        }
    }, [])

    const statusRef = useRef(null)
    const detailRef = useRef(null)
    const extendRef = useRef(null)
    const panelRef = useRef(null)
    const emailRef = useRef(null)
    const helpRef = useRef(null)
    const contactRef = useRef(null)

    const steps: TourProps["steps"] = [
        {
            target: () => statusRef.current,
            title: "Status produk",
            description: "Lihat status produk yang kamu beli",
        },
        {
            target: () => detailRef.current,
            title: "Detail produk",
            description: "Ini detail untuk WordPress Hosting kamu",
        },
        {
            target: () => extendRef.current,
            title: "Perpanjang produk",
            description: "Kamu bisa perpanjang masa aktif produk kamu disini",
        },
        {
            target: () => panelRef.current,
            title: "Login panel",
            description: "Kamu dapat login ke panel dengan \"Masuk ke panel\", password sudah kamu set sebelumnya",
        },
        {
            target: () => emailRef.current,
            title: "Login email",
            description: "Kamu dapat login ke email dengan \"Masuk ke email\", password sudah kamu set sebelumnya",
        },
        {
            target: () => helpRef.current,
            title: "Panduan",
            description: "Jika kamu membutuhkan bantuan, kamu bisa melihat panduan disini",
        },
        {
            target: () => contactRef.current,
            title: "Hubungi kami",
            description: "Jika kamu membutuhkan bantuan lebih lanjut, kamu bisa menghubungi kami",
        }
    ]

    if (!searchParams.get("id")) {
        return router.push("/wordpress-hosting")
    }

    if (isPending) {
        return <Loading />
    }

    return (
        <main className="grid md:grid-cols-3 gap-5">
            <Tour steps={steps} open={tour} onClose={() => {
                setTour(false)
                setCookie("wordpress-hosting-tour", "true")
            }} />

            <div className="grid gap-5">
                <Card ref={statusRef} title="Status produk" className="h-fit">
                    <p className="capitalize">Status: {data?.status.toLowerCase()}</p>
                    <p>Masa aktif: {formatDate(data?.expiredAt!)}</p>
                    <p>Dibeli pada: {formatDate(data?.createdAt!)}</p>
                </Card>

                <Card ref={helpRef} title="Panduan">
                    <ul>
                        <li><Link href="#">Cara mengelola website</Link></li>
                        <li><Link href="#">Cara mengelola email</Link></li>
                        <li><Link href="#">Cara mengelola database</Link></li>
                    </ul>
                </Card>
                <Card ref={contactRef} title="Bantuan">
                    <HelpContent />
                </Card>
            </div>
            <Card ref={detailRef} className="md:col-span-2 h-fit" title={data?.name} extra={[
                <Link href={`/renew?id=${data?.id}`}>
                    <Button ref={extendRef} type="primary">Perpanjang</Button>,
                </Link>
            ]}>
                <Card ref={panelRef} title="Login Panel" extra={[
                    <Link target="_blank" href="https://panel.webkreatif.id">Masuk ke panel</Link>
                ]}>
                    <p className="">
                        Username: <span className="font-semibold">{data?.wordpressHosting.username}</span>
                    </p>
                    <p>
                        Password: <span className="underline">Password yang sudah di set user</span>
                    </p>
                </Card>

                <Card ref={emailRef} title="Login Email" className="mt-5" extra={[
                    <Link target="_blank" href="https://my-mail.webkreatif.id">Masuk ke email</Link>
                ]}>
                    <p className="">
                        Username: <span className="font-semibold">{data?.wordpressHosting.username}</span>
                    </p>
                    <p>
                        Password: <span className="underline">Password yang sudah di set user</span>
                    </p>
                </Card>
            </Card>
        </main>
    )
}