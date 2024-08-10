"use client";

import { useEffect, useState } from "react";
import { Divider, Card, Button, Input } from "antd";
import Image from "next/image";
import Link from "next/link";

import { getHostings } from "./actions";

import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { assetsHost } from "@/config/site";

export default function Page() {
  const [data, setData] = useState<any[] | null>([]);
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    getHostings().then((res) => {
      setData(res);
    });
  }, []);

  return (
    <main className="py-10">
      <Navbar />

      <Divider className="my-5" />

      <Input.Search
        placeholder="Cari produk"
        size="large"
        onChange={(e) => setSearch(e.target.value)}
      />

      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mt-5 gap-3">
        {data && data.length > 0 ? (
          data
            ?.filter((v) =>
              v.title.toLowerCase().includes(search.toLowerCase()),
            )
            .map((item) => (
              <Link
                key={item.slug}
                className="w-full"
                href={`/hosting/${item.slug}`}
              >
                <Card
                  key={item.id}
                  hoverable
                  className="w-full aspect-auto md:aspect-[3/4] md:px-3 md:py-2 lg:px-4 lg:py-3 border-2 border-primary"
                  style={{ borderColor: item.theme_color }}
                >
                  <div className="h-full flex items-center">
                    <Image
                      priority
                      alt={item.title}
                      className="object-cover"
                      height={1000}
                      src={`${assetsHost}/${item.image}`}
                      width={1000}
                    />
                  </div>
                  <div>
                    <h1 className="font-semibold mt-5 md:text-lg">
                      {item.title}
                    </h1>
                    <p className="mt-2 text-xs lg:text-sm">
                      Variasi: {item.variant.length}
                    </p>
                  </div>

                  <Button
                    className="font-semibold text-lg w-full p-0 mt-3"
                    disabled={item.status === "archived"}
                    style={{ backgroundColor: item.theme_color }}
                  >
                    {item.status === "archived" ? "Produk Kosong" : "Beli"}
                  </Button>
                </Card>
              </Link>
            ))
        ) : (
          <div className="col-span-10">
            <Loading fullScreen={false} />
          </div>
        )}
      </section>
    </main>
  );
}
