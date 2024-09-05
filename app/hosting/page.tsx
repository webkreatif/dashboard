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
                  className="w-full aspect-auto border-primary flex-col justify-between"
                  cover={
                    <div className="px-6 pt-6">
                      <Image
                        priority
                        alt={item.title}
                        className="object-cover"
                        height={1000}
                        src={`${assetsHost}/${item.image}`}
                        width={1000}
                      />
                    </div>
                  }
                  style={{ borderColor: item.theme_color }}
                >
                  <Card.Meta
                    description={
                      <div className="grid gap-y-4">
                        Variasi: {item.variant.length}
                        <Button
                          className="font-semibold text-lg w-full hover:text-foreground hover:border-foreground"
                          disabled={item.status === "archived"}
                          style={{ backgroundColor: item.theme_color }}
                        >
                          {item.status === "archived"
                            ? "Produk Kosong"
                            : "Beli"}
                        </Button>
                      </div>
                    }
                    title={item.title}
                  />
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
