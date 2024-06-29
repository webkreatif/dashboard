"use client"

import { CircularProgress } from "@nextui-org/progress";

export default function Loading() {
    return (
        <main className="flex justify-center items-center min-h-screen">
            <CircularProgress aria-label="Loading..." />
        </main>
    )
}