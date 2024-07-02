"use client"

import { CircularProgress } from "@nextui-org/progress";

export default function Loading({ fullScreen = true }) {
    return (
        <main className={`flex justify-center items-center ${fullScreen ? "min-h-screen" : "py-10"}`}>
            <CircularProgress aria-label="Loading..." />
        </main>
    )
}