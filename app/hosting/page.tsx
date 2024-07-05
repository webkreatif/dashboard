"use client"

import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { useContext, useEffect, useState } from "react";
import { getHostings } from "./actions";
import { Divider } from "@nextui-org/divider";
import Loading from "@/components/loading";
import Image from "next/image";
import { Card, CardBody, CardFooter } from "@nextui-org/card";
import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Link from "next/link";
import Breadcrumb from "@/components/breadCrumb";

export default function Page() {
    const [data, setData] = useState<any[] | null>([])
    const [search, setSearch] = useState<string>("")

    useEffect(() => {
        getHostings().then(res => {
            setData(res)
        })
    }, [])

    return (
        <main className="py-10">
            <Navbar />

            <Divider className="my-5" />

            <Input placeholder="Cari produk" className="w-full" onValueChange={(v) => setSearch(v)} />

            <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mt-5 gap-3">
                {data && data.length > 0 ? data?.filter(v => v.title.toLowerCase().includes(search.toLowerCase())).map((item) => (
                    <Card key={item.id} className="w-full aspect-auto md:aspect-[3/4] md:px-3 md:py-2 lg:px-4 lg:py-3 border-2 border-primary" style={{ borderColor: item.theme_color }}>
                        <CardBody className="flex flex-col justify-between">
                            <div className="h-full flex items-center">
                                <Image priority alt={item.title} width={1000} height={1000} src={`https://test-directus.webkreatif.id/assets/${item.image}`} className="object-cover" />
                            </div>
                            <div>
                                <h1 className="font-semibold mt-5 md:text-lg">{item.title}</h1>
                                <p className="mt-2 text-xs lg:text-sm">Variasi: {item.variant.length}</p>
                            </div>
                        </CardBody>

                        <CardFooter className="w-full">
                            <Button isDisabled={item.status === "archived"} className="font-semibold text-lg w-full p-0" style={{ backgroundColor: item.theme_color }} color="primary">
                                <Link className="w-full" href={`/hosting/${item.slug}`}>
                                    {item.status === "archived" ? "Produk Kosong" : "Beli"}
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                )) : <div className="col-span-10">
                    <Loading fullScreen={false} />
                </div>}
            </section>
        </main>
    )
}