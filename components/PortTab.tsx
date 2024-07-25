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
import { addPort } from "@/app/detail/hosting/[id]/actions";
import { FirebaseUserContext } from "@/stores/FirebaseUserStore";

export default function PortTab({ portainerData, data }: { portainerData: any, data: any }) {
    const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
    const [error, setError] = useState("");
    const user = useContext(FirebaseUserContext);

    function handleSubmit(form: FormData) {
        setError("");
        user?.getIdToken().then(token => {
            addPort(data.id, form.get("public") as string, token).then(res => {
                if (res) {
                    console.log("Port available")
                    onClose();
                } else {
                    console.log("Port not available")
                    setError("Port tidak bisa digunakan")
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
                                        <Button isDisabled={data.hosting.ports.some((port: string) => port !== row.public.toString())} color="danger" variant="flat">Hapus</Button>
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
                                <p className="text-xs">Port yang bisa digunakan adalah antara <span className="text-success">30000 - 60000</span></p>
                            </ModalHeader>
                            <form action={handleSubmit}>
                                <ModalBody>
                                    <Input isRequired required label="Port Private" placeholder="Port Private" type="number" name="private" />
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