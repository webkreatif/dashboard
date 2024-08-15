"use client";

import { LoadingOutlined } from "@ant-design/icons";
import { Spin } from "antd";

export default function Loading({ fullScreen = true }) {
  return (
    <main
      className={`flex justify-center items-center ${fullScreen ? "min-h-screen" : "py-10"}`}
    >
      <Spin indicator={<LoadingOutlined spin style={{ fontSize: 48 }} />} />
    </main>
  );
}
