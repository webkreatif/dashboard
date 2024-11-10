"use server";

import { Pack } from "@/types";

export async function getWordPressProduct(): Promise<Pack[]> {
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
  try {
    const res = await fetch(`https://${domain}`);

    return res.status === 204;
  } catch (error) {
    return false;
  }
}

export async function checkUser({
  username,
  token,
}: {
  username: string;
  token: string;
}) {
  const res = await fetch(
    process.env.BASE_API_URL + "/checkout/wordpress-hosting/check-user",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
        Authorization: token,
      },
      body: JSON.stringify({
        username,
      }),
    },
  );

  const result = await res.json();

  return result.data.available;
}

export async function createCheckout(
  token: string,
  data: {
    method: string;
    duration: number;
    data: {
      username: string;
      password: string;
      domain: string;
    };
  },
  id: string,
): Promise<{
  checkoutId: string;
  token: string;
  redirectUrl: string;
}> {
  const res = await fetch(
    process.env.BASE_API_URL + "/checkout/wordpress-hosting/create/" + id,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
        Authorization: token,
      },
      body: JSON.stringify(data),
    },
  );

  const result = await res.json();

  return result.data;
}

export async function createWordPressTrial(
  token: string,
  data: {
    username: string;
    password: string;
    domain: string;
  },
): Promise<boolean> {
  const res = await fetch(
    process.env.BASE_API_URL + "/checkout/trial/wordpress-hosting",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
        Authorization: token,
      },
      body: JSON.stringify({
        data,
      }),
    },
  );

  return res.ok;
}
