import type { MetadataRoute } from "next";
import { pages } from "./destinations";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "postcards",
    ...pages
      .filter((p) => !["admin", "read", "fan-passport"].includes(p.slug))
      .map((p) => p.slug),
  ].map((slug) => ({ url: "https://dearcristiano.com/" + slug }));
}
