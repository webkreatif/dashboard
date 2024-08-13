"use client";

import * as Directus from "@webkreatif/directus-manager";

import { directusBaseUrl } from "@/config/site";

export async function getHosting(slug: string) {
  const directus = new Directus.Configuration({
    basePath: directusBaseUrl,
  });

  const api = new Directus.ItemsApi(directus);

  const result = (await api.readItemsHosting(
    [
      "id",
      "image",
      "theme_color",
      "title",
      "description",
      "variant",
      "status",
      "tags",
      "slug",
    ],
    undefined,
    undefined,
    undefined,
    undefined,
    JSON.stringify({
      slug: {
        _eq: slug,
      },
    }),
  )) as { data: { variant: any[] | string[]; description: string }[] };

  if (result.data[0].variant.length > 0) {
    const variants = await api.readItemsHostingVariant(
      ["price_per_day", "slug", "title", "cpu", "ram", "storage", "status"],
      undefined,
      undefined,
      undefined,
      undefined,
      JSON.stringify({
        id: {
          _in: result.data[0].variant,
        },
        status: {
          _in: ["published", "archived"],
        },
      }),
    );

    result.data[0].variant = variants.data!;
  }

  return result.data[0];
}
