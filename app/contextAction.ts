"use server"

export async function getApiAvailable() {
    let available = true

    try {
        const req = await fetch(process.env.BASE_API_URL as string)

        if (!req.ok) {
            available = false
        }
    } catch (error) {
        available = false
    }

    return available
}