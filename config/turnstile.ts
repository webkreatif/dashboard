import "dotenv/config";

const dev = process.env.NODE_ENV !== "production";

export const turnstileSiteKey = dev
  ? "1x00000000000000000000AA"
  : "0x4AAAAAAAetYGDGomRRkEK0";
