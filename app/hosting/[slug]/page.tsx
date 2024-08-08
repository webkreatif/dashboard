"use client";

import { useEffect, useState } from "react";
import { Divider } from "@nextui-org/divider";
import Image from "next/image";
import { Card, CardBody } from "@nextui-org/card";
import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Link from "next/link";
import { useParams } from "next/navigation";
import Markdown from "react-markdown";

import { getHosting } from "./actions";

import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import Breadcrumb from "@/components/breadCrumb";
import { assetsHost } from "@/config/site";

export default function Page() {
  const [data, setData] = useState<any | null>(null);
  const { slug } = useParams() as { slug: string };
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    getHosting(slug).then((res) => {
      setData(res);
    });
  }, []);

  if (!data) {
    return (
      <main className="py-10">
        <Navbar />

        <Divider className="my-5" />

        <Loading fullScreen={false} />
      </main>
    );
  }

  return (
    <main className="py-10">
      <Navbar />

      <Divider className="my-5" />

      <Breadcrumb />

      <section className="mt-5">
        <div className="md:grid flex flex-col-reverse md:grid-cols-4 lg:grid-cols-6 gap-5 justify-between">
          <div className="md:col-span-3 lg:col-span-4 mt-5 md:mt-0">
            <h1 className="text-2xl lg:text-4xl font-semibold">{data.title}</h1>
            <Markdown className="mt-5 text-sm hidden md:block text-balance">
              {data.description}
            </Markdown>
          </div>
          <div className="hidden lg:block" />
          <Image
            priority
            alt={data.title}
            className="object-cover w-full"
            height={200}
            src={`${assetsHost}/${data.image}`}
            width={200}
          />
        </div>

        <Divider className="my-5" />

        <Input
          className="w-full"
          placeholder="Cari produk"
          onValueChange={(v) => setSearch(v)}
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 mt-5 gap-3">
          {/* @ts-ignore */}
          {data.variant && data.variant.length > 0 ? (
            data.variant
              .filter((item: any) =>
                item.title.toLowerCase().includes(search.toLowerCase()),
              )
              .map((item: any) => (
                <Card key={item.title}>
                  <CardBody>
                    <div className="flex flex-col md:flex-row justify-between">
                      <div>
                        <h2 className="font-semibold">{item.title}</h2>
                        <table className="text-xs mt-3 space-y-1">
                          <td>
                            <tr>▪ vCpu</tr>
                            <tr>▪ Ram</tr>
                            <tr>▪ Storage</tr>
                          </td>
                          <td className="pl-3 font-semibold">
                            <tr>{item.cpu}</tr>
                            <tr>{item.ram} MB</tr>
                            <tr>{item.storage} GB</tr>
                          </td>
                        </table>
                      </div>
                      <p className="font-semibold text-xl mt-5 md:mt-0">
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                        }).format(item.price_per_day)}
                        <span className="text-sm"> / Hari</span>
                      </p>
                    </div>

                    <Button
                      className="font-semibold text-lg w-full p-0 mt-5"
                      color="primary"
                      isDisabled={
                        item.status === "archived" || data.status === "archived"
                      }
                      style={{ backgroundColor: item.theme_color }}
                    >
                      <Link
                        className="w-full"
                        href={`/order/hosting/${item.slug}`}
                      >
                        {item.status === "archived" ||
                          data.status === "archived"
                          ? "Produk Kosong"
                          : "Beli"}
                      </Link>
                    </Button>
                  </CardBody>
                </Card>
              ))
          ) : (
            <div className="col-span-10">
              <Loading fullScreen={false} />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
