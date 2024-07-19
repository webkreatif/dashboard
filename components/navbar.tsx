"use client";

import Image from "next/image";
import { useContext } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@nextui-org/popover";
import Link from "next/link";

import UserIcon from "./icons/User";

import { popupNavbarLinks } from "@/config/links";
import { UserDataContext } from "@/stores/UserDataStore";
import { truncateString } from "@/lib/truncateString";

export default function Navbar() {
  const [userData] = useContext(UserDataContext) as any;

  return (
    <nav>
      <div className="mb-10 flex justify-between items-center">
        <Link
          className="flex items-center gap-x-2"
          href={"https://www.webkreatif.id"}
        >
          <Image
            alt="Logo"
            className="w-12"
            height={200}
            src="/logo-transparent.png"
            width={200}
          />
          <h1 className=" font-semibold">Web Kreatif</h1>
        </Link>
        <Popover placement="bottom-end">
          <PopoverTrigger>
            <div className="flex items-center gap-x-3 justify-center cursor-pointer">
              <p className="text-sm md:text-xl truncate ...">
                {userData ? truncateString(userData.username, 10) : "Akun Saya"}
              </p>
              <UserIcon className="fill-foreground size-5 mt-1" />
            </div>
          </PopoverTrigger>
          <PopoverContent className="flex flex-col items-start px-5 py-3">
            {userData ? (
              popupNavbarLinks.map((link) => (
                <Link
                  key={link.href}
                  className="my-3 block font-semibold text-sm"
                  href={link.href}
                >
                  {link.title}
                </Link>
              ))
            ) : (
              <Link className="my-3 block font-semibold text-sm" href="/login">
                Masuk
              </Link>
            )}
          </PopoverContent>
        </Popover>
      </div>

      <ul className="flex gap-x-5 *:text-lg *:md:text-xl items-center overflow-x-auto font-semibold">
        <li>
          <Link href={"/"}>Dashboard</Link>
        </li>
        {/* <li>Layanan</li>
        <li>Website</li> */}
        <li>
          <Link href={"/checkouts"}>Invoice</Link>
        </li>
        <li>
          <Link href={"/hosting"}>Hosting</Link>
        </li>
      </ul>
    </nav>
  );
}
