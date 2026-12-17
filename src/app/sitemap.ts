import type { MetadataRoute } from "next";
import { publicRoutes } from "@/lib/public-routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((route) => ({
    url: `https://fusionlets.example${route.path}`,
    changeFrequency: "monthly",
    priority: route.path === "/" ? 1 : 0.6,
  }));
}
