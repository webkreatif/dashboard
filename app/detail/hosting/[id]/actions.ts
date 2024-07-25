"use server"

export async function getHostingDetail(id: string, token: string) {
    const res = await fetch(process.env.BASE_API_URL + "/detail/hosting/" + id, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
            Authorization: token
        },
    });

    const result = await res.json();

    return result;
}

export async function getContainerStats(id: string, containerId: string, token: string) {
    const res = await fetch(process.env.BASE_API_URL + "/detail/hosting/stats/" + id + "/" + containerId, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
            Authorization: token
        },
    });

    const result = await res.json();

    return result.data;
}

export async function addPort(id: string, port: string, token: string) {
    const res = await fetch(process.env.BASE_API_URL + `/detail/hosting/${id}/addport`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
            Authorization: token
        },
        body: JSON.stringify({
            port
        })
    });

    const result = await res.json();

    return result.data;
}
