"use client";

import { MailOutlined, WhatsAppOutlined } from "@ant-design/icons";
import Link from "next/link";

export default function HelpContent() {
    return (
        <ul className="font-semibold">
            <li>
                <Link target="_blank" href={"https://wa.me/6285186654526"}>
                    <WhatsAppOutlined /> WhatsApp
                </Link>
            </li>
            <li>
                <Link target="_blank" href={"mailto:cs@webkreatif.id"}>
                    <MailOutlined /> Email
                </Link>
            </li>
        </ul>
    )
}