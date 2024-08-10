"use client";

import { Divider, Card } from "antd";
import { Code } from "@nextui-org/code";
import Link from "next/link";

import Loading from "./loading";

export default function InformationTab({
  data,
  endpointData,
  portainerData,
}: {
  data: any;
  endpointData: any;
  portainerData: any;
}) {
  return (
    <section className="grid md:grid-cols-3 gap-5 relative">
      <Card className="md:col-span-2 *:font-semibold space-y-5">
        {portainerData && endpointData && portainerData.state !== "exited" ? (
          <>
            <p>
              IP Publik:{" "}
              <Code className="font-semibold">{endpointData.publicURL}</Code>
            </p>
            <p>
              Console Url:{" "}
              <Link
                className="text-blue-500"
                href={`http://${endpointData.publicURL}:${portainerData.ports.filter((p: { privatePort: number }) => p.privatePort === 6080)[0].publicPort}`}
                target="_blank"
              >
                Click here
              </Link>
            </p>
            <Divider className="my-5" />
            <p>
              SSH:{" "}
              <Code className="font-semibold">
                ssh user@{endpointData.publicURL} -p{" "}
                {
                  portainerData.ports.filter(
                    (p: { privatePort: number }) => p.privatePort === 22,
                  )[0].publicPort
                }
              </Code>
            </p>
            <p>
              User: <Code className="font-semibold">user</Code>
            </p>
            <p>
              Port:{" "}
              <Code className="font-semibold">
                {
                  portainerData.ports.filter(
                    (p: { privatePort: number }) => p.privatePort === 22,
                  )[0].publicPort
                }
              </Code>
            </p>
          </>
        ) : (
          <Loading fullScreen={false} />
        )}
      </Card>
      <Card className="sticky top-10 order-first md:order-last h-fit">
        <div className="*:font-semibold">
          <p
            className={`${data.status.toUpperCase() === "EXPIRED" ? "text-danger" : "text-success"}`}
          >
            Status: {data.status}
          </p>
          {data.status.toUpperCase() === "EXPIRED" ? (
            <p className="text-danger">Segera perpanjang hosting anda</p>
          ) : null}
          <p>
            {data.status.toUpperCase() === "EXPIRED"
              ? "Akan dihapus pada"
              : "Tenggat pada"}
            :{" "}
            {new Date(data.expiredAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "numeric",
              minute: "numeric",
            })}
          </p>
        </div>
      </Card>
    </section>
  );
}
