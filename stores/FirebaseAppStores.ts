import { createContext } from "react";
import { FirebaseApp } from "firebase/app";

export const FirebaseAppContext = createContext<FirebaseApp | null>(null);
