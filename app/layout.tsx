import "@/styles/globals.css";
import { Metadata, Viewport } from "next";
import clsx from "clsx";
import { Rubik } from "next/font/google";
import { Toaster } from "react-hot-toast";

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
      <body
        className={clsx(
          "min-h-screen bg-background font-sans antialiased selection:bg-primary selection:text-foreground light:selection:text-background",
          rubik.className,
        )}
      >
        <Providers themeProps={{ attribute: "class" }}>
          <Theme>
            <Context>
              <main className="container">
                <Toaster />

                {children}
              </main>
            </Context>
          </Theme>
        </Providers>
      </body>
    </html>
  );
}
