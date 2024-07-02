"use server"

import * as Directus from "@webkreatif/directus-manager"

export async function getHostings() {
    const res = await fetch(process.env.BASE_API_URL + "/products/hosting", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!
        }
    })

    const result = await res.json()

    return result.data
}