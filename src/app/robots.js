import { APP_CONFIG } from "@/constants/appConfig";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/"],
    },
    sitemap: `${APP_CONFIG.url}/sitemap.xml`,
  };
}
