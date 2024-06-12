"use client"

import { useContext, useEffect, useState } from "react";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { UserDataContext } from "@/stores/UserDataStore";
import { fetchUserData } from "./actions";
import Breadcrumb from "@/components/breadCrumb";
import { Card, CardBody } from "@nextui-org/card";
import HomeCard from "@/components/homeCard";

export default function Home() {
  const user = useContext(FirebaseUserContext)
  const [userData, setUserData] = useContext(UserDataContext)

  useEffect(() => {
    if (user) {
      user.getIdToken().then(token => {
        fetchUserData(token).then(data => {
          setUserData(data)
        })
      })
    }
  }, [user])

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
    return (
      <main className="text-white">
        <h1>Loading...</h1>
      </main>
    );
  }

  return (
    <main className="text-white py-10">
      <h1 className="text-3xl font-semibold lg:text-4xl mb-5">Selamat {greeting} {userData.username}</h1>
      <Breadcrumb />

      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 *:w-full *:aspect-square">
        <HomeCard title="Diproses" number={0} />
        <HomeCard title="Belum Diproses" number={0} />
        <HomeCard title="Belum Dibayar" number={0} />
        <HomeCard title="Total Order" number={0} />
      </section>

      <Card className="mt-20 bg-default-50 p-6 rounded-lg">
        <CardBody>
          <h2 className="font-semibold text-xl">Orderan Anda</h2>
        </CardBody>
      </Card>

      <section>

      </section>
    </main>
  );
}
