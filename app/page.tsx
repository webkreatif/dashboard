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
import { getUserProducts } from "./actions";

const columns = [
  {
    key: "type",
    label: "Tipe Produk",
  },
  {
    key: "name",
    label: "Nama Produk",
  },
  {
    key: "variant",
    label: "Produk Varian",
  },
  {
    key: "status",
    label: "Status Produk",
  },
];

export default function Home() {
  const [userData, setUserData] = useContext(UserDataContext)
  const user = useContext(FirebaseUserContext)
  const [userProducts, setUserProducts] = useState<{ type: string, name: string, variant: string, status: string }[]>([])

  useEffect(() => {
    if (!user) return;

    user.getIdToken().then(token => {
      getUserProducts(token).then(res => {
        setUserProducts(res)
      })
    })
  }, [user])

  const currentHour = new Date().getHours();
  let greeting = "";

  if (currentHour >= 0 && currentHour < 6) {
    greeting = "Malam";
  } else if (currentHour >= 6 && currentHour < 12) {
    greeting = "Pagi";
  } else if (currentHour >= 12 && currentHour < 18) {
    greeting = "Siang";
  } else {
    greeting = "Malam";
  }

  if (!userData) {
    return <Loading />;
  }

  return (
    <main className="py-10 text-foreground">
      <Navbar />

      <Divider className="my-5" />

      <h1 className="text-3xl font-semibold lg:text-4xl mb-5 mt-10">Selamat {greeting}, {userData.username}</h1>
      <Breadcrumb />

      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 *:w-full *:aspect-square font-semibold">
        <HomeCard href="/checkouts" title="Saldo" number={new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(userData.balance)} />
        <HomeCard href="/checkouts" title="Diproses" number={userData.checkouts.filter((v: any) => v.status.toLowerCase() === "active").length} />
        <HomeCard href="/checkouts" title="Belum Dibayar" number={userData.checkouts.filter((v: any) => v.status.toLowerCase() === "pending").length} />
        <HomeCard href="/checkouts" title="Total Order" number={userData.checkouts.length} />
      </section>

      <div className="mt-20 rounded-lg">
        <div>
          <section className="mt-10">
            <h2 className="font-semibold text-xl">Orderan/Produk Anda</h2>
            <Table onSelectionChange={(e) => console.log(e)} selectionMode="multiple" aria-label="Ordered Products" className="mt-10">
              <TableHeader columns={columns}>
                {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
              </TableHeader>
              <TableBody emptyContent={"Tidak ada produk"} items={userProducts.map((pr) => ({ type: pr.type, key: pr.name, name: pr.name, status: pr.status, variant: pr.variant }))}>
                {(item) => (
                  <TableRow key={item.name}>
                    {(columnKey) => <TableCell>{getKeyValue(item, columnKey)}</TableCell>}
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </section>
        </div>
      </div>

    </main>
  );
}
