"use server"

export interface WordpressProd {
    id: string;
    type: string;
    userId: string;
    name: string;
    variant: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    expiredAt: Date;
}

export async function getUserProducts(token: string): Promise<WordpressProd[] | null> {
    const res = await fetch(process.env.BASE_API_URL + "/user/products?type=WORDPRESS_HOSTING", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: token,
            "X-Api-Key": process.env.API_KEY!,
        },
    });

    if (res.status === 404) {
        return null;
    }

    if (res.ok) {
        const data = await res.json();

        return data.data as WordpressProd[];
    }

    return null;
}