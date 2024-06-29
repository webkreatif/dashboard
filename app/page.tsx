"use client"

import { useContext, useEffect, useState } from "react";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { UserDataContext } from "@/stores/UserDataStore";
import { fetchUserData } from "./actions";
import Breadcrumb from "@/components/breadCrumb";
import HomeCard from "@/components/homeCard";
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, getKeyValue } from "@nextui-org/table";
import { Divider } from "@nextui-org/divider";
import Loading from "@/components/loading";
import Image from "next/image";
import Navbar from "@/components/navbar";
import { useRouter } from "next/navigation";

const rows = [
  {
    key: "1",
    product: "Hosting",
    expired: "10/10/2020",
    status: "Aktif",
  },
  {
    key: "2",
    product: "Website",
    expired: "10/10/2020",
    status: "Aktif",
  },
  {
    key: "3",
    product: "Layanan",
    expired: "10/10/2020",
    status: "Aktif",
  },
  {
    key: "4",
    product: "Hosting",
    expired: "10/10/2020",
    status: "Nonaktif",
  },
];

const columns = [
  {
    key: "product",
    label: "Produk",
  },
  {
    key: "expired",
    label: "Jatuh Tempo",
  },
  {
    key: "status",
    label: "Status",
  },
];

export default function Home() {
  const [userData, setUserData] = useContext(UserDataContext)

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
    <main className="text-white py-10">
      <Navbar />

      <Divider className="my-5" />

      <h1 className="text-3xl font-semibold lg:text-4xl mb-5 mt-10">Selamat {greeting}, {userData.username}</h1>
      <Breadcrumb />

      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 *:w-full *:aspect-square">
        <HomeCard title="Diproses" number={0} />
        <HomeCard title="Belum Diproses" number={0} />
        <HomeCard title="Belum Dibayar" number={0} />
        <HomeCard title="Total Order" number={0} />
      </section>

      <div className="mt-20 rounded-lg">
        <div>
          <section className="mt-10">
            <h2 className="font-semibold text-xl">Orderan/Produk Anda</h2>
            <Table onSelectionChange={(e) => console.log(e)} selectionMode="multiple" aria-label="Ordered Products" className="mt-10">
              <TableHeader columns={columns}>
                {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
              </TableHeader>
              <TableBody items={rows}>
                {(item) => (
                  <TableRow key={item.key}>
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
