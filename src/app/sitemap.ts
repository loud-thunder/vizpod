import type { MetadataRoute } from "next";
import { PAGES } from "@/config/pages";
import { SITE_URL } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL.replace(/\/$/, "");

  const toolRoutes: MetadataRoute.Sitemap = PAGES.map((page) => ({
    url: `${baseUrl}/pages/${page.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...toolRoutes,
  ];
}
