"use server"

export interface ProductDetail {
    id: number;
    date_updated: Date;
    name: string;
    feature: string[];
    price: number;
    plan_name: string;
}


export async function getProductDetail(variant: string, type: string): Promise<ProductDetail> {
    const res = await fetch(
        process.env.BASE_API_URL + `/products/get/${variant}?type=${type}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "X-Api-Key": process.env.API_KEY!,
            },
        },
    );

    const result = await res.json();

    return result.data[0];
}

export async function renew(
    id: string,
    method: string,
    duration: number,
    token: string,
) {
    const res = await fetch(process.env.BASE_API_URL + "/renew/" + id, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
            Authorization: token,
        },
        body: JSON.stringify({
            method: method.toLowerCase(),
            duration,
        }),
    });

    if (res.status === 403) {
        return null;
    }

    const result = await res.json();

    return result.data;
}