"use effect"
import { Card, CardBody } from "@nextui-org/card";
import Link from "next/link";

export default function HomeCard({
    title,
    number,
    href
}: {
    title: string,
    number: 0 | string,
    href?: string
}) {
    return (
        <Link href={href ?? "#"}>
            <Card isPressable className="w-full aspect-square">
                <CardBody className="text-center absolute top-1/2 -translate-y-1/2">
                    <p className="text-2xl lg:text-4xl font-semibold">{number}</p>
                    <h2 className="mt-3 lg:mt-10 text-base lg:text-xl">{title}</h2>
                </CardBody>
            </Card>
        </Link>
    )
}