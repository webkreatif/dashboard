"use server";

import * as Directus from "@webkreatif/directus-manager";

export async function getHosting(slug: string) {
  const directus = new Directus.Configuration({
    basePath: process.env.DIRECTUS_URL,
    apiKey: process.env.DIRECTUS_API_KEY
  });

  const api = new Directus.ItemsApi(directus)

  const result = await api.readItemsHosting(
    [
      "id",
      "image",
      "theme_color",
      "title",
      "description",
      "variant",
      "status",
      "tags",
      "slug"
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
  ) as { data: { variant: any[] | string[]; description: string; }[]; };

  return result.data[0];
}
