"use client";

import { useContext, useEffect, useState } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@nextui-org/table";
import { Divider } from "@nextui-org/divider";
import { Button } from "@nextui-org/button";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { UserDataContext } from "@/stores/UserDataStore";
import Breadcrumb from "@/components/breadCrumb";
import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { getHostingDetail } from "./actions";
import { useParams } from "next/navigation";
import { Tabs, Tab } from "@nextui-org/tabs";
import { Card, CardBody } from "@nextui-org/card";

function PortTab({ data }: { data: any }) {
  return (
    <Card>
      <CardBody>
        <Table>
          <TableHeader>
            <TableColumn width={70} key="type">Type</TableColumn>
            <TableColumn key="private">Private Ports</TableColumn>
            <TableColumn key="public">Public Ports</TableColumn>
            <TableColumn className="flex justify-end items-center" key="action">Action</TableColumn>
          </TableHeader>
          <TableBody
            items={data.ports.filter((p: { iP: string }) => p.iP === "0.0.0.0").map((ip: any) => ({
              private: ip.privatePort,
              public: ip.publicPort,
              type: ip.type
            }))}
          >
            {(row: { private: string, public: string, type: string }) => (
              <TableRow key={row.public}>
                <TableCell>{row.type}</TableCell>
                <TableCell>{row.private}</TableCell>
                <TableCell>{row.public}</TableCell>
                <TableCell className="flex justify-end items-center">
                  <Button color="danger" variant="flat">Delete</Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <Button color="primary" variant="flat" className="w-fit ml-auto mt-5 font-semibold">
          Add Port
        </Button>
      </CardBody>
    </Card>
  )
}

function GraphicTab() {
  const dataChart = [
    {
      name: 'Page A',
      uv: 4000,
      pv: 2400,
      amt: 2400,
    },
    {
      name: 'Page B',
      uv: 3000,
      pv: 1398,
      amt: 2210,
    },
    {
      name: 'Page B',
      uv: 2000,
      pv: 9800,
      amt: 2290,
    },
    {
      name: 'Page D',
      uv: 2780,
      pv: 3908,
      amt: 2000,
    },
    {
      name: 'Page E',
      uv: 1890,
      pv: 4800,
      amt: 2181,
    },
    {
      name: 'Page F',
      uv: 2390,
      pv: 3800,
      amt: 2500,
    },
    {
      name: 'Page G',
      uv: 3490,
      pv: 4300,
      amt: 2100,
    },
  ];

  return (
    <section className="grid lg:grid-cols-2 gap-5">
      <Card>
        <CardBody>
          <div className="flex flex-col items-center">
            <p className="font-semibold text-xl mb-5 text-center">CPU Usage</p>

            <AreaChart
              width={400}
              height={200}
              data={dataChart}
              className="w-full aspect-square"
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="uv" stroke="#c9b64b" fill="#c9b64b" />
            </AreaChart>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <div className="flex flex-col items-center">
            <p className="font-semibold text-xl mb-5 text-center">Memory Usage</p>

            <AreaChart
              width={400}
              height={200}
              data={dataChart}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="uv" stroke="#4b5cc9" fill="#4b5cc9" />
            </AreaChart>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <div className="flex flex-col items-center">
            <p className="font-semibold text-xl mb-5 text-center">Network Usage</p>

            <AreaChart
              width={400}
              height={200}
              data={dataChart}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="uv" stroke="#c94d4b" fill="#c94d4b" />
            </AreaChart>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <div className="flex flex-col items-center">
            <p className="font-semibold text-xl mb-5 text-center">I/O Usage</p>

            <AreaChart
              width={400}
              height={200}
              data={dataChart}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="uv" stroke="#4bc96c" fill="#4bc96c" />
            </AreaChart>
          </div>
        </CardBody>
      </Card>
    </section>
  )
}

export default function Home() {
  const { id } = useParams() as { id: string };
  const [data, setData] = useState<any>(null);
  const [portainerData, setPortainerData] = useState<any>(null);


  useEffect(() => {
    getHostingDetail(id).then(res => {
      setData(res.data);
      setPortainerData(res.portainer);
      console.log(res)
    })
  }, [])

  return (
    <main className="py-10 text-foreground">
      <Navbar />

      <Divider className="my-5" />

      <Breadcrumb />

      <section className="mt-5">
        {
          data ? (
            <>
              <div>
                <h1 className="text-2xl font-semibold">{data.name}</h1>
                <p className="text-xs mt-2">{data.variant}</p>
              </div>

              <Divider className="my-5" />

              <div>
                <p className="font-semibold">State: <span className="underline">{portainerData.state}</span></p>
                <p className="font-semibold">Status: <span className="underline">{portainerData.status}</span></p>
              </div>

              <div className="mt-5 flex gap-3 *:font-semibold flex-wrap">
                <Button color="success" variant="flat">Start</Button>
                <Button color="danger" variant="flat">Stop</Button>
                <Button color="default" variant="flat">Reboot</Button>
                <Button color="default" variant="flat">Reinstall</Button>
              </div>

              <Tabs className="mt-10 *:font-semibold" size="lg">
                <Tab key={"Ports"} title="Ports">
                  <PortTab data={portainerData} />
                </Tab>
                <Tab key={"Graphics"} title="Graphics">
                  <GraphicTab />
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
