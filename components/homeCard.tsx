"use effect";
import { Card } from "antd";
import Link from "next/link";

export default function HomeCard({
  title,
  number,
  href,
  loading,
}: {
  title: string;
  number: 0 | string;
  href?: string;
  loading?: boolean;
}) {
  return (
    <Link href={href ?? "#"}>
      <Card
        hoverable
        className="w-full aspect-square relative"
        loading={loading}
      >
        <div className="text-center absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2">
          <p className="text-2xl lg:text-4xl font-semibold">{number}</p>
          <h2 className="mt-3 lg:mt-10 text-base lg:text-xl">{title}</h2>
        </div>
      </Card>
    </Link>
  );
}
