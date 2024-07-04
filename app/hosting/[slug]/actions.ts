"use server"

export async function getHosting(slug: string) {
    const res = await fetch(process.env.BASE_API_URL + "/products/hosting/" + slug, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!
        }
    })

    const result = await res.json()

    return result
}