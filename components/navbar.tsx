"use client"

import { UserDataContext } from "@/stores/UserDataStore"
import Image from "next/image"
import { useContext } from "react"
import { Popover, PopoverTrigger, PopoverContent } from "@nextui-org/popover";
import { popupNavbarLinks } from "@/config/links";
import Link from "next/link";
import UserIcon from "./icons/User";
import { Divider } from "@nextui-org/divider";

export default function Navbar() {
  const [userData, setUserData] = useContext(UserDataContext) as any

  return (
    <nav>
      <div className="mb-10 flex justify-between items-center">
        <Link href={"https://www.webkreatif.id"} className="flex items-center gap-x-2">
          <Image src="/logo-transparent.png" width={200} height={200} alt="Logo" className="w-12" />
          <h1 className=" font-semibold">Web Kreatif</h1>
        </Link>
        <Popover placement="bottom-end">
          <PopoverTrigger>
            <div className="flex items-center gap-x-3 justify-center cursor-pointer">
              <p className="text-sm md:text-xl">{userData ? userData.username : "Akun Saya"}</p>
              <UserIcon className="fill-foreground size-5 mt-1" />
            </div>
          </PopoverTrigger>
          <PopoverContent className="flex flex-col items-start px-5 py-3">
            {userData ? popupNavbarLinks.map((link) => (
              <Link className="my-3 block font-semibold text-sm" key={link.href} href={link.href}>
                {link.title}
              </Link>
            )) : (
              <Link href="/login" className="my-3 block font-semibold text-sm">
                Masuk
              </Link>
            )}
          </PopoverContent>
        </Popover>
      </div>

      <ul className="flex gap-x-5 *:text-lg *:md:text-xl items-center overflow-x-auto font-semibold">
        <li>
          <Link href={"/"}>
            Dashboard
          </Link>
        </li>
        {/* <li>Layanan</li>
        <li>Website</li> */}
        <li>
          <Link href={"/checkouts"}>
            Invoice
          </Link>
        </li>
        <li>
          <Link href={"/hosting"}>
            Hosting
          </Link>
        </li>
      </ul>
    </nav>
  )
}