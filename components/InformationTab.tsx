"use client";

import { Card } from "antd";
import Markdown from "react-markdown";
import { useEffect, useState } from "react";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";

import Loading from "./loading";

import { getDetail } from "@/app/detail/hosting/[id]/actions";

function getNestedValue(obj: any, path: string) {
  return path.split(".").reduce((acc, key) => {
    const filterMatch = key.match(/^(\w+)\[(\d+)\]$/);

    if (filterMatch) {
      const arrayKey = filterMatch[1]; // e.g., 'disc'
      const filterValue = parseInt(filterMatch[2], 10); // e.g., '500'

      if (Array.isArray(acc[arrayKey])) {
        const found = acc[arrayKey].find(
          (item) => Number(item.privatePort) === Number(filterValue),
        );

        return found ? found.publicPort : "";
      } else {
        return "";
      }
    } else {
      return acc && acc[key] !== undefined ? acc[key] : "";
    }
  }, obj);
}

export default function InformationTab({
  data,
  endpointData,
  portainerData,
}: {
  data: any;
  endpointData: any;
  portainerData: any;
}) {
  const [content, setContent] = useState<any | null>(null);

  const informationData =
    portainerData && endpointData && portainerData.state !== "exited"
      ? {
          publicURL: endpointData.publicURL,
          port: portainerData.ports,
        }
      : null;

  useEffect(() => {
    if (!data) return;
    getDetail(data.variant).then((res) => {
      setContent(res.content);
    });
  }, [data]);

  if (!data || !endpointData || !portainerData) {
    return <Loading fullScreen={true} />;
  }

  return (
    <section className="grid md:grid-cols-3 gap-5 relative">
      <Card className="md:col-span-2 *:font-semibold space-y-5">
        {informationData && content ? (
          <>
            <Markdown
              className="text-balance"
              remarkPlugins={[remarkGfm, remarkHtml]}
            >
              {content.replace(/{([^}]+)}/g, (_: any, path: string) =>
                getNestedValue(informationData, path),
              )}
            </Markdown>
            {/* <p>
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
            </p> */}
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
