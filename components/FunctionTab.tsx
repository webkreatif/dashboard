"use client";
;
import { Divider } from "@nextui-org/divider";
import { Card, CardBody } from "@nextui-org/card";

export default function InformationTab({ data }: { data: any }) {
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