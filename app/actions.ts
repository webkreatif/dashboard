"use server"

export async function fetchUserData(token: string) {
    const res = await fetch(process.env.BASE_API_URL + "/user/info", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": token,
            "X-Api-Key": process.env.API_KEY!
        }
    })

    if (res.status === 404) {
        return null
    }

    if (res.ok) {
        const data = await res.json()
        return data.data
    }
}