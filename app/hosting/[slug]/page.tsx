"use client"

import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { useContext, useEffect, useState } from "react";
import { getHosting } from "./actions";
import { Divider } from "@nextui-org/divider";
import Loading from "@/components/loading";
import Image from "next/image";
import { Card, CardBody, CardFooter } from "@nextui-org/card";
import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Link from "next/link";
import { useParams } from "next/navigation";
import Markdown from "react-markdown"
import Breadcrumb from "@/components/breadCrumb";

export default function Page() {
    const [data, setData] = useState<any | null>(null)
    const { slug } = useParams() as { slug: string }

    useEffect(() => {
        getHosting(slug).then(res => {
            setData(res)
            console.log(res)
        })
    }, [])

    if (!data) {
        return (
            <main className="py-10">
                <Navbar />

                <Divider className="my-5" />

                <Loading fullScreen={false} />
            </main>
        )
    }

    return (
        <main className="py-10">
            <Navbar />

            <Divider className="my-5" />

            <Breadcrumb />

            <section className="mt-5">
                <div className="md:grid flex flex-col-reverse md:grid-cols-4 lg:grid-cols-6 gap-5 justify-between">
                    <div className="md:col-span-3 lg:col-span-5 mt-5 md:mt-0">
                        <h1 className="text-2xl lg:text-4xl font-semibold">{data.title}</h1>
                        <Markdown className="mt-5 text-sm">{data.description}</Markdown>
                    </div>
                    <Image priority alt={data.title} width={200} height={200} src={`https://test-directus.webkreatif.id/assets/${data.image}`} className="object-cover w-full" />
                </div>

                <div>
                    {/* @ts-ignore */}
                    {data.variant && data.variant.length > 0 ? data.variant.map((item) => (
                        <div>
                            {item.title}
                        </div>
                    )) : (
                        <div className="col-span-10">
                            <Loading fullScreen={false} />
                        </div>

                    )}
                </div>
            </section>
        </main>
    )
}