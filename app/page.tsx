"use client";

import { useContext } from "react";
import { Badge } from "antd";
import { useQuery } from "@tanstack/react-query";

import { getTickets } from "./actions";

import { UserDataContext } from "@/stores/UserDataStore";
import HomeCard from "@/components/homeCard";
import Loading from "@/components/loading";
import { truncateString } from "@/lib/truncateString";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

export default function Home() {
  const [userData] = useContext(UserDataContext);
  const user = useContext(FirebaseUserContext);
  const { data, isPending } = useQuery({
    queryKey: ["user", "tickets"],
    queryFn: async () => {
      const token = await user?.getIdToken();

      return getTickets(token!);
    },
    enabled: !!user,
  });

  const currentHour = new Date().getHours();
  let greeting = "";

  if (currentHour >= 0 && currentHour < 6) {
    greeting = "Malam";
  } else if (currentHour >= 6 && currentHour < 12) {
    greeting = "Pagi";
  } else if (currentHour >= 12 && currentHour < 18) {
    greeting = "Siang";
  } else {
    greeting = "Malam";
  }

  if (!userData) {
    return <Loading />;
  }

  return (
    <main className="text-foreground">
      <h1 className="text-3xl font-semibold lg:text-4xl mb-5">
        Selamat {greeting}, {truncateString(userData.username, 15)}
      </h1>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10 *:w-full *:aspect-square font-semibold">
        <HomeCard
          href="/checkouts"
          number={
            userData.checkouts.filter(
              (v: any) => v.status.toLowerCase() === "paid",
            ).length.toString()
          }
          title="Sudah dibayar"
        />
        <HomeCard
          href="/checkouts"
          number={
            userData.checkouts.filter(
              (v: any) => v.status.toLowerCase() === "pending",
            ).length.toString()
          }
          title="Belum dibayar"
        />
        <HomeCard
          href="/checkouts"
          number={userData.checkouts.length.toString()}
          title="Total Order"
        />
        <Badge.Ribbon text={`${data?.open ?? 0} Tiket terbuka`}>
          <HomeCard
            href="/tickets"
            loading={isPending}
            number={data?.data.length.toString() ?? 0}
            title="Tiket Support"
          />
        </Badge.Ribbon>
      </section>
    </main>
  );
}
