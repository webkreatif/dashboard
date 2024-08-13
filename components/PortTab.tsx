"use client";

import { useContext, useState } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@nextui-org/table";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@nextui-org/modal";
import { Card, message, Button } from "antd";
import { Input } from "@nextui-org/input";

import Loading from "./loading";

import { addPort, removePort } from "@/app/detail/hosting/[id]/actions";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

export default function PortTab({
  portainerData,
  data,
}: {
  portainerData: any;
  data: any;
}) {
  const [messageApi, contextHolder] = message.useMessage();
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
  const [error, setError] = useState("");
  const user = useContext(FirebaseUserContext);
  const [loading, setLoading] = useState(false);

  function handleSubmit(form: FormData) {
    setError("");
    user?.getIdToken().then((token) => {
      addPort(
        data.id,
        {
          privatePort: form.get("private") as string,
          publicPort: form.get("public") as string,
        },
        token,
      ).then((res) => {
        if (res) {
          onClose();
        } else {
          setError("Port tidak bisa digunakan");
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
        <Table>
          <TableHeader>
            <TableColumn key="type" width={70}>
              Type
            </TableColumn>
            <TableColumn key="private">Port Private</TableColumn>
            <TableColumn key="public">Port Publik</TableColumn>
            <TableColumn key="action" className="flex justify-end items-center">
              Aksi
            </TableColumn>
          </TableHeader>
          <TableBody
            items={portainerData.ports
              .filter((p: { iP: string }) => p.iP === "0.0.0.0")
              .map((ip: any) => ({
                private: ip.privatePort,
                public: ip.publicPort,
                type: ip.type,
              }))}
          >
            {(row: { private: string; public: string; type: string }) => (
              <TableRow key={row.public}>
                <TableCell>{row.type}</TableCell>
                <TableCell>{row.private}</TableCell>
                <TableCell>{row.public}</TableCell>
                <TableCell className="flex justify-end items-center">
                  <Button
                    danger
                    disabled={
                      !data.hosting.ports.includes(row.public.toString())
                    }
                    type="primary"
                    onClick={() => handleRemovePort(row.public.toString())}
                  >
                    Hapus
                  </Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <Button
          className="w-fit ml-auto mt-5 font-semibold"
          type="default"
          onClick={onOpen}
        >
          Tambah Port
        </Button>
      </Card>

      <Modal backdrop="blur" isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <h1>Menambahkan Port Publik</h1>
              </ModalHeader>
              <form action={handleSubmit}>
                <ModalBody>
                  <p className="text-xs">
                    Port Private yang bisa digunakan adalah antara{" "}
                    <span className="text-success">0 - 60000</span>
                  </p>
                  <Input
                    isRequired
                    required
                    label="Port Private"
                    max={60000}
                    name="private"
                    placeholder="Port Private"
                    type="number"
                  />
                  <p className="text-xs">
                    Port Public yang bisa digunakan adalah antara{" "}
                    <span className="text-success">30000 - 60000</span>
                  </p>
                  <Input
                    isRequired
                    required
                    errorMessage={error}
                    isInvalid={!!error}
                    label="Port Publik"
                    name="public"
                    placeholder="Port Publik"
                    type="number"
                  />
                  <p className="text-xs text-danger">
                    Dengan menambahkan port,{" "}
                    <strong>hosting anda akan reboot</strong>
                  </p>
                </ModalBody>
                <ModalFooter>
                  <Button danger type="text" onClick={onClose}>
                    Tutup
                  </Button>
                  <Button htmlType="submit" type="primary">
                    Tambah
                  </Button>
                </ModalFooter>
              </form>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}
