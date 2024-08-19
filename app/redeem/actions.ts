"use server"

export async function getCode(code: string) {
    const res = await fetch(process.env.BASE_API_URL + "/redeem/" + code, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
        },
    });

    const result = await res.json();

    return result.data;
}

export async function redeemCode(code: string, token: string): Promise<boolean> {
    const res = await fetch(process.env.BASE_API_URL + "/redeem/" + code, {
        method: "POST",
        headers: {
            "X-Api-Key": process.env.API_KEY!,
            Authorization: token
        }
    });

    if (!res.ok) {
        return false;
    }

    return true;
}