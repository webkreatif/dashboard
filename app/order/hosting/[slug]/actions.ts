"use server";

import * as Directus from "@webkreatif/directus-manager";

export async function getVariantData(slug: string) {
  const directus = new Directus.Configuration({
    basePath: process.env.DIRECTUS_URL,
    apiKey: process.env.DIRECTUS_API_KEY
  });

  const api = new Directus.ItemsApi(directus)

  const result = await api.readItemsHostingVariant(
    [
      "price_per_day",
      "slug",
      "title",
      "cpu",
      "ram",
      "storage",
      "env",
      "status"
    ],
    undefined,
    undefined,
    undefined,
    undefined,
    JSON.stringify({
      slug: {
        _eq: slug
      }
    })
  );

  return result.data![0]
}

export async function getGross(
  amount: number,
  duration: number,
  method: string,
  token: string,
) {
  const res = await fetch(process.env.BASE_API_URL + "/checkout/count", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": process.env.API_KEY!,
      Authorization: token,
    },
    body: JSON.stringify({
      method,
      amount: amount * duration,
    }),
  });

  const result = await res.json();

  return result.data;
}

export async function getPaymentMethod(token: string) {
  const res = await fetch(process.env.BASE_API_URL + "/checkout/method", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": process.env.API_KEY!,
      Authorization: token,
    },
  });

  const result = await res.json();

  return result.data;
}

export async function createOrder(data: {
  slug: string;
  captchaToken: string;
  userToken: string;
  env: { name: string; value: string }[];
  method: string;
  duration: number;
}): Promise<{
  checkoutId: string;
  redirectUrl: string;
  method: string;
} | null> {
  const res = await fetch(
    process.env.BASE_API_URL + `/checkout/hosting/create/${data.slug}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
        Authorization: data.userToken,
        "X-Captcha-Token": data.captchaToken,
      },
      body: JSON.stringify({
        data: {
          env: data.env,
        },
        duration: data.duration,
        method: data.method.toLowerCase(),
      }),
    },
  );

  if (res.status === 403) {
    return null;
  }

  const result = await res.json();

  return result.data;
}
