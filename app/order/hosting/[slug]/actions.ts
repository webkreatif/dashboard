"use server"

export async function getVariantData(slug: string) {
    const res = await fetch(process.env.BASE_API_URL + `/products/hosting/variant/${slug}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!
        }
    })

    const result = await res.json()

    return result
}

export async function getGross(amount: number, duration: number, method: string, token: string) {
    const res = await fetch(process.env.BASE_API_URL + "/checkout/count", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
            "Authorization": token
        },
        body: JSON.stringify({
            method,
            amount: amount * duration
        })
    })

    const result = await res.json()

    return result.data
}

export async function getPaymentMethod(token: string) {
    const res = await fetch(process.env.BASE_API_URL + "/checkout/method", {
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

export async function createOrder(slug: string, captchaToken: string, userToken: string, env: { name: string, value: string }[], method: string, duration: number): Promise<{
    checkoutId: string,
    redirectUrl: string,
    method: string,
} | null> {
    const res = await fetch(process.env.BASE_API_URL + `/checkout/hosting/create/${slug}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
            "Authorization": userToken,
            "X-Captcha-Token": captchaToken,
        },
        body: JSON.stringify({
            data: {
                env
            },
            duration,
            method
        })
    })

    if (res.status === 403) {
        return null
    }

    const result = await res.json()

    return result.data
}