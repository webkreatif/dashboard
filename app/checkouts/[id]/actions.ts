"use server"

export async function getCheckout(id: string, token: string) {
    const res = await fetch(process.env.BASE_API_URL + "/checkout/" + id, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
            "Authorization": token
        }
    })

    const result = await res.json()

    return result.data
}