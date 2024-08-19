"use client";

import type { DescriptionsProps, TableProps } from "antd";

import { useContext, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Badge,
  Descriptions,
  Watermark,
  Card,
  Button,
  Divider,
  Table,
} from "antd";
import html2canvas from "html2canvas";
import Link from "next/link";

import { getCheckout } from "./actions";

import { UserDataContext } from "@/stores/UserDataStore";
import Breadcrumb from "@/components/breadCrumb";
import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { formatCurrency } from "@/lib/formatCurrency";

interface DataType {
  key: string;
  name: string;
  price: number;
}

export default function Home() {
  const user = useContext(FirebaseUserContext);
  const [userData] = useContext(UserDataContext);
  const { id } = useParams() as { id: string };
  const [checkoutData, setCheckoutData] = useState<any | null>(null);

  useEffect(() => {
    if (!user) return;

    user.getIdToken().then((token) => {
      getCheckout(id, token).then((res) => {
        setCheckoutData(res);
      });
    });
  }, [user]);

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

  if (checkoutData) {
    const tableData: DataType[] = checkoutData.transaction.order_items.map(
      (item: { name: string; subtotal: number }) => ({
        key: item.name,
        name: item.name,
        price: item.subtotal,
      }),
    );

    items = [
      {
        label: "Invoice",
        children: `#${checkoutData.checkout.id}`,
      },
      {
        label: "Tipe Pembayaran",
        children: checkoutData.checkout.type,
      },
      {
        label: "Metode Pembayaran",
        children: checkoutData.transaction.payment_name,
      },
      {
        label: "Tanggal Invoice",
        children: new Date(checkoutData.checkout.createdAt).toLocaleDateString(
          "id-ID",
          {
            day: "numeric",
            month: "long",
            year: "numeric",
          },
        ),
      },
      {
        label: "Status",
        children: (
          <Badge
            status={
              checkoutData.checkout.status.toLowerCase() === "pending"
                ? "processing"
                : checkoutData.checkout.status.toLowerCase() === "paid"
                  ? "success"
                  : "error"
            }
            text={checkoutData.checkout.status}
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
        children: `${formatCurrency(checkoutData.transaction.amount_received)}`,
        span: 3,
      },
      {
        label: "Fee",
        children: `${formatCurrency(checkoutData.transaction.fee_customer)}`,
      },
      {
        label: "Total",
        children: `${formatCurrency(checkoutData.transaction.amount)}`,
      },
    ];
  }

  function printInvoice() {
    html2canvas(document.querySelector("#invoice") as HTMLElement).then(
      (canvas) => {
        const a = document.createElement("a");

        a.href = canvas.toDataURL("image/png");
        a.download = `invoice-${checkoutData.checkout.id}.png`;
        a.click();
      },
    );
  }

  return (
    <main className="py-10 text-foreground">
      <Navbar />

      <Divider className="my-5" />

      <Breadcrumb />

      <br className="my-5" />

      {checkoutData ? (
        <section className="grid lg:grid-cols-4 gap-3">
          <Card
            className="md:col-span-3 order-last lg:-order-last overflow-x-auto"
            extra={
              <Link
                href={checkoutData.transaction.checkout_url}
                target="_blank"
              >
                <Button className="font-semibold w-fit" type="primary">
                  Link Pembayaran
                </Button>
              </Link>
            }
            id="invoice"
            title={`Invoice #${checkoutData.checkout.id}`}
          >
            <Watermark
              content={[
                "www.webkreatif.id",
                checkoutData.checkout.status.toLowerCase() === "paid"
                  ? checkoutData.status
                  : null,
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
