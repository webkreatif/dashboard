"use client";

import { ConfigProvider, Layout, theme } from "antd";
import { useContext, useEffect, useState } from "react";
import { FloatButton } from "antd";
import {
  AlignLeftOutlined,
  CustomerServiceFilled,
  MailOutlined,
  WhatsAppOutlined,
} from "@ant-design/icons";
import { StyleProvider } from "@ant-design/cssinjs";

import FooterComponent from "@/components/footer";
import Sider from "@/components/Sider";
import { UserDataContext } from "@/stores/UserDataStore";
import Navbar from "@/components/navbar";
import Breadcrumb from "@/components/breadCrumb";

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

function Utils() {
  return (
    <>
      {/* <Alert
        banner
        closable
        message="Website masih dalam proses pengembangan, perubahan UI atau design mungkin terjadi. - WebKreatif"
        type="info"
      /> */}
      <FloatButton.Group
        icon={<CustomerServiceFilled />}
        shape="square"
        trigger="click"
      >
        <FloatButton
          href="https://wa.me/6285186654526"
          icon={<WhatsAppOutlined />}
          target="_blank"
        />
        <FloatButton
          href="mailto:cs@webkreatif.id"
          icon={<MailOutlined />}
          target="_blank"
        />
      </FloatButton.Group>
    </>
  );
}

export default function Theme({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element | null {
  const [websiteTheme, setTheme] = useState<"light" | "dark" | null>();
  const [userData] = useContext(UserDataContext);
  const [collapsed, setCollapsed] = useState<boolean>(false);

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
        <Layout hasSider className="bg-background">
          {userData ? (
            <Layout.Sider
              breakpoint="lg"
              className="overflow-auto lg:h-screen lg:fixed lg:top-0 lg:bottom-0 bg-background py-10 lg:py-6 z-10 shadow-xl"
              collapsed={collapsed}
              collapsedWidth="0"
              trigger={null}
              onBreakpoint={(broke) => setCollapsed(broke)}
            >
              <div className="px-6">
                <Sider />
              </div>
            </Layout.Sider>
          ) : null}

          <Layout className={`${userData ? "lg:ml-52" : ""} bg-background`}>
            <Utils />

            {userData ? (
              <Layout.Header className="h-auto bg-background py-10 lg:py-6 px-6 flex items-center justify-between lg:mt-1">
                <AlignLeftOutlined
                  className="lg:hidden text-3xl h-30"
                  onClick={() => setCollapsed(!collapsed)}
                />
                <Breadcrumb className="hidden md:block" />
                <Navbar />
              </Layout.Header>
            ) : null}

            <Layout.Content className="min-h-screen lg:py-6 bg-background">
              {children}
            </Layout.Content>

            <Layout.Footer className="bg-background">
              <FooterComponent />
            </Layout.Footer>
          </Layout>
        </Layout>
      </ConfigProvider>
    </StyleProvider>
  );
}
