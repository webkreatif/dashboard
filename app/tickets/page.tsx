"use client"

import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { useQuery } from "@tanstack/react-query";
import React, { useContext } from "react";
import { getTickets } from "../actions";
import Loading from "@/components/loading";
import { Badge, Button, Table, TableProps } from "antd";
import formatDate from "@/lib/formatDate";
import Link from "next/link";

enum Status {
    I = "init",
    N = "new",
    T = "chatting",
    P = "calling",
    R = "resolved",
    X = "deleted",
    B = "spam",
    A = "answered",
    C = "open",
    W = "postponed"
}

export default function Page() {
    const user = useContext(FirebaseUserContext)
    const { data, isPending } = useQuery({
        queryKey: ["user", "tickets"],
        queryFn: async () => {
            const token = await user?.getIdToken();

            return getTickets(token!);
        },
        enabled: !!user,
    })

    if (isPending) {
        return <Loading />
    }

    interface DataType {
        key: string;
        subject: string;
        code: string;
        lastChanged: string;
        status: React.ReactNode;
        action: React.ReactNode;
    }

    const columns: TableProps<DataType>["columns"] = [
        {
            title: "No",
            dataIndex: "key",
            key: "key",
        },
        {
            title: "Subject",
            dataIndex: "subject",
            key: "subject",
        },
        {
            title: "Kode",
            dataIndex: "code",
            key: "code",
        },
        {
            title: "Terakhir diubah",
            dataIndex: "lastChanged",
            key: "lastChanged",
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
        },
        {
            title: "Aksi",
            key: "action",
            dataIndex: "action",
        }
    ];

    const dataSource: DataType[] | undefined = data?.data.map((d, ind) => ({
        key: (ind + 1).toString(),
        subject: d.subject,
        code: d.code,
        lastChanged: formatDate(d.date_changed),
        status: <Badge className="capitalize" status={d.status === "R" ? "success" : "processing"} text={Status[d.status as keyof typeof Status]} />,
        action: <Link href={`/tickets/detail?id=${d.id}`}>Lihat</Link>
    }));

    return (
        <main>
            <div className="flex justify-end">
                <Button type="primary" className="mb-5">
                    Buat Tiket Baru
                </Button>
            </div>
            <Table columns={columns} dataSource={dataSource} className="mt-5" />
        </main>
    )
}