"use client";

import { useContext } from "react";
import { Button, Divider, Table, TableProps } from "antd";
import Link from "next/link";

import { UserDataContext } from "@/stores/UserDataStore";
import Breadcrumb from "@/components/breadCrumb";
import Loading from "@/components/loading";
import Navbar from "@/components/navbar";

interface DataType {
  key: string;
  id: string;
  type: string;
  status: string;
  createdAt: string;
}

interface Checkout {
  id: string;
  type: string;
  status: string;
  createdAt: string;
}

export default function Home() {
  const [userData] = useContext(UserDataContext);

  const columns: TableProps<DataType>["columns"] = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
    },
    {
      title: "Tipe",
      dataIndex: "type",
      key: "type",
    },
    {
      title: "Waktu",
      dataIndex: "createdAt",
      key: "createdAt",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
    },
    {
      title: "Aksi",
      dataIndex: "action",
      key: "action",
    },
  ];

  if (!userData) {
    return <Loading />;
  }

  const tableData: DataType[] = userData.checkouts.map((item: Checkout) => ({
    id: item.id,
    type: item.type,
    createdAt: new Date(item.createdAt).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    }),
    status: (
      <p
        className={`${
          item.status.toLowerCase() === "paid"
            ? "text-success"
            : item.status.toLowerCase() === "pending"
              ? ""
              : "text-danger"
        }`}
      >
        {item.status}
      </p>
    ),
    action: (
      <Link href={`/checkouts/${item.id}`}>
        <Button type="default">Lihat</Button>
      </Link>
    ),
  }));

  return (
    <main className="py-10 text-foreground">
      <Navbar />

      <Divider className="my-5" />

      <Breadcrumb />

      <Table
        className="mt-5 overflow-x-auto"
        columns={columns}
        dataSource={tableData}
      />
    </main>
  );
}
