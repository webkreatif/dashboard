"use client";

import { useContext, useEffect, useState } from "react";
import { Button, Divider, Table, TableProps } from "antd";
import Link from "next/link";

import { getUserProducts } from "./actions";

import { UserDataContext } from "@/stores/UserDataStore";
import Breadcrumb from "@/components/breadCrumb";
import HomeCard from "@/components/homeCard";
import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { truncateString } from "@/lib/truncateString";
import { formatCurrency } from "@/lib/formatCurrency";

interface DataType {
  key: string;
  name: string;
  variant: string;
  status: string;
  date: string;
  action: any;
}

const columns: TableProps<DataType>["columns"] = [
  {
    title: "Tipe Produk",
    dataIndex: "type",
    key: "type",
  },
  {
    title: "Nama Produk",
    dataIndex: "name",
    key: "name",
  },
  {
    title: "Varian Produk",
    dataIndex: "variant",
    key: "variant",
  },
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
  },
  {
    title: "Tenggat Waktu",
    dataIndex: "date",
    key: "date",
  },
  {
    title: "Aksi",
    dataIndex: "action",
    key: "action",
  },
];

export default function Home() {
  const [userData] = useContext(UserDataContext);
  const user = useContext(FirebaseUserContext);
  const [userProducts, setUserProducts] = useState<any>([]);

  const tableData: DataType[] = userProducts.map(
    (pr: {
      type: string;
      id: string;
      name: string;
      status: string;
      variant: string;
      expiredAt: string;
    }) => ({
      type: pr.type,
      key: pr.id,
      name: pr.name,
      status: (
        <p
          className={`${pr.status.toLowerCase() === "expired" ? "text-danger" : "text-success"}`}
        >
          {pr.status}
        </p>
      ),
      variant: pr.variant,
      date: new Date(pr.expiredAt).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
      }),
      action: (
        <Link href={`/detail/${pr.type.toLowerCase()}/${pr.id}`}>
          <Button>Detail</Button>
        </Link>
      ),
    }),
  );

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
          number={formatCurrency(userData.balance)}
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
              className="mt-10 overflow-x-auto"
              columns={columns}
              dataSource={tableData}
            />
          </section>
        </div>
      </div>
    </main>
  );
}
