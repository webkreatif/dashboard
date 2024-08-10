"use client";

import { useContext, useEffect, useState } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@nextui-org/table";
import { Button, Divider } from "antd";
import Link from "next/link";

import { getUserProducts } from "./actions";

import { UserDataContext } from "@/stores/UserDataStore";
import Breadcrumb from "@/components/breadCrumb";
import HomeCard from "@/components/homeCard";
import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { truncateString } from "@/lib/truncateString";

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
  {
    key: "date",
    label: "Tenggat Waktu",
  },
  {
    key: "action",
    label: null,
  },
];

export default function Home() {
  const [userData] = useContext(UserDataContext);
  const user = useContext(FirebaseUserContext);
  const [userProducts, setUserProducts] = useState<
    {
      id: string;
      type: string;
      name: string;
      variant: string;
      status: string;
      expiredAt: string;
    }[]
  >([]);

  useEffect(() => {
    if (!user) return;

    user.getIdToken().then((token) => {
      getUserProducts(token).then((res) => {
        setUserProducts(res);
      });
    });
  }, [user]);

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

      <h1 className="text-3xl font-semibold lg:text-4xl mb-5 mt-10">
        Selamat {greeting}, {truncateString(userData.username, 15)}
      </h1>
      <Breadcrumb />

      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 *:w-full *:aspect-square font-semibold">
        <HomeCard
          href="/checkouts"
          number={new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
          }).format(userData.balance)}
          title="Saldo"
        />
        <HomeCard
          href="/checkouts"
          number={
            userData.checkouts.filter(
              (v: any) => v.status.toLowerCase() === "paid",
            ).length
          }
          title="Sudah dibayar"
        />
        <HomeCard
          href="/checkouts"
          number={
            userData.checkouts.filter(
              (v: any) => v.status.toLowerCase() === "pending",
            ).length
          }
          title="Belum Dibayar"
        />
        <HomeCard
          href="/checkouts"
          number={userData.checkouts.length}
          title="Total Order"
        />
      </section>

      <div className="mt-20 rounded-lg">
        <div>
          <section className="mt-10">
            <h2 className="font-semibold text-xl">Orderan/Produk Anda</h2>
            <Table
              aria-label="Ordered Products"
              className="mt-10"
              selectionMode="none"
            >
              <TableHeader columns={columns}>
                {(column) => (
                  <TableColumn key={column.key}>{column.label}</TableColumn>
                )}
              </TableHeader>
              <TableBody
                emptyContent={"Tidak ada produk"}
                items={userProducts.map((pr) => ({
                  type: pr.type,
                  key: pr.id,
                  name: pr.name,
                  status: pr.status,
                  variant: pr.variant,
                  date: pr.expiredAt,
                }))}
              >
                {(item) => (
                  <TableRow key={item.key}>
                    <TableCell>{item.type}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.variant}</TableCell>
                    <TableCell
                      className={`${item.status.toLowerCase() === "expired" ? "text-danger" : "text-success"}`}
                    >
                      {item.status}
                    </TableCell>
                    {item.date ? (
                      <TableCell>
                        {new Date(item.date).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "numeric",
                          minute: "numeric",
                        })}
                      </TableCell>
                    ) : (
                      <TableCell>-</TableCell>
                    )}
                    <TableCell className="flex justify-end items-center">
                      <Link
                        href={`/detail/${item.type.toLowerCase()}/${item.key}`}
                      >
                        <Button color="primary">Detail</Button>
                      </Link>
                    </TableCell>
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
