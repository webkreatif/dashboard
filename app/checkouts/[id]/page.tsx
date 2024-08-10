"use client";

import type { DescriptionsProps } from "antd";

import { useContext, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Badge, Descriptions, Watermark, Card, Button, Divider } from "antd";
import html2canvas from "html2canvas";

import { getCheckout } from "./actions";

import { UserDataContext } from "@/stores/UserDataStore";
import Breadcrumb from "@/components/breadCrumb";
import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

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

  if (checkoutData) {
    items = [
      {
        label: "Invoice",
        children: `#${checkoutData.id}`,
      },
      {
        label: "Tipe Pembayaran",
        children: checkoutData.type,
      },
      {
        label: "Metode Pembayaran",
        children: checkoutData.paymentMethod,
      },
      {
        label: "Tanggal Invoice",
        children: new Date(checkoutData.createdAt).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      },
      {
        label: "Status",
        children: (
          <Badge
            status={
              checkoutData.status.toLowerCase() === "pending"
                ? "processing"
                : checkoutData.status.toLowerCase() === "paid"
                  ? "success"
                  : "error"
            }
            text={checkoutData.status}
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
        children: null,
        span: 3,
      },
      {
        label: "Subtotal",
        children: `${new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
        }).format(
          checkoutData.products.reduce(
            (acc: number, curr: { price: number }) => acc + curr.price,
            0,
          ),
        )}`,
        span: 3,
      },
      {
        label: "Pajak",
        children: `${new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
        }).format(checkoutData.tax)}`,
      },
      {
        label: "Total",
        children: `${new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
        }).format(
          checkoutData.products.reduce(
            (acc: number, curr: { price: number }) => acc + curr.price,
            0,
          ) + checkoutData.tax,
        )}`,
      },
    ];
  }

  function printInvoice() {
    html2canvas(document.querySelector("#invoice") as HTMLElement).then(
      (canvas) => {
        const a = document.createElement("a");

        a.href = canvas.toDataURL("image/png");
        a.download = `invoice-${checkoutData.id}.png`;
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
            className="md:col-span-3 order-last lg:-order-last"
            id="invoice"
            title={`Invoice #${checkoutData.id}`}
          >
            <Watermark
              content={[
                "www.webkreatif.id",
                checkoutData.status.toLowerCase() === "paid"
                  ? checkoutData.status
                  : null,
              ]}
            >
              <Descriptions bordered items={items} layout="vertical" />
            </Watermark>
          </Card>
          <Button
            className="font-semibold w-fit mb-2"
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
