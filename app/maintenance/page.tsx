import Link from "next/link";
import { Button, Result } from "antd";

export default function Page() {
    return (
        <main className="min-h-screen flex justify-center items-center">
            <Result
                extra={
                    <div className="flex gap-x-3 items-center justify-center">
                        <Link href="https://wa.me/6285186654526">
                            <Button type="primary">Kontak WhatsApp</Button>
                        </Link>
                        <Link href="mailto:cs@webkreatif.id">
                            <Button type="primary">Kontak Email</Button>
                        </Link>
                    </div>
                }
                status="error"
                subTitle="Silahkan akses halaman ini kembali nanti, atau tunggu pembaruan dari kami"
                title="Halaman saat ini tidak tersedia"
            />
        </main>
    );
}
