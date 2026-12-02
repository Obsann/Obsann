// Renders the favicon PNGs and the Open Graph share image into public/.
// Run with: node scripts/generate-icons.mjs
import sharp from "sharp";
import { readFile } from "node:fs/promises";

const favicon = await readFile(new URL("../public/favicon.svg", import.meta.url));
await sharp(favicon, { density: 600 }).resize(32, 32).png().toFile("public/favicon-32.png");
await sharp(favicon, { density: 600 }).resize(180, 180).png().toFile("public/apple-touch-icon.png");

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0d0e10"/>
  <rect x="80" y="80" width="56" height="3" fill="#e5a23a"/>
  <text x="80" y="300" font-family="Georgia, 'Times New Roman', serif" font-size="104" fill="#eceae4">Obsan Habtamu</text>
  <text x="80" y="370" font-family="Consolas, 'Courier New', monospace" font-size="30" fill="#e5a23a">Backend-Focused Software Engineer</text>
  <text x="80" y="520" font-family="'Segoe UI', Arial, sans-serif" font-size="28" fill="#a5a39c">AI-powered products · enterprise systems · modern web applications</text>
  <rect x="0" y="626" width="1200" height="4" fill="#24262b"/>
</svg>`;
await sharp(Buffer.from(og)).png().toFile("public/og.png");

console.log("Wrote public/favicon-32.png, public/apple-touch-icon.png, public/og.png");
