"use client";

import React, { useContext } from "react";
import { List } from "antd";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CustomerServiceOutlined, UserOutlined } from "@ant-design/icons";

import { getTicketDetail } from "./actions";

import Loading from "@/components/loading";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import formatDate from "@/lib/formatDate";

export default function Page() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const user = useContext(FirebaseUserContext);
  const { data, isPending, isError } = useQuery({
    queryKey: ["user", "tickets", searchParams.get("id")],
    queryFn: async () => {
      const token = await user?.getIdToken();

      return getTicketDetail(token!, searchParams.get("id")!);
    },
    enabled: !!user && !!searchParams.get("id"),
  });

  if (!searchParams.get("id") || isError) {
    return router.push("/tickets");
  }

  if (isPending) {
    return <Loading fullScreen={false} />;
  }

  return (
    <main>
      <h1 className="font-semibold text-xl">
        {data?.ticket.subject} [{data?.ticket.code}]
      </h1>
      <p className="text-sm mt-2">Chat diatas 7 hari tidak bisa ditampilkan</p>

      <List
        className="mt-5"
        dataSource={data?.messages}
        footer={"Untuk membalas pesan, silahkan balas email yang kami kirimkan"}
        renderItem={(item) => (
          <List.Item>
            <List.Item.Meta
              avatar={
                data?.users.find((user) => user.id === item.userid)?.role ===
                  "visitor" ? (
                  <UserOutlined />
                ) : (
                  <CustomerServiceOutlined />
                )
              }
              description={item.message}
              title={
                (data?.users.find((user) => user.id === item.userid)?.role ===
                  "visitor"
                  ? "Anda"
                  : data?.users.find((user) => user.id === item.userid)?.name) +
                ` - ${formatDate(item.datecreated)}`
              }
            />
          </List.Item>
        )}
      />
    </main>
  );
}
