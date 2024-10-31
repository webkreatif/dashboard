import "@/styles/globals.css";
import { Metadata, Viewport } from "next";
import clsx from "clsx";
import { Rubik } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";

import { Providers } from "./providers";
import Context from "./context";
import Theme from "./theme";

import { siteConfig } from "@/config/site";

const rubik = Rubik({
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: "/favicon.ico",
  },
  keywords: ["webkreatif", "dashboard", "hosting", "nodejs", "python"],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning lang="en">
      <GoogleTagManager gtmId="GTM-K2J8RJ3T" />
      <body
        className={clsx(
          "min-h-screen bg-background font-sans antialiased selection:bg-primary selection:text-foreground light:selection:text-background",
          rubik.className,
        )}
      >
        <Providers themeProps={{ attribute: "class", defaultTheme: "light" }}>
          <Context>
            <Theme>
              <main className="container">{children}</main>
            </Theme>
          </Context>
        </Providers>
      </body>
    </html>
  );
}
