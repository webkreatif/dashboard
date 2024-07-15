"use client"

import { useContext, useEffect, useState } from "react";
import { UserDataContext } from "@/stores/UserDataStore";
import Breadcrumb from "@/components/breadCrumb";
import HomeCard from "@/components/homeCard";
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, getKeyValue } from "@nextui-org/table";
import { Divider } from "@nextui-org/divider";
import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { Button } from "@nextui-org/button";
import Link from "next/link";

const columns = [
    {
        key: "type",
        label: "Tipe Produk",
    },
    {
        key: "date",
        label: "Tanggal",
    },
    {
        key: "status",
        label: "Status",
    },
    {
        key: "action",
        label: "Aksi",
    },
];

interface Checkout {
    id: string
    type: string
    status: string,
    createdAt: string
}

export default function Home() {
    const [userData, setUserData] = useContext(UserDataContext)

    return (
        <main className="py-10 text-foreground">
            <Navbar />

            <Divider className="my-5" />

            <Breadcrumb />

            {userData && userData.checkouts ? (
                <Table selectionMode="none" aria-label="Checkout data" className="mt-10" layout="auto">
                    <TableHeader>
                        <TableColumn key="id">ID</TableColumn>
                        <TableColumn key="type">Tipe</TableColumn>
                        <TableColumn key="date">Waktu</TableColumn>
                        <TableColumn key="status">Status</TableColumn>
                        <TableColumn key="action" align="end">{null}</TableColumn>
                    </TableHeader>

                    <TableBody emptyContent={"Tidak ada data"} items={userData.checkouts.map((pr: Checkout) => ({ type: pr.type, id: pr.id, createdAt: pr.createdAt, status: pr.status }))}>
                        {(item: Checkout) => (
                            <TableRow key={item.id}>
                                <TableCell>{item.id}</TableCell>
                                <TableCell>{item.type}</TableCell>
                                <TableCell>{new Date(item.createdAt).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                    hour: "numeric",
                                    minute: "numeric",
                                    second: "numeric"
                                })}</TableCell>
                                <TableCell className={
                                    item.status.toLowerCase() === "active"
                                        ? "text-primary" :
                                        item.status.toLowerCase() === "pending"
                                            ? "" : "text-red-500"
                                }>{item.status}</TableCell>
                                <TableCell className="flex justify-end items-center">
                                    <Link href={`/checkouts/${item.id}`}>
                                        <Button color="primary">
                                            Detail
                                        </Button>
                                    </Link>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            ) : (
                <Loading fullScreen={false} />
            )}
        </main>
    );
}
