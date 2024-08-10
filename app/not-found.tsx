import Link from "next/link";
import { Button, Result } from "antd";

export default function NotFound() {
  return (
    <main className="min-h-screen flex justify-center items-center">
      <Result
        extra={
          <Link href="/">
            <Button type="primary">Back Home</Button>
          </Link>
        }
        status="404"
        subTitle="Sorry, the page you visited does not exist."
        title="404"
      />
    </main>
  );
}
