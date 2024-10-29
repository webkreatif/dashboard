"use client"

import { Button, Result } from "antd"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

export default function Page() {
    const searchParams = useSearchParams()
    const router = useRouter()

    if (!searchParams.has("order_id")) {
        return router.push("/")
    }

    return (
        <main className="flex justify-center items-center min-h-screen">
            <Result
                status="success"
                title="Sukses melakukan transaksi!"
                subTitle={`Order nomor ${searchParams.get("order_id")} telah berhasil diproses, mohon menunggu 1-10 minutes.`}
                extra={[
                    <Link href="/" key="link">
                        <Button type="primary">
                            Kembali ke Dashboard
                        </Button>
                    </Link>
                ]}
            />
        </main>
    )
}