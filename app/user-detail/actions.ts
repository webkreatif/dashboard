"use server";

export async function updateAccount(
    {
        username,
        fullName,
        phoneNumber,
        address,
        city,
        state,
        zip,
        country,
    }: {
        username: string;
        fullName: string;
        phoneNumber: string;
        address: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    },
    token: string,
): Promise<boolean> {
    const res = await fetch(process.env.BASE_API_URL + "/user/update", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Api-Key": process.env.API_KEY!,
            "Authorization": token,
        },
        body: JSON.stringify({
            username,
            full_name: fullName,
            phone_number: phoneNumber,
            street: address,
            city,
            state,
            zip,
            country,
        }),
    });

    return res.ok;
}
