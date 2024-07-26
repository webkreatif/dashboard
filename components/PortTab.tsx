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
import { Button } from "@nextui-org/button";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@nextui-org/modal";
import { Card, CardBody } from "@nextui-org/card";
import { Input } from "@nextui-org/input";
import { addPort, removePort } from "@/app/detail/hosting/[id]/actions";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";
import toast from "react-hot-toast";

export default function PortTab({ portainerData, data }: { portainerData: any, data: any }) {
    const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
    const [error, setError] = useState("");
    const user = useContext(FirebaseUserContext);
    const [loading, setLoading] = useState(false);

    function handleSubmit(form: FormData) {
        setError("");
        user?.getIdToken().then(token => {
            addPort(data.id, {
                privatePort: form.get("private") as string,
                publicPort: form.get("public") as string
            }, token).then(res => {
                if (res) {
                    onClose();
                } else {
                    setError("Port tidak bisa digunakan")
                }
            })
        })
    }

    function handleRemovePort(port: string) {
        if (loading) return;
        user?.getIdToken().then(token => {
            setLoading(true)
            removePort(data.id, port, token).then(res => {
                if (res) {
                    setLoading(false)
                    toast.custom(
                        () => (
                            <Card className="border-success border">
                                <CardBody className="font-semibold">✅ Port telah dihapus</CardBody>
                            </Card>
                        ),
                        {
                            position: "bottom-right",
                        },
                    );
                }
            })
        })
    }

    return (
        <>
            <Card>
                <CardBody>
                    <Table>
                        <TableHeader>
                            <TableColumn width={70} key="type">Type</TableColumn>
                            <TableColumn key="private">Port Private</TableColumn>
                            <TableColumn key="public">Port Publik</TableColumn>
                            <TableColumn className="flex justify-end items-center" key="action">Aksi</TableColumn>
                        </TableHeader>
                        <TableBody
                            items={portainerData.ports.filter((p: { iP: string }) => p.iP === "0.0.0.0").map((ip: any) => ({
                                private: ip.privatePort,
                                public: ip.publicPort,
                                type: ip.type
                            }))}
                        >
                            {(row: { private: string, public: string, type: string }) => (
                                <TableRow key={row.public}>
                                    <TableCell>{row.type}</TableCell>
                                    <TableCell>{row.private}</TableCell>
                                    <TableCell>{row.public}</TableCell>
                                    <TableCell className="flex justify-end items-center">
                                        <Button onClick={() => handleRemovePort(row.public.toString())} isDisabled={!data.hosting.ports.includes(row.public.toString())} color="danger" variant="flat">Hapus</Button>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <Button onPress={onOpen} color="primary" variant="flat" className="w-fit ml-auto mt-5 font-semibold">
                        Tambah Port
                    </Button>
                </CardBody>
            </Card>

            <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="blur">
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                <h1>Menambahkan Port Publik</h1>
                            </ModalHeader>
                            <form action={handleSubmit}>
                                <ModalBody>
                                    <p className="text-xs">Port Private yang bisa digunakan adalah antara <span className="text-success">0 - 60000</span></p>
                                    <Input isRequired required max={60000} label="Port Private" placeholder="Port Private" type="number" name="private" />
                                    <p className="text-xs">Port Public yang bisa digunakan adalah antara <span className="text-success">30000 - 60000</span></p>
                                    <Input errorMessage={error} isInvalid={!!error} isRequired required label="Port Publik" placeholder="Port Publik" type="number" name="public" />
                                    <p className="text-xs text-danger">Dengan menambahkan port, <strong>hosting anda akan reboot</strong></p>
                                </ModalBody>
                                <ModalFooter>
                                    <Button color="danger" variant="light" onPress={onClose}>
                                        Tutup
                                    </Button>
                                    <Button type="submit" color="primary">
                                        Tambah
                                    </Button>
                                </ModalFooter>
                            </form>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    )
}