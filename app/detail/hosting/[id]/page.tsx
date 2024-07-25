"use client";

import { useContext, useEffect, useState } from "react";
import { Divider } from "@nextui-org/divider";
import { Button, ButtonGroup } from "@nextui-org/button";
import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { getHostingDetail } from "./actions";
import { useParams } from "next/navigation";
import { Tabs, Tab } from "@nextui-org/tabs";
import Link from "next/link";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import PortTab from "@/components/PortTab";
import InformationTab from "@/components/FunctionTab";
import GraphicTab from "@/components/GraphicTab";

export default function Page() {
  const { id } = useParams() as { id: string };
  const [data, setData] = useState<any>(null);
  const [portainerData, setPortainerData] = useState<any>(null);
  const [disabled, setDisabled] = useState(false);
  const user = useContext(FirebaseUserContext);

  useEffect(() => {
    user?.getIdToken().then(token => {
      getHostingDetail(id, token).then(res => {
        setData(res.data);
        setPortainerData(res.portainer);

        setDisabled(res.data.status.toUpperCase() === "EXPIRED");
      })
    })
  }, [user])

  return (
    <main className="py-10 text-foreground">
      <Navbar />

      <Divider className="my-5" />

      <section className="">
        {
          data ? (
            <>
              <div className="flex flex-wrap justify-between gap-5">
                <div>
                  <h1 className="text-2xl font-semibold">{data.name}</h1>
                  <p className="text-xs mt-2">{data.variant}</p>
                </div>
                <div>
                  <Link href={`/renew/${data.id}`}>
                    <Button variant="flat" color="success" className="font-semibold">
                      Perpanjang Hosting
                    </Button>
                  </Link>
                </div>
              </div>

              <Divider className="my-5" />

              <div>
                <p className="font-semibold">State: <span className="underline">{portainerData.state}</span></p>
                <p className="font-semibold">Status: <span className="underline">{portainerData.status}</span></p>
              </div>

              <ButtonGroup variant="flat" isDisabled={disabled} className="mt-10 justify-start flex gap-3 *:font-semibold flex-wrap">
                <Button color="success">Start</Button>
                <Button color="danger">Stop</Button>
                <Button color="default">Reboot</Button>
                <Button color="default">Reinstall</Button>
              </ButtonGroup>

              <Tabs className="mt-10 *:font-semibold flex flex-wrap" size="lg">
                <Tab key={"Information"} title="Informasi">
                  <InformationTab data={data} />
                </Tab>
                <Tab key={"Ports"} title="Ports">
                  <PortTab portainerData={portainerData} data={data} />
                </Tab>
                <Tab key={"Graphics"} title="Grafik">
                  <GraphicTab id={id} containerId={portainerData.id} />
                </Tab>
                <Tab key={"Console"} title="Konsol">
                  <GraphicTab id={id} containerId={portainerData.id} />
                </Tab>
              </Tabs>
            </>
          ) : (
            <Loading fullScreen={false} />
          )
        }
      </section>

    </main>
  );
}
