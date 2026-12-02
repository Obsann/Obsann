const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Prefix an internal path with the site base (the site is served from /Obsann/). */
export function url(path = "/"): string {
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${base}${clean}`;
}
