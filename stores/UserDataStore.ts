import { TUser } from "@/types";
import { Dispatch, SetStateAction, createContext } from "react";

export const UserDataContext = createContext<
  [TUser | null, Dispatch<SetStateAction<TUser | null>>]
>([null, () => { }]);
