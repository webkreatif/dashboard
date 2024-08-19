"use client";

import { ConfigProvider, theme } from "antd";
import { useEffect, useState } from "react";
import { FloatButton, Alert } from "antd";
import { CustomerServiceFilled, InstagramOutlined, MailOutlined, TikTokOutlined, WhatsAppOutlined, XOutlined, YoutubeOutlined } from "@ant-design/icons";
import { StyleProvider } from "@ant-design/cssinjs";
import FooterComponent from "@/components/footer";

const darkTheme = theme.getDesignToken({
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: "#3A31D8",
    colorTextBase: "#EBE9FC",
  },
});

const lightTheme = theme.getDesignToken({
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: "#4C44F3",
    colorTextBase: "#050316",
  },
});

export default function Theme({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element | null {
  const [websiteTheme, setTheme] = useState<"light" | "dark" | null>();

  useEffect(() => {
    window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? setTheme("dark")
      : setTheme("light");
  }, []);

  if (!websiteTheme) {
    return null;
  }

  return (
    <StyleProvider layer>
      <ConfigProvider
        theme={{
          token: websiteTheme === "dark" ? darkTheme : lightTheme,
        }}
      >
        <Alert
          banner
          closable
          message="Website masih dalam proses pengembangan, perubahan UI atau design mungkin terjadi. - WebKreatif"
          type="info"
        />
        <FloatButton.Group
          icon={<CustomerServiceFilled />}
          shape="square"
          trigger="click"
        >
          <FloatButton
            href="https://wa.me/6285186654526"
            target="_blank"
            icon={<WhatsAppOutlined />}
          />
          <FloatButton
            href="mailto:cs@webkreatif.id"
            target="_blank"
            icon={<MailOutlined />}
          />
        </FloatButton.Group>
        <section className="min-h-screen">
          {children}
        </section>
        <FooterComponent />
      </ConfigProvider>
    </StyleProvider>
  );
}
