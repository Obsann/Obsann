import type { APIRoute } from "astro";
import { projects } from "../data/projects";
import { url } from "../lib/url";

export const GET: APIRoute = ({ site }) => {
  const paths = ["/", ...projects.map((p) => `/work/${p.slug}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${new URL(url(p), site).href}</loc></url>`).join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
};
