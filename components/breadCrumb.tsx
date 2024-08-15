"use client";

import { usePathname } from "next/navigation";
import { Breadcrumbs, BreadcrumbItem } from "@nextui-org/breadcrumbs";
import { Breadcrumb as Bread } from "antd";
import Link from "next/link";

export default function Breadcrumb() {
  const path = usePathname();

  const paths = [];

  for (const item of path.split("/")) {
    if (item === "") continue;
    paths.push({
      title: (
        <Link href={`${path.split(item)[0]}${item}`}>
          {item.split("-").join(" ")}
        </Link>
      ),
    })
  }

  return (
    <Bread
      className="text-lg font-semibold"
      items={[
        {
          title: <Link href="/">Dashboard</Link>,
        },
        ...paths
      ]}
    />
  );
}
