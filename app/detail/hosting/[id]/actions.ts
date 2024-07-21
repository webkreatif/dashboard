"use server"

export async function getHostingDetail(id: string) {
    const res = await fetch(process.env.BASE_API_URL + "/detail/hosting/" + id, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
        },
    });

    const result = await res.json();

    return result;
}