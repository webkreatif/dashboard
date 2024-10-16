"use server";

export async function fetchUserData(token: string) {
  const res = await fetch(process.env.BASE_API_URL + "/user/info", {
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

    return data.data;
  }
}

export async function getUserProducts(token: string) {
  const res = await fetch(process.env.BASE_API_URL + "/user/products", {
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

    return data.data;
  }
}

export interface TTicket {
  data: Datum[];
  open: number;
}

export interface Datum {
  id: string;
  owner_contactid: string;
  owner_email: string;
  owner_name: string;
  departmentid: string;
  status: string;
  tags: any[];
  code: string;
  channel_type: string;
  date_created: Date;
  date_changed: Date;
  date_resolved: Date;
  last_activity: Date;
  last_activity_public: Date;
  public_access_urlcode: string;
  subject: string;
  custom_fields: any[];
}


export async function getTickets(token: string): Promise<TTicket> {
  const res = await fetch(process.env.BASE_API_URL + "/user/tickets", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
      "X-Api-Key": process.env.API_KEY!,
    },
  });

  const data = await res.json();

  return data;
}
