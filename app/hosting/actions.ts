"use client";

import * as Directus from "@webkreatif/directus-manager";

import { directusBaseUrl } from "@/config/site";

export async function getHostings() {
  const directus = new Directus.Configuration({
    basePath: directusBaseUrl,
  });

  const api = new Directus.ItemsApi(directus);

  const result = await api.readItemsHosting(
    [
      "id",
      "image",
      "theme_color",
      "title",
      "status",
      "tags",
      "slug",
      "variant",
    ],
    undefined,
    undefined,
    undefined,
    undefined,
    JSON.stringify({
      status: {
        _in: ["published", "archived"],
      },
    }),
  );

  return result.data as any[];
}
