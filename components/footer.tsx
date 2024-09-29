"use client";

import Footer from "rc-footer";
import {
  InstagramOutlined,
  MailOutlined,
  TikTokOutlined,
  WhatsAppOutlined,
  XOutlined,
  YoutubeOutlined,
} from "@ant-design/icons";
import "rc-footer/assets/index.css";
import { useEffect, useState } from "react";

import { getStatus } from "./footerAction";

export default function FooterComponent() {
  const [data, setData] = useState<boolean>();
  const [websiteTheme, setTheme] = useState<"light" | "dark">();

  useEffect(() => {
    window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? setTheme("dark")
      : setTheme("light");
  }, []);

  useEffect(() => {
    getStatus().then((res) => {
      setData(res);
    });
  }, []);

  return (
    <Footer
      bottom={
        <div>
          Copyright © {new Date().getFullYear()} WebKreatif |{" "}
          <span className={`${data ? "text-success" : "text-warning"}`}>
            Status service {data ? "normal" : "partial outage"}
          </span>
        </div>
      }
      className="mt-32 inset-x-0 mx-0 bg-background"
      columns={[
        {
          title: "Kontak Kami",
          items: [
            {
              icon: <WhatsAppOutlined />,
              title: "WhatsApp",
              url: "https://wa.me/6285186654526",
              openExternal: true,
              description: "+62 851-8665-4526",
            },
            {
              icon: <MailOutlined />,
              title: "Email",
              url: "mailto:cs@webkreatif.id",
              openExternal: true,
              description: "cs@webkreatif.id"
            },
          ],
        },
        {
          title: "Sosial Media",
          items: [
            {
              icon: <InstagramOutlined />,
              title: "Instagram",
              url: "https://instagram.com/webkreatif",
              openExternal: true,
              description: "webkreatif",
            },
            {
              icon: <TikTokOutlined />,
              title: "Tiktok",
              url: "https://www.tiktok.com/@webkreatif",
              openExternal: true,
              description: "@webkreatif",
            },
            {
              icon: <YoutubeOutlined />,
              title: "Youtube",
              url: "https://www.youtube.com/@webkreatif",
              openExternal: true,
              description: "@webkreatif",
            },
            {
              icon: <XOutlined />,
              title: "X",
              url: "https://x.com/webkreatifdotid",
              openExternal: true,
              description: "webkreatifdotid",
            },
          ],
        },
        {
          title: "Layanan",
          items: [
            {
              title: "WordPress Hosting",
              url: "/wordpress-hosting",
            },
          ],
        },
        {
          title: "Legal",
          items: [
            {
              title: "Kebijakan Privasi",
              url: "https://www.webkreatif.id/privacy-policy",
            },
            {
              title: "Syarat dan Ketentuan",
              url: "https://www.webkreatif.id/tos",
            },
          ],
        },
      ]}
      theme={websiteTheme}
    />
  );
}
