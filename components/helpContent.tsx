"use client";

import { MailOutlined, WhatsAppOutlined } from "@ant-design/icons";
import Link from "next/link";

export default function HelpContent() {
  return (
    <ul className="font-semibold">
      <li>
        <Link href={"https://wa.me/6285186654526"} target="_blank">
          <WhatsAppOutlined /> WhatsApp
        </Link>
      </li>
      <li>
        <Link href={"mailto:cs@webkreatif.id"} target="_blank">
          <MailOutlined /> Email
        </Link>
      </li>
    </ul>
  );
}
