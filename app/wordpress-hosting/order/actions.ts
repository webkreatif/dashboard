"use server"

export async function getWordPressProduct() {
    const res = await fetch(
        process.env.BASE_API_URL + `/products/wordpress-hosting`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "X-Api-Key": process.env.API_KEY!,
            },
        },
    );

    const result = await res.json();

    return result.data;
}

export async function getGross(
    amount: number,
    duration: number,
    method: string,
) {
    const res = await fetch(process.env.BASE_API_URL + "/checkout/count", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
        },
        body: JSON.stringify({
            method,
            amount: amount * duration,
        }),
    });

    const result = await res.json();

    return result.data;
}

export async function checkDomainAvailable(domain: string): Promise<boolean> {
    const res = await fetch("https://test-wp.webkreatif.id")

    return res.status === 525;
}