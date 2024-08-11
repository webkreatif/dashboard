"use client";

import { useEffect } from "react";
import { Button, Result } from "antd";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    /* eslint-disable no-console */
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-screen flex justify-center items-center">
      <Result
        extra={
          <div className="flex gap-x-3 justify-center">
            <Button type="primary" onClick={reset}>
              Coba Lagi
            </Button>

            <Link href="/">
              <Button>Kembali</Button>
            </Link>
          </div>
        }
        status="500"
        subTitle="Terjadi kesalahan saat memuat halaman"
        title="500"
      />
    </main>
  );
}
