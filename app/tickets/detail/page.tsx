"use client";

import React, { useContext } from "react";
import { Badge, Button, List, Table, TableProps } from "antd";

import Loading from "@/components/loading";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueries, useQuery } from "@tanstack/react-query";
import { getTicketDetail } from "./actions";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import formatDate from "@/lib/formatDate";
import { CustomerServiceOutlined, UserAddOutlined, UserOutlined } from "@ant-design/icons";

export default function Page() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const user = useContext(FirebaseUserContext);
    const { data, isPending } = useQuery({
        queryKey: ["user", "tickets", searchParams.get("id")],
        queryFn: async () => {
            const token = await user?.getIdToken();

            return getTicketDetail(token!, searchParams.get("id")!);
        },
        enabled: !!user && !!searchParams.get("id"),
    })

    if (!searchParams.get("id")) {
        return router.push("/tickets");
    }

    if (isPending) {
        return <Loading />;
    }

    console.log(data);

    return (
        <main>
            <h1 className="font-semibold text-xl">
                {data?.ticket.subject} [{data?.ticket.code}]
            </h1>
            <p className="text-sm mt-2">Chat diatas 7 hari tidak bisa ditampilkan</p>

            <List
                footer={
                    "Untuk membalas pesan, silahkan balas email yang kami kirimkan"
                }
                className="mt-5"
                dataSource={data?.messages}
                renderItem={(item) => (
                    <List.Item>
                        <List.Item.Meta
                            avatar={data?.users.find((user) => user.id === item.userid)?.role === "visitor" ? <UserOutlined /> : <CustomerServiceOutlined />}
                            title={
                                (data?.users.find((user) => user.id === item.userid)?.role ===
                                    "visitor" ?
                                    "Anda" :
                                    data?.users.find((user) => user.id === item.userid)?.name) + ` - ${formatDate(item.datecreated)}`
                            }
                            description={item.message}
                        />
                    </List.Item>
                )}
            />
        </main>
    );
}
