import type { MetadataRoute } from "next";
import { SOLUTION_PAGES } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/features",
    "/solutions",
    "/pricing",
    "/about-us",
    "/gallery",
    "/blog",
    "/contact",
    "/request-demo",
    "/privacy-policy",
    "/terms-of-use",
    "/events",
    "/login",
    "/register",
  ];

  const solutionRoutes = Object.keys(SOLUTION_PAGES).map(
    (slug) => `/solutions/${slug}`
  );

  return [...staticRoutes, ...solutionRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
