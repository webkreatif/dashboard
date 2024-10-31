"use client";

import { useContext } from "react";
import { Button, Table, TableProps } from "antd";
import Link from "next/link";

import { UserDataContext } from "@/stores/UserDataStore";
import Loading from "@/components/loading";
import formatDate from "@/lib/formatDate";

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

  // @ts-ignore
  const tableData: DataType[] = userData.checkouts.map((item: Checkout) => ({
    key: item.id,
    id: item.id,
    type: item.type,
    createdAt: formatDate(item.createdAt as unknown as Date),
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
      <Link href={`/checkouts/detail?id=${item.id}`}>
        <Button type="default">Lihat</Button>
      </Link>
    ),
  }));

  return (
    <main className="text-foreground">
      <Table
        className="overflow-x-auto"
        columns={columns}
        dataSource={tableData}
      />
    </main>
  );
}
