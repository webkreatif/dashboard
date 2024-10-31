"use client";

import { Button, Result } from "antd";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export default function Page() {
  const searchParams = useSearchParams();
  const router = useRouter();

  if (!searchParams.has("order_id")) {
    return router.push("/");
  }

  return (
    <main className="flex justify-center items-center min-h-screen">
      <Result
        extra={[
          <Link key="link" href="/">
            <Button type="primary">Kembali ke Dashboard</Button>
          </Link>,
        ]}
        status="success"
        subTitle={`Order nomor ${searchParams.get("order_id")} telah berhasil diproses, mohon menunggu 1-10 minutes.`}
        title="Sukses melakukan transaksi!"
      />
    </main>
  );
}
