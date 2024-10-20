"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useRef, useState } from "react";
import { Button, Card, Tour, TourProps } from "antd";
import Link from "next/link";
import { hasCookie, setCookie } from "cookies-next";

import { getDetail, getGuides, getLoginPanelUrl } from "./actions";

import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import Loading from "@/components/loading";
import formatDate from "@/lib/formatDate";
import HelpContent from "@/components/helpContent";

export default function Page() {
  const searchParams = useSearchParams();
  const user = useContext(FirebaseUserContext);
  const router = useRouter();
  const { data, isPending, isError } = useQuery({
    queryFn: async () => {
      const token = await user?.getIdToken();

      return getDetail({
        id: searchParams.get("id")!,
        token: token!,
      });
    },
    queryKey: ["detail", searchParams.get("id")],
    enabled: !!user,
  });
  const { data: guides, isPending: guidePending } = useQuery({
    queryFn: async () => {
      return getGuides();
    },
    queryKey: ["wordpress-guides"],
  });
  const { data: panelLogin, isPending: panelLoginPending } = useQuery({
    queryFn: async () => {
      const token = await user?.getIdToken();

      return getLoginPanelUrl({
        id: searchParams.get("id")!,
        token: token!,
      });
    },
    queryKey: ["panel-login", searchParams.get("id")],
    enabled: !!user && !!data,
  })

  const [tour, setTour] = useState(false);

  useEffect(() => {
    if (!hasCookie("wordpress-hosting-tour")) {
      setTour(true);
    }
  }, []);

  const statusRef = useRef(null);
  const detailRef = useRef(null);
  const extendRef = useRef(null);
  const panelRef = useRef(null);
  const emailRef = useRef(null);
  const helpRef = useRef(null);
  const contactRef = useRef(null);

  const steps: TourProps["steps"] = [
    {
      target: () => statusRef.current,
      title: "Status produk",
      description: "Lihat status produk yang kamu beli",
    },
    {
      target: () => detailRef.current,
      title: "Detail produk",
      description: "Ini detail untuk WordPress Hosting kamu",
    },
    {
      target: () => extendRef.current,
      title: "Perpanjang produk",
      description: "Kamu bisa perpanjang masa aktif produk kamu disini",
    },
    {
      target: () => panelRef.current,
      title: "Login panel",
      description:
        'Kamu dapat login ke panel dengan "Masuk ke panel", password sudah kamu set sebelumnya',
    },
    {
      target: () => emailRef.current,
      title: "Login email",
      description:
        'Kamu dapat login ke email dengan "Masuk ke email", password sudah kamu set sebelumnya',
    },
    {
      target: () => helpRef.current,
      title: "Panduan",
      description:
        "Jika kamu membutuhkan bantuan, kamu bisa melihat panduan disini",
    },
    {
      target: () => contactRef.current,
      title: "Hubungi kami",
      description:
        "Jika kamu membutuhkan bantuan lebih lanjut, kamu bisa menghubungi kami",
    },
  ];

  if (!searchParams.get("id") || isError) {
    return router.push("/wordpress-hosting");
  }

  if (isPending) {
    return <Loading />;
  }

  console.log(panelLogin);

  return (
    <main className="grid md:grid-cols-3 gap-5">
      <Tour
        open={tour}
        steps={steps}
        onClose={() => {
          setTour(false);
          setCookie("wordpress-hosting-tour", "true");
        }}
      />

      <div className="grid gap-5">
        <Card ref={statusRef} className="h-fit" title="Status produk">
          <p className="capitalize">Status: {data?.status.toLowerCase()}</p>
          <p>Masa aktif: {formatDate(data?.expiredAt!)}</p>
          <p>Dibeli pada: {formatDate(data?.createdAt!)}</p>
        </Card>

        <Card ref={helpRef} loading={guidePending} title="Panduan">
          <ul>
            {guides?.data.map((guide) => (
              <li key={guide.id}>
                <Link href={guide.url} target="_blank">
                  {guide.name}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card ref={contactRef} title="Bantuan">
          <HelpContent />
        </Card>
      </div>
      <Card
        ref={detailRef}
        className="md:col-span-2 h-fit"
        extra={[
          <Link key={"extend"} href={`/renew?id=${data?.id}`}>
            <Button ref={extendRef} type="primary">
              Perpanjang
            </Button>
            ,
          </Link>,
        ]}
        title={data?.name}
      >
        <Card

          ref={panelRef}
          extra={[
            <Button loading={panelLoginPending} type="link">
              <Link
                key={"panel"}
                href={panelLogin || "https://panel.webkreatif.id"}
                target="_blank"
              >
                Masuk ke panel
              </Link>
            </Button>
          ]}
          title="Login Panel"
        >
          <p className="">
            Username:{" "}
            <span className="font-semibold">
              {data?.wordpressHosting.username}
            </span>
          </p>
          <p>
            Password:{" "}
            <span className="underline">Password yang sudah di set user</span>
          </p>
        </Card>

        <Card
          ref={emailRef}
          className="mt-5"
          extra={[
            <Button type="link">
              <Link
                key={"wordpress"}
                href={`https://${data?.wordpressHosting.domain}/wp-admin`}
                target="_blank"
              >
                Masuk ke WordPress
              </Link>
            </Button>
          ]}
          title="Login Admin WordPress"
        >
          <p className="">
            Username:{" "}
            <span className="font-semibold">
              {data?.wordpressHosting.username}
            </span>
          </p>
          <p>
            Password:{" "}
            <span className="underline">Password yang sudah di set user</span>
          </p>
        </Card>
      </Card>
    </main>
  );
}
