import type { MetadataRoute } from "next";
import { absoluteUrl, PUBLIC_SEARCH_ROUTES } from "@/lib/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  /* The day the site was built, so a deploy with changes tells search engines so. */
  const lastModified = new Date();

  return PUBLIC_SEARCH_ROUTES.filter((route) => route.inSitemap !== false).map(
    (route) => ({
      url: absoluteUrl(route.path),
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    }),
  );
}
