import type { MetadataRoute } from "next";
import { publicRoutes } from "@/lib/public-routes";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    changeFrequency: "monthly",
    priority: route.path === "/" ? 1 : 0.6,
  }));
}
