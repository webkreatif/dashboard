"use client";

import { usePathname } from "next/navigation";
import { Breadcrumbs, BreadcrumbItem } from "@nextui-org/breadcrumbs";

export default function Breadcrumb() {
  const path = usePathname();

  return (
    <Breadcrumbs size="lg">
      <BreadcrumbItem href="/">Dashboard</BreadcrumbItem>

      {path.split("/").map((item, index) => {
        if (item === "") return null;

        return (
          <BreadcrumbItem
            key={index}
            className="capitalize"
            href={`${path.split(item)[0]}${item}`}
          >
            {item.split("-").join(" ")}
          </BreadcrumbItem>
        );
      })}
    </Breadcrumbs>
  );
}
