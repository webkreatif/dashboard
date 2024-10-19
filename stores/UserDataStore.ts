import { Dispatch, SetStateAction, createContext } from "react";

import { TUser } from "@/types";

export const UserDataContext = createContext<
  [TUser | null, Dispatch<SetStateAction<TUser | null>>]
>([null, () => {}]);
