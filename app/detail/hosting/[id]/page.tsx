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
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@nextui-org/modal";
import Breadcrumb from "@/components/breadCrumb";
import Loading from "@/components/loading";
import Navbar from "@/components/navbar";
import { checkPortAvailable, getContainerStats, getHostingDetail } from "./actions";
import { useParams } from "next/navigation";
import { Tabs, Tab } from "@nextui-org/tabs";
import { Card, CardBody } from "@nextui-org/card";
import { Input } from "@nextui-org/input";
import Link from "next/link";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

function PortTab({ data }: { data: any }) {
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
  const [error, setError] = useState("");

  function handleSubmit(form: FormData) {
    setError("");
    checkPortAvailable(form.get("public") as string).then(res => {
      if (res) {
        console.log("Port available")
        onClose();
      } else {
        console.log("Port not available")
        setError("Port tidak bisa digunakan")
      }
    })
  }

  return (
    <>
      <Card>
        <CardBody>
          <Table>
            <TableHeader>
              <TableColumn width={70} key="type">Type</TableColumn>
              <TableColumn key="private">Port Private</TableColumn>
              <TableColumn key="public">Port Publik</TableColumn>
              <TableColumn className="flex justify-end items-center" key="action">Aksi</TableColumn>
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
                    <Button color="danger" variant="flat">Hapus</Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          <Button onPress={onOpen} color="primary" variant="flat" className="w-fit ml-auto mt-5 font-semibold">
            Tambah Port
          </Button>
        </CardBody>
      </Card>

      <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="blur">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <h1>Menambahkan Port Publik</h1>
                <p className="text-xs">Port yang bisa digunakan adalah antara <span className="text-success">30000 - 60000</span></p>
              </ModalHeader>
              <form action={handleSubmit}>
                <ModalBody>
                  <Input isRequired required label="Port Private" placeholder="Port Private" type="number" name="private" />
                  <Input errorMessage={error} isInvalid={!!error} isRequired required label="Port Publik" placeholder="Port Publik" type="number" name="public" />
                  <p className="text-xs text-danger">Dengan menambahkan port, <strong>hosting anda akan reboot</strong></p>
                </ModalBody>
                <ModalFooter>
                  <Button color="danger" variant="light" onPress={onClose}>
                    Tutup
                  </Button>
                  <Button type="submit" color="primary">
                    Tambah
                  </Button>
                </ModalFooter>
              </form>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  )
}

interface Stats {
  cpuUsagePercent: number;
  memoryUsageMB: number;
  ioUsage: {
    read: number;
    write: number;
  };
  networkUsage: {
    rxBytes: number;
    txBytes: number;
  };
}


function extractStats(data: any): Stats {
  const cpuDelta = data.cpuStats.cpuUsage.totalUsage - data.precpuStats.cpuUsage.totalUsage;
  const systemCpuDelta = data.cpuStats.systemCpuUsage - data.precpuStats.systemCpuUsage;
  const cpuUsagePercent = systemCpuDelta > 0 ? (cpuDelta / systemCpuDelta) * 100 : 0;

  const memoryUsageMB = data.memoryStats.usage / (1024 * 1024);

  const ioUsage = data.blkioStats.ioServiceBytesRecursive.reduce(
    (total: { read: number; write: number }, io: { op: string; value: number }) => {
      if (io.op === 'Read') {
        total.read += io.value;
      } else if (io.op === 'Write') {
        total.write += io.value;
      }
      return total;
    },
    { read: 0, write: 0 }
  );

  const networkUsage = {
    rxBytes: data.networks.eth0.rxBytes,
    txBytes: data.networks.eth0.txBytes
  };

  return {
    cpuUsagePercent: Math.round(cpuUsagePercent),
    memoryUsageMB,
    ioUsage,
    networkUsage
  };
}

function GraphicTab({ id, containerId }: { id: string, containerId: string }) {
  const [data, setData] = useState<{ stats: Stats, time: string }[]>([]);
  const user = useContext(FirebaseUserContext);

  useEffect(() => {
    user?.getIdToken().then(token => {
      getContainerStats(id, containerId, token).then(res => {
        setData((prev) => [...prev, {
          stats: extractStats(res),
          time: new Date().toLocaleTimeString("id-ID", {
            hour: "numeric",
            minute: "numeric",
            second: "numeric",
          })
        }].slice(-10))
      })
    })

    const interval = setInterval(() => {
      user?.getIdToken().then(token => {
        getContainerStats(id, containerId, token).then(res => {
          setData((prev) => [...prev, {
            stats: extractStats(res),
            time: new Date().toLocaleTimeString("id-ID", {
              hour: "numeric",
              minute: "numeric",
              second: "numeric",
            })
          }].slice(-10))
        })
      })
    }, 5000);

    return () => clearInterval(interval);
  }, [user])

  if (!data.length) {
    return <Loading fullScreen={false} />
  }

  return (
    <section className="grid lg:grid-cols-2 gap-5">
      <Card>
        <CardBody>
          <div className="flex flex-col items-center">
            <p className="font-semibold text-xl mb-5 text-center">CPU Usage</p>

            <AreaChart
              width={400}
              height={200}
              data={data}
              className="w-full aspect-square"
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="stats.cpuUsagePercent" stroke="#c9b64b" fill="#c9b64b" name="Cpu Usage" />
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
              data={data}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="stats.memoryUsageMB" stroke="#4b5cc9" fill="#4b5cc9" name="Memory Usage" />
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
              data={data}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="stats.networkUsage.rxBytes" stroke="#c94d4b" fill="#c94d4b" name="rxBytes" />
              <Area type="monotone" dataKey="stats.networkUsage.txBytes" stroke="#4bc3c9" fill="#4bc3c9" name="txBytes" />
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
              data={data}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="stats.ioUsage.read" stroke="#4bc96c" fill="#4bc96c" name="Read" />
              <Area type="monotone" dataKey="stats.ioUsage.write" stroke="#c94b66" fill="#c94b66" name="Write" />
            </AreaChart>
          </div>
        </CardBody>
      </Card>
    </section>
  )
}

function InformationTab({ data }: { data: any }) {
  return (
    <section className="grid md:grid-cols-3 gap-5 relative">
      <Card className="md:col-span-2">
        <CardBody className="*:font-semibold">
          <p>IP: </p>
          <p>VNC Link: </p>
          <p>Filebrowser Link: </p>
          <Divider className="my-5" />
          <p>SSH: </p>
          <p>User: </p>
          <p>Port: </p>
        </CardBody>
      </Card>
      <Card className="sticky top-10 order-first md:order-last h-fit">
        <CardBody>
          <div className="*:font-semibold">
            <p className={`${data.status.toUpperCase() === "EXPIRED" ? "text-danger" : "text-success"}`}>Status: {data.status}</p>
            <p>{data.status.toUpperCase() === "EXPIRED" ? "Akan dihapus pada" : "Tenggat pada"}: {new Date(data.expiredAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "numeric",
              minute: "numeric",
            })}</p>
          </div>
        </CardBody>
      </Card>
    </section>
  )
}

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

              <div className="mt-5 flex gap-3 *:font-semibold flex-wrap">
                <Button color="success" variant="flat" isDisabled={disabled}>Start</Button>
                <Button color="danger" variant="flat" isDisabled={disabled}>Stop</Button>
                <Button color="default" variant="flat" isDisabled={disabled}>Reboot</Button>
                <Button color="default" variant="flat" isDisabled={disabled}>Reinstall</Button>
              </div>

              <Tabs className="mt-10 *:font-semibold" size="lg">
                <Tab key={"Information"} title="Informasi">
                  <InformationTab data={data} />
                </Tab>
                <Tab key={"Ports"} title="Ports">
                  <PortTab data={portainerData} />
                </Tab>
                <Tab key={"Graphics"} title="Grafik">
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
