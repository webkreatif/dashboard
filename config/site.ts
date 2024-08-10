import "dotenv/config";

const dev = process.env.NODE_ENV !== "production";

export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "WebKreatif - Dashboard",
  description: "Make beautiful websites regardless of your design experience.",
};

export const assetsHost = dev
  ? "https://test-directus.webkreatif.id/assets"
  : "https://directus.webkreatif.id/assets";
