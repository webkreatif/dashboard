"use client";

import { useQuery } from "@tanstack/react-query";
import React, { useContext } from "react";
import { Badge, Button, Table, TableProps } from "antd";
import Link from "next/link";

import { getTickets } from "../actions";

import Loading from "@/components/loading";
import formatDate from "@/lib/formatDate";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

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
  W = "postponed",
  L = "resolved",
}

export default function Page() {
  const user = useContext(FirebaseUserContext);
  const { data, isPending } = useQuery({
    queryKey: ["user", "tickets"],
    queryFn: async () => {
      const token = await user?.getIdToken();

      return getTickets(token!);
    },
    enabled: !!user,
  });

  if (isPending) {
    return <Loading />;
  }

  console.log(data);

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
    },
  ];

  const dataSource: DataType[] | undefined = data?.data.map((d, ind) => ({
    key: (ind + 1).toString(),
    subject: d.subject,
    code: d.code,
    lastChanged: formatDate(d.date_changed),
    status: (
      <Badge
        className="capitalize"
        status={d.status === "C" ? "processing" : "success"}
        text={Status[d.status as keyof typeof Status]}
      />
    ),
    action: <Link href={`/tickets/detail?id=${d.id}`}>Lihat</Link>,
  }));

  return (
    <main>
      <div className="flex justify-end">
        <Button className="mb-5" type="primary">
          Buat Tiket Baru
        </Button>
      </div>
      <Table className="mt-5" columns={columns} dataSource={dataSource} />
    </main>
  );
}
