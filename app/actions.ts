"use server"

export async function fetchUserData(token: string) {
    const res = await fetch(process.env.BASE_API_URL + "/user/info", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": token
        }
    })

    if (res.ok) {
        const data = await res.json()
        return data.data
    }
}