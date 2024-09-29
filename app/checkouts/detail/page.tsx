"use client";

import type { DescriptionsProps, TableProps } from "antd";

import { useContext, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Badge, Descriptions, Watermark, Card, Button, Table } from "antd";
import html2canvas from "html2canvas";
import Link from "next/link";

import { getCheckout } from "./actions";

import { UserDataContext } from "@/stores/UserDataStore";
import Breadcrumb from "@/components/breadCrumb";
import Loading from "@/components/loading";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { formatCurrency } from "@/lib/formatCurrency";
import formatDate from "@/lib/formatDate";
import { useQuery } from "@tanstack/react-query";

interface DataType {
  key: string;
  name: string;
  price: number;
}

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useContext(FirebaseUserContext);
  const [userData] = useContext(UserDataContext);
  const checkoutData = useQuery({
    queryKey: ["checkout", searchParams.get("id")],
    queryFn: async () => {
      const token = await user?.getIdToken();
      return getCheckout(searchParams.get("id")!, token!);
    },
    enabled: !!user,
  });

  if (!searchParams.get("id")) {
    return router.push("/checkouts");
  }

  let items: DescriptionsProps["items"] = [];
  const columns: TableProps<DataType>["columns"] = [
    {
      title: "Nama",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Harga",
      dataIndex: "price",
      key: "price",
      render: (price) => formatCurrency(price),
    },
  ];

  if (checkoutData.data) {
    const tableData: DataType[] = checkoutData.data?.transaction.order_items.map(
      (item: { name: string; subtotal: number }) => ({
        key: item.name,
        name: item.name,
        price: item.subtotal,
      }),
    );

    items = [
      {
        label: "Invoice",
        children: `#${checkoutData.data?.checkout.id}`,
      },
      {
        label: "Tipe Pembayaran",
        children: checkoutData.data?.checkout.type,
      },
      {
        label: "Metode Pembayaran",
        children: checkoutData.data?.transaction.payment_name,
      },
      {
        label: "Tanggal Invoice",
        children: formatDate(checkoutData.data?.checkout.createdAt),
      },
      {
        label: "Status",
        children: (
          <Badge
            status={
              checkoutData.data?.checkout.status.toLowerCase() === "pending"
                ? "processing"
                : checkoutData.data?.checkout.status.toLowerCase() === "paid"
                  ? "success"
                  : "error"
            }
            text={checkoutData.data?.checkout.status}
          />
        ),
        span: 2,
      },
      {
        label: "Dibayar kepada",
        children: "WebKreatif - www.webkreatif.id",
      },
      {
        label: "Dibayar oleh",
        children: userData.fullName,
        span: 2,
      },
      {
        label: "Produk",
        children: <Table columns={columns} dataSource={tableData} />,
        span: 3,
      },
      {
        label: "Subtotal",
        children: `${formatCurrency(checkoutData.data?.transaction.amount_received)}`,
        span: 3,
      },
      {
        label: "Fee",
        children: `${formatCurrency(checkoutData.data?.transaction.fee_customer)}`,
      },
      {
        label: "Total",
        children: `${formatCurrency(checkoutData.data?.transaction.amount)}`,
      },
    ];
  }

  function printInvoice() {
    html2canvas(document.querySelector("#invoice") as HTMLElement).then(
      (canvas) => {
        const a = document.createElement("a");

        a.href = canvas.toDataURL("image/png");
        a.download = `invoice-${checkoutData.data?.checkout.id}.png`;
        a.click();
      },
    );
  }

  return (
    <main className="text-foreground">
      {!checkoutData.isPending ? (
        <section className="grid lg:grid-cols-4 gap-3">
          <Card
            className="md:col-span-3 order-last lg:-order-last overflow-x-auto"
            extra={
              <Link
                href={checkoutData.data?.transaction.checkout_url as string}
                target="_blank"
              >
                <Button className="font-semibold w-fit" type="primary">
                  Link Pembayaran
                </Button>
              </Link>
            }
            id="invoice"
            title={`Invoice #${checkoutData.data?.checkout.id}`}
          >
            <Watermark
              content={[
                "www.webkreatif.id",
                checkoutData.data?.checkout.status.toLowerCase() === "paid"
                  ? checkoutData.data?.checkout.status
                  : "",
              ]}
            >
              <Descriptions bordered items={items} layout="vertical" />
            </Watermark>
          </Card>
          <Button
            className="font-semibold w-fit mb-3"
            type="primary"
            onClick={printInvoice}
          >
            Cetak Invoice
          </Button>
        </section>
      ) : (
        <Loading fullScreen={false} />
      )}
    </main>
  );
}
