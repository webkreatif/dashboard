"use client";

import { useContext, useState } from "react";
import { Card, message, Button, Modal, Input, Form, TableProps, Table } from "antd";
import Loading from "./loading";

import { addPort, removePort } from "@/app/detail/hosting/[id]/actions";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

interface DataType {
  type: string;
  private: string;
  public: string;
}

export default function PortTab({
  portainerData,
  data,
}: {
  portainerData: any;
  data: any;
}) {
  const [messageApi, contextHolder] = message.useMessage();
  const [open, setOpen] = useState(false);
  const user = useContext(FirebaseUserContext);
  const [loading, setLoading] = useState(false);

  const columns: TableProps<DataType>["columns"] = [
    {
      title: "Tipe",
      dataIndex: "type",
      key: "type",
    },
    {
      title: "Port Private",
      dataIndex: "private",
      key: "private",
    },
    {
      title: "Port Publik",
      dataIndex: "public",
      key: "public",
    },
    {
      title: "Aksi",
      dataIndex: "action",
      key: "action",
    },
  ];

  const tableData: DataType[] = portainerData.ports
    .filter((p: { iP: string }) => p.iP === "0.0.0.0")
    .map((ip: any) => ({
      private: ip.privatePort,
      public: ip.publicPort,
      type: ip.type,
    })).map((row: {
      private: string;
      public: string;
    }) => ({
      ...row,
      action: (
        <Button
          danger
          disabled={!data.hosting.ports.includes(row.public.toString())}
          type="primary"
          onClick={() => handleRemovePort(row.public.toString())}
        >
          Hapus
        </Button>
      ),
    }));

  function handleSubmit(form: FormData) {
    const values = form as unknown as {
      private: string;
      public: string;
    };

    user?.getIdToken().then((token) => {
      addPort(
        data.id,
        {
          privatePort: values.private,
          publicPort: values.public,
        },
        token,
      ).then((res) => {
        if (res) {
          messageApi.success("Port telah ditambahkan");
          setOpen(false);
        } else {
          messageApi.error("Gagal menambahkan port");
        }
      });
    });
  }

  function handleRemovePort(port: string) {
    if (loading) return;
    user?.getIdToken().then((token) => {
      setLoading(true);
      removePort(data.id, port, token).then((res) => {
        if (res) {
          setLoading(false);
          messageApi.success("Port telah dihapus");
        }
      });
    });
  }

  if (!portainerData) {
    return <Loading fullScreen={false} />;
  }

  return (
    <>
      {contextHolder}

      <Card>
        <Table
          columns={columns}
          dataSource={tableData}
        />

        <Button
          className="w-fit ml-auto mt-5 font-semibold"
          type="default"
          onClick={() => setOpen(true)}
        >
          Tambah Port
        </Button>
      </Card>

      <Modal
        title="Menambahkan Port Publik"
        centered
        open={open}
        footer={null}
        onCancel={() => setOpen(false)}
      >
        <Form onFinish={handleSubmit}>
          <p className="text-xs">
            Port Private yang bisa digunakan adalah antara{" "}
            <span className="text-success">0 - 60000</span>
          </p>
          <Form.Item name={"private"}>
            <Input
              max={60000}
              placeholder="Port Private"
              type="number"
            />
          </Form.Item>

          <p className="text-xs">
            Port Public yang bisa digunakan adalah antara{" "}
            <span className="text-success">30000 - 60000</span>
          </p>
          <Form.Item name="public">
            <Input
              placeholder="Port Publik"
              type="number"
            />
          </Form.Item>

          <div className="flex gap-x-3 justify-end mt-5">
            <Button danger type="text" onClick={() => setOpen(false)}>
              Tutup
            </Button>
            <Button htmlType="submit" type="primary">
              Tambah
            </Button>
          </div>
        </Form>

        <p className="text-xs text-danger">
          Dengan menambahkan port,{" "}
          <strong>hosting anda akan reboot</strong>
        </p>
      </Modal>
    </>
  );
}
