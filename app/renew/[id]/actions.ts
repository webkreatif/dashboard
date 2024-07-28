"use server"

export async function getDetail(id: string, token: string) {
    const res = await fetch(process.env.BASE_API_URL + "/detail/" + id, {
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

export async function renew(
    id: string,
    method: string,
    duration: number,
    captchaToken: string,
    token: string
) {
    const res = await fetch(process.env.BASE_API_URL + "/renew/" + id, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
            Authorization: token,
            "x-captcha-token": captchaToken
        },
        body: JSON.stringify({
            method: method.toLowerCase(),
            duration
        })
    });

    if (res.status === 403) {
        return null;
    }

    const result = await res.json();

    return result.data;
}
