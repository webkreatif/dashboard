"use client";

import { useEffect, useState } from "react";

export default function Theme({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element | null {
  const [theme, setTheme] = useState<"light" | "dark" | null>();

  useEffect(() => {
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
      ? setTheme("dark")
      : setTheme("light");
  }, []);

  if (!theme) {
    return null;
  }

  return <div>{children}</div>;
}
