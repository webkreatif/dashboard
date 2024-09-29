"use client";

import { useContext } from "react";
import Link from "next/link";
import { UserOutlined } from "@ant-design/icons";
import { Button, Dropdown, MenuProps } from "antd";

import { popupNavbarLinks } from "@/config/links";
import { UserDataContext } from "@/stores/UserDataStore";
import { truncateString } from "@/lib/truncateString";

export default function Navbar() {
  const [userData] = useContext(UserDataContext) as any;

  return (
    <nav>
      <div className="flex justify-end items-center">
        <Dropdown
          menu={{
            items: userData
              ? (popupNavbarLinks.map((link) => ({
                  label: (
                    <Link
                      key={link.href}
                      className="my-3 block font-semibold text-sm"
                      href={link.href}
                    >
                      {link.title}
                    </Link>
                  ),
                })) as MenuProps["items"])
              : ([
                  {
                    label: (
                      <Link
                        className="my-3 block font-semibold text-sm"
                        href={"/login"}
                      >
                        Masuk
                      </Link>
                    ),
                  },
                ] as MenuProps["items"]),
          }}
          placement="bottomRight"
          trigger={["click"]}
        >
          <Button type="text">
            <div className="flex items-center gap-x-3 justify-center cursor-pointer">
              <p className="text-sm md:text-xl truncate ...">
                {userData ? truncateString(userData.username, 10) : "Akun Saya"}
              </p>
              <UserOutlined className="text-xl mt-1" />
            </div>
          </Button>
        </Dropdown>
      </div>
    </nav>
  );
}
