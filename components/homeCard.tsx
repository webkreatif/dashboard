"use effect"
import { Card, CardBody } from "@nextui-org/card";

export default function HomeCard({
    title,
    number
}: {
    title: string,
    number: 0 | string
}) {
    return (
        <Card isPressable className="w-full aspect-square">
            <CardBody className="text-center absolute top-1/2 -translate-y-1/2">
                <p className="text-2xl lg:text-4xl font-semibold">{number}</p>
                <h2 className="mt-3 lg:mt-10 text-base lg:text-xl">{title}</h2>
            </CardBody>
        </Card>
    )
}