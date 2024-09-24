import { BankOutlined, CloudOutlined, HomeOutlined } from "@ant-design/icons";
import { Divider } from "antd";
import Image from "next/image";
import Link from "next/link";

export default function Sider() {
    return (
        <div className="">
            <Link href={"/"} className="flex items-center gap-x-2">
                <Image
                    alt="Logo"
                    className="w-12"
                    height={200}
                    src="/logo-transparent.png"
                    width={200}
                />
                <h1 className="font-semibold text-foreground">WebKreatif</h1>
            </Link>

            <ul className="mt-8 grid gap-y-10">
                <li>
                    <Link className="text-foreground font-semibold text-lg flex gap-x-2 items-center" href={"/"}>
                        <HomeOutlined />
                        <span className="mt-1">Dashboard</span>
                    </Link>
                </li>
                <li>
                    <h2 className="font-semibold opacity-70 uppercase">
                        Billing
                    </h2>
                    <ul className="mt-5">
                        <li>
                            <Link className="text-foreground font-semibold text-md flex gap-x-2 items-center" href={"/checkouts"}>
                                <BankOutlined />
                                Checkouts
                            </Link>
                        </li>
                    </ul>
                </li>
                <li>
                    <h2 className="font-semibold opacity-70 uppercase">Produk & Layanan</h2>
                    <ul className="mt-5">
                        <li>
                            <Link className="text-foreground font-semibold text-md flex gap-x-2 items-center" href={"/wordpress-hosting"}>
                                <CloudOutlined />
                                WordPress Hosting
                            </Link>
                        </li>
                    </ul>
                </li>
            </ul>
        </div>
    )
}