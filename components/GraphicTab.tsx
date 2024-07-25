"use client";

import { useContext, useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Loading from "@/components/loading";
import { Card, CardBody } from "@nextui-org/card";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import { getContainerStats } from "@/app/detail/hosting/[id]/actions";

interface Bytes {
    num: number;
    unit: string;
}

interface Stats {
    cpuUsagePercent: number;
    memoryUsage: Bytes;
    ioUsage: {
        read: Bytes;
        write: Bytes;
    };
    networkUsage: {
        rxBytes: Bytes;
        txBytes: Bytes;
    };
}

function formatBytes(bytes: number, decimals = 2): { num: number, unit: string } {
    if (bytes === 0) return { num: 0, unit: 'B' };

    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return {
        num: parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)),
        unit: sizes[i]
    }
}

function extractStats(data: any): Stats {
    const cpuDelta = data.cpuStats.cpuUsage.totalUsage - data.precpuStats.cpuUsage.totalUsage;
    const systemCpuDelta = data.cpuStats.systemCpuUsage - data.precpuStats.systemCpuUsage;
    const cpuUsagePercent = systemCpuDelta > 0 ? (cpuDelta / systemCpuDelta) * 100 : 0;

    const memoryUsage = formatBytes(data.memoryStats.usage);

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
        rxBytes: formatBytes(data.networks.eth0.rxBytes),
        txBytes: formatBytes(data.networks.eth0.txBytes),
    };

    return {
        cpuUsagePercent: Math.round(cpuUsagePercent),
        memoryUsage,
        ioUsage: {
            read: formatBytes(ioUsage.read),
            write: formatBytes(ioUsage.write),
        },
        networkUsage
    };
}

export default function GraphicTab({ id, containerId }: { id: string, containerId: string }) {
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
                            <Area type="monotone" dataKey="stats.memoryUsage.num" stroke="#4b5cc9" fill="#4b5cc9" name="Memory Usage" unit={" " + data[data.length - 1].stats.memoryUsage.unit} />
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
                            <Area type="monotone" dataKey="stats.networkUsage.rxBytes.num" stroke="#c94d4b" fill="#c94d4b" name="rxBytes" unit={" " + data[data.length - 1].stats.networkUsage.rxBytes.unit} />
                            <Area type="monotone" dataKey="stats.networkUsage.txBytes.num" stroke="#4bc3c9" fill="#4bc3c9" name="txBytes" unit={" " + data[data.length - 1].stats.networkUsage.txBytes.unit} />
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
                            <Area type="monotone" dataKey="stats.ioUsage.read.num" stroke="#4bc96c" fill="#4bc96c" name="Read" unit={" " + data[data.length - 1].stats.ioUsage.read.unit} />
                            <Area type="monotone" dataKey="stats.ioUsage.write.num" stroke="#c94b66" fill="#c94b66" name="Write" unit={" " + data[data.length - 1].stats.ioUsage.write.unit} />
                        </AreaChart>
                    </div>
                </CardBody>
            </Card>
        </section>
    )
}