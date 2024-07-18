import { Dispatch, SetStateAction, createContext } from "react";

export const UserDataContext = createContext<
  [any | null, Dispatch<SetStateAction<any | null>>]
>([null, () => {}]);
