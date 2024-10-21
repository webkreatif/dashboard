"use client";

import { ConfigProvider, Layout, theme } from "antd";
import { useContext, useState } from "react";
import { AlignLeftOutlined } from "@ant-design/icons";
import { StyleProvider } from "@ant-design/cssinjs";
import Script from "next/script";

import FooterComponent from "@/components/footer";
import Sider from "@/components/Sider";
import { UserDataContext } from "@/stores/UserDataStore";
import Navbar from "@/components/navbar";
import Breadcrumb from "@/components/breadCrumb";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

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
  const [userData] = useContext(UserDataContext);
  const user = useContext(FirebaseUserContext);
  const [collapsed, setCollapsed] = useState<boolean>(false);

  // useEffect(() => {
  //   window.matchMedia &&
  //     window.matchMedia("(prefers-color-scheme: dark)").matches
  //     ? setTheme("dark")
  //     : setTheme("light");
  // }, []);

  // if (!websiteTheme) {
  //   return null;
  // }

  return (
    <StyleProvider layer>
      <ConfigProvider
        theme={{
          token: lightTheme,
        }}
      >
        <Layout hasSider className="bg-background">
          {userData && (
            <Layout.Sider
              breakpoint="lg"
              className="overflow-auto lg:h-screen lg:fixed lg:top-0 lg:bottom-0 bg-background py-10 lg:py-6 z-10 shadow-md"
              collapsed={collapsed}
              collapsedWidth="0"
              trigger={null}
              onBreakpoint={(broke) => setCollapsed(broke)}
            >
              <div className="px-6">
                <Sider />
              </div>
            </Layout.Sider>
          )}

          <Layout className={`${userData ? "lg:ml-52" : ""} bg-background`}>
            {userData && (
              <Layout.Header className="h-auto bg-background py-10 lg:py-6 px-6 flex items-center justify-between lg:mt-1">
                <AlignLeftOutlined
                  className="lg:hidden text-3xl h-30"
                  onClick={() => setCollapsed(!collapsed)}
                />
                <Breadcrumb className="hidden md:block" />
                <Navbar />
              </Layout.Header>
            )}

            <Layout.Content className="min-h-screen lg:py-6 bg-background">
              {children}

              {userData && (
                <Script
                  dangerouslySetInnerHTML={{
                    __html: `(function(d, src, c) { var t=d.scripts[d.scripts.length - 1],s=d.createElement('script');s.id='la_x2s6df8d';s.defer=true;s.src=src;s.onload=s.onreadystatechange=function(){var rs=this.readyState;if(rs&&(rs!='complete')&&(rs!='loaded')){return;}c(this);};t.parentElement.insertBefore(s,t.nextSibling);})(document,
                  'https://support.webkreatif.id/scripts/track.js',
                  function(e){ 
                    LiveAgent.clearAllUserDetails();
                    LiveAgent.setUserDetails('${user?.email}', '${userData.fullName}');
                    LiveAgent.createButton('90t7x4sj', e);
                  });
                  `,
                  }}
                  id="liveagent"
                  type="text/javascript"
                />
              )}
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
