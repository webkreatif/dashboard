import "dotenv/config";

const dev = process.env.NODE_ENV !== "production";

export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "WebKreatif - Dashboard",
  description:
    "Hosting Nodejs, Hosting Python, Hosting Murah Indonesia, Hosting mulai dari seribu rupiah",
};

export const assetsHost = dev
  ? "https://directus.webkreatif.id/assets"
  : "https://directus.webkreatif.id/assets";

export const directusBaseUrl = dev
  ? "https://directus.webkreatif.id"
  : "https://directus.webkreatif.id";
