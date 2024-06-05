import { Analytics } from "firebase/analytics";
import { createContext } from "react";

export const FirebaseAnalyticsContext = createContext<Analytics | null>(null);
