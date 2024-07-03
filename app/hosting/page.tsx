"use client"

import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { useContext, useEffect, useState } from "react";
import { getHostings } from "./actions";
import { Divider } from "@nextui-org/divider";
import Loading from "@/components/loading";


export default function Page() {
    const [data, setData] = useState<any[] | null>([])

    useEffect(() => {
        getHostings().then(res => {
            setData(res)
            console.log(res)
        })
    }, [])

    return (
        <main className="py-10">
            <Navbar />

            <Divider className="my-5" />

            <section>
                {data && data.length > 0 ? data?.map((item) => (
                    <div className="text-white">
                        {item.title}
                    </div>
                )) : (
                    <Loading fullScreen={false} />
                )}
            </section>
        </main>
    )
}