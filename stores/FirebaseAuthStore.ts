import { createContext } from "react";
import { Auth } from "firebase/auth";

export const FirebaseAuthContext = createContext<Auth | null>(null);
