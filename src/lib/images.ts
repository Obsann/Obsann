import type { ImageMetadata } from "astro";

const files = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/images/**/*.{png,jpg,jpeg,webp,avif}",
  { eager: true },
);

const EXTENSIONS = ["png", "jpg", "jpeg", "webp", "avif"];

/**
 * Look up an image by its path under src/assets/images, without extension
 * (for example "projects/rms/cover"). Returns undefined when the file has not
 * been added yet, so callers can render a labeled placeholder instead.
 */
export function findImage(key: string): ImageMetadata | undefined {
  for (const ext of EXTENSIONS) {
    const match = files[`/src/assets/images/${key}.${ext}`];
    if (match) return match.default;
  }
  return undefined;
}

export function imagePathHint(key: string): string {
  return `src/assets/images/${key}.png`;
}
