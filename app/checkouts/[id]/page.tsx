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
import { getCheckout } from "./actions";
import { useParams } from "next/navigation";
import { Card, CardBody, CardHeader } from "@nextui-org/card";

export default function Home() {
    const user = useContext(FirebaseUserContext)
    const [userData, setUserData] = useContext(UserDataContext)
    const { id } = useParams() as { id: string }
    const [checkoutData, setCheckoutData] = useState<any | null>(null)

    useEffect(() => {
        if (!user) return;

        user.getIdToken().then(token => {
            getCheckout(id, token).then(res => {
                setCheckoutData(res)
                console.log(res)
            })
        })
    }, [user])

    return (
        <main className="py-10 text-foreground">
            <Navbar />

            <Divider className="my-5" />

            <Breadcrumb />

            <br className="my-5" />

            {checkoutData ? (
                <section className="grid md:grid-cols-4 gap-3">
                    <Card className="md:col-span-3 p-5">
                        <CardHeader className="grid md:grid-cols-4 gap-3">
                            <h1 className="font-semibold text-xl md:text-2xl md:col-span-3">Invoice #{checkoutData.id}</h1>
                            <p>Tanggal invoice: {
                                new Date(checkoutData.createdAt).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}</p>
                        </CardHeader>

                        <CardBody>
                            <p className="font-semibold text-xl">Status: {checkoutData.status}</p>
                            <p>Metode Pembayaran: <span className="capitalize">{checkoutData.paymentMethod}</span></p>

                            <div className="mt-10 grid md:grid-cols-2 gap-3">
                                <div>
                                    <p className="text-lg">Dibayar Kepada:</p>
                                    <p>WebKreatif</p>
                                    <p>www.webkreatif.id</p>
                                </div>

                                <div>
                                    <p className="text-lg">Invoice Untuk: </p>
                                    <p>{userData.fullName}</p>
                                    <p>{userData.address.street}</p>
                                    <p>{userData.address.city}</p>
                                    <p>{userData.address.state}</p>
                                </div>
                            </div>

                            <Divider className="my-5" />

                            <div>
                                <Table title="Produk" selectionMode="none" aria-label="Checkout data" className="" layout="auto">
                                    <TableHeader>
                                        <TableColumn key="id">Tipe</TableColumn>
                                        <TableColumn key="name">Nama</TableColumn>
                                        <TableColumn key="date">Waktu</TableColumn>
                                        <TableColumn key="status">Status</TableColumn>
                                        <TableColumn key="price">Harga</TableColumn>
                                    </TableHeader>

                                    <TableBody emptyContent={"Tidak ada data"} items={checkoutData.products.map((pr: any) => ({ type: pr.product.type, id: pr.product.id, name: pr.product.name, createdAt: pr.product.createdAt, status: pr.product.status, price: pr.price }))}>
                                        {(item: any) => (
                                            <TableRow key={item.id}>
                                                <TableCell>{item.type}</TableCell>
                                                <TableCell>{item.name}</TableCell>
                                                <TableCell>{new Date(item.createdAt).toLocaleDateString("id-ID", {
                                                    day: "numeric",
                                                    month: "long",
                                                    year: "numeric",
                                                    hour: "numeric",
                                                    minute: "numeric",
                                                    second: "numeric"
                                                })}</TableCell>
                                                <TableCell>{item.status}</TableCell>
                                                <TableCell>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.price)}</TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>

                                <Divider className="my-5" />

                                <div className="*:text-end">
                                    <p>
                                        Subtotal: <span className="font-semibold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(checkoutData.products.reduce((acc: number, curr: { price: number }) => acc + curr.price, 0))}</span>
                                    </p>
                                    <p>
                                        Pajak: <span className="font-semibold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(checkoutData.tax)}</span>
                                    </p>

                                    <p className="mt-5 text-xl">
                                        Total: <span className="font-semibold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(checkoutData.products.reduce((acc: number, curr: { price: number }) => acc + curr.price, 0) + checkoutData.tax)}</span>
                                    </p>
                                </div>
                            </div>
                        </CardBody>
                    </Card>
                </section>
            ) : (
                <Loading fullScreen={false} />
            )}
        </main>
    );
}
