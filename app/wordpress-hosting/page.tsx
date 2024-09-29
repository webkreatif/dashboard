"use client";

import React, { useContext } from "react";
import { Button, Card, Table, TableProps } from "antd";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { getUserProducts } from "./actions";

import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import Loading from "@/components/loading";
import formatDate from "@/lib/formatDate";

export default function Page() {
  const user = useContext(FirebaseUserContext);
  const { data, isPending } = useQuery({
    queryKey: ["wordpress-hosting"],
    queryFn: async () => {
      const token = await user?.getIdToken();

      return getUserProducts(token!);
    },
    enabled: !!user,
  });

  if (isPending) return <Loading />;

  interface DataType {
    key: string;
    name: string;
    status: string;
    expiredAt: string;
    variant: string;
    action: React.ReactNode;
  }

  const columns: TableProps<DataType>["columns"] = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
    },
    {
      title: "Masa aktif",
      dataIndex: "expiredAt",
      key: "expiredAt",
    },
    {
      title: "Varian",
      key: "variant",
      dataIndex: "variant",
    },
    {
      title: "Aksi",
      key: "action",
      dataIndex: "action",
    },
  ];

  const dataSource: DataType[] | undefined = data?.map((d) => ({
    key: d.id,
    name: d.name,
    status: d.status,
    expiredAt: formatDate(d.expiredAt),
    variant: d.variant,
    action: (
      <Link href={`/wordpress-hosting/detail?id=${d.id}`}>
        <Button type="default">Detail</Button>
      </Link>
    ),
  }));

  return (
    <main>
      <div className="flex justify-end">
        <Link href={"/wordpress-hosting/order"}>
          <Button className="font-semibold ml-auto" type="primary">
            Order WordPress Hosting
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5 mt-10">
        <Card className="">
          <h2 className="font-semibold">Total produk</h2>
          <p className="text-lg">{data?.length}</p>
        </Card>
        <Card>
          <h2 className="font-semibold">Produk aktif</h2>
          <p className="text-lg">
            {data?.filter((p) => p.status === "ACTIVE").length}
          </p>
        </Card>
        <Card>
          <h2 className="font-semibold">Produk nonaktif</h2>
          <p className="text-lg">
            {data?.filter((p) => p.status !== "ACTIVE").length}
          </p>
        </Card>
      </div>

      <Table<DataType>
        className="mt-10 overflow-x-auto"
        columns={columns}
        dataSource={dataSource}
        locale={{
          emptyText: (
            <div>
              <p className="text-center">Tidak ada produk</p>
              <Link href="/wordpress-hosting/order">
                <Button
                  className="font-semibold w-fit mx-auto mt-5"
                  type="primary"
                >
                  Order WordPress Hosting
                </Button>
              </Link>
            </div>
          ),
        }}
      />
    </main>
  );
}
