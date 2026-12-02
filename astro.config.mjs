import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://obsann.github.io",
  base: "/Obsann",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
});
