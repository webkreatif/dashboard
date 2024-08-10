"use client";

import { useContext, useEffect, useState } from "react";
import { Divider } from "antd";
import { Button, ButtonGroup } from "@nextui-org/button";
import { useParams } from "next/navigation";
import { Tabs, Tab } from "@nextui-org/tabs";
import Link from "next/link";

import { getHostingDetail, StackAction, stackActions } from "./actions";

import Navbar from "@/components/navbar";
import Loading from "@/components/loading";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import PortTab from "@/components/PortTab";
import InformationTab from "@/components/InformationTab";
import GraphicTab from "@/components/GraphicTab";

export default function Page() {
  const { id } = useParams() as { id: string };
  const [data, setData] = useState<any>(null);
  const [portainerData, setPortainerData] = useState<any>(null);
  const [endpointData, setEndpointData] = useState<any>(null);
  const [disabled, setDisabled] = useState(false);
  const user = useContext(FirebaseUserContext);

  function getData() {
    user?.getIdToken().then((token) => {
      getHostingDetail(id, token).then((res) => {
        setData(res.data);
        setPortainerData(res.portainer);
        setEndpointData(res.endpoint);

        setDisabled(res.data.status.toUpperCase() === "EXPIRED");
      });
    });
  }

  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      getData();
    }, 5000);

    getData();

    return () => clearInterval(interval);
  }, [user]);

  function action(action: StackAction) {
    user?.getIdToken().then((token) => {
      stackActions(id, token, action).then((res) => {
        if (res) {
          getData();
        }
      });
    });
  }

  return (
    <main className="py-10 text-foreground">
      <Navbar />

      <Divider className="my-5" />

      <section className="">
        {data ? (
          <>
            <div className="flex flex-wrap justify-between gap-5">
              <div>
                <h1 className="text-2xl font-semibold">{data.name}</h1>
                <p className="text-xs mt-2">{data.variant}</p>
              </div>
              <div>
                <Link href={`/renew/${data.id}`}>
                  <Button
                    className="font-semibold"
                    color="success"
                    variant="flat"
                  >
                    Perpanjang Hosting
                  </Button>
                </Link>
              </div>
            </div>

            <Divider className="my-5" />

            <div>
              <p className="font-semibold ">
                State:{" "}
                <span className="underline uppercase">
                  {portainerData ? portainerData.state : "STOP"}
                </span>
              </p>
              <p className="font-semibold">
                Status:{" "}
                <span className="underline">
                  {portainerData ? portainerData.status : "STOP"}
                </span>
              </p>
            </div>

            <ButtonGroup
              className="mt-10 justify-start flex gap-3 *:font-semibold flex-wrap"
              isDisabled={disabled}
              variant="flat"
            >
              <Button
                color="success"
                isDisabled={
                  portainerData
                    ? portainerData.state.toLowerCase() === "running"
                    : disabled
                }
                onClick={() => action("start")}
              >
                Start
              </Button>
              <Button
                color="danger"
                isDisabled={
                  portainerData
                    ? portainerData.state.toLowerCase() !== "running"
                    : true
                }
                onClick={() => action("stop")}
              >
                Stop
              </Button>
              <Button
                color="default"
                isDisabled={
                  portainerData
                    ? portainerData.state.toLowerCase() !== "running"
                    : true
                }
                onClick={() => action("reboot")}
              >
                Reboot
              </Button>
            </ButtonGroup>

            <Tabs
              className="mt-10 *:font-semibold flex flex-wrap"
              isDisabled={disabled}
              size="lg"
            >
              <Tab key={"Information"} title="Informasi">
                <InformationTab
                  data={data}
                  endpointData={endpointData}
                  portainerData={portainerData}
                />
              </Tab>
              {portainerData && (
                <Tab key={"Ports"} title="Ports">
                  <PortTab data={data} portainerData={portainerData} />
                </Tab>
              )}
              {portainerData && (
                <Tab key={"Graphics"} title="Grafik">
                  <GraphicTab containerId={portainerData.id} id={id} />
                </Tab>
              )}
            </Tabs>
          </>
        ) : (
          <Loading fullScreen={false} />
        )}
      </section>
    </main>
  );
}
