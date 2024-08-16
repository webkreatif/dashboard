"use server";

import { directusBaseUrl } from "@/config/site";
import * as Directus from "@webkreatif/directus-manager";

export async function getHostings() {
  // const config = new Directus.Configuration({
  //   basePath: directusBaseUrl,
  // })

  // const api = new Directus.ItemsHostingApi(config);

  // const result = await api.readItemsHosting();

  const res = await fetch(process.env.BASE_API_URL + "/products/hosting", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": process.env.API_KEY!,
    },
  });

  const result = await res.json();

  return result.data;
}
