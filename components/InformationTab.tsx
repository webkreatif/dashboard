"use client";

import { Divider, Card, Tag } from "antd";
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
              <Tag className="font-semibold">{endpointData.publicURL}</Tag>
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
              <Tag className="font-semibold">
                ssh user@{endpointData.publicURL} -p{" "}
                {
                  portainerData.ports.filter(
                    (p: { privatePort: number }) => p.privatePort === 22,
                  )[0].publicPort
                }
              </Tag>
            </p>
            <p>
              User: <Tag className="font-semibold">user</Tag>
            </p>
            <p>
              Port:{" "}
              <Tag className="font-semibold">
                {
                  portainerData.ports.filter(
                    (p: { privatePort: number }) => p.privatePort === 22,
                  )[0].publicPort
                }
              </Tag>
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
