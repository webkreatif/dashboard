import Link from "next/link";
import { Button, Result } from "antd";

export default function NotFound() {
  return (
    <main className="min-h-screen flex justify-center items-center">
      <Result
        extra={
          <Link href="/">
            <Button type="primary">Kembali</Button>
          </Link>
        }
        status="404"
        subTitle="Halaman yang Anda cari tidak ditemukan"
        title="404"
      />
    </main>
  );
}
