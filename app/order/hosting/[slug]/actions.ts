"use server";

import { Method } from "@/types";

export async function getVariantData(slug: string) {
  const res = await fetch(
    process.env.BASE_API_URL + `/products/hosting/variant/${slug}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
      },
    },
  );

  const result = await res.json();

  return result;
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

export async function getPaymentMethod(token: string): Promise<Method[]> {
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
  success: boolean;
  checkoutId: string;
  redirectUrl: string;
  method: string;
  message?: string;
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
    return {
      success: false,
      checkoutId: "",
      redirectUrl: "",
      method: "",
      message: "Captcha tidak valid",
    };
  }

  const result = await res.json();

  if (!res.ok) {
    return {
      success: false,
      checkoutId: "",
      redirectUrl: "",
      method: "",
      message: result.error,
    };
  }

  return {
    success: true,
    checkoutId: result.checkoutId,
    redirectUrl: result.redirectUrl,
    method: result.method,
  };
}
