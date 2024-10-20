"use server";

export interface WordpressDetail {
  id: string;
  type: string;
  userId: string;
  name: string;
  variant: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  expiredAt: Date;
  wordpressHosting: WordpressHosting;
}

export interface WordpressHosting {
  id: string;
  productId: string;
  username: string;
  password: string;
  domain: string;
  createdAt: Date;
  updatedAt: Date;
}

export async function getDetail({
  id,
  token,
}: {
  id: string;
  token: string;
}): Promise<WordpressDetail> {
  const res = await fetch(
    process.env.BASE_API_URL + "/detail/wordpress-hosting/" + id,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
        Authorization: token,
      },
    },
  );

  if (!res.ok) {
    throw new Error("Failed to fetch data");
  }

  const result = await res.json();

  return result.data;
}

export interface WordpressGuide {
  data: Datum[];
}

export interface Datum {
  id: number;
  date_created: Date;
  date_updated: null;
  name: string;
  url: string;
}

export async function getGuides(): Promise<WordpressGuide> {
  const res = await fetch(process.env.BASE_API_URL + "/guide/wordpress", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": process.env.API_KEY!,
    },
  });

  const result = await res.json();

  return result;
}

export async function getLoginPanelUrl({
  id,
  token,
}: {
  id: string;
  token: string;
}): Promise<string> {
  const res = await fetch(
    process.env.BASE_API_URL + "/detail/wordpress-hosting/" + id + "/panel",
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
        Authorization: token,
      },
    },
  );

  if (!res.ok) {
    throw new Error("Failed to fetch data");
  }

  const result = await res.json();

  return result.data;
}
