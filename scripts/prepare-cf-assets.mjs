import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const staticDir = join(process.cwd(), ".vercel", "output", "static");
mkdirSync(staticDir, { recursive: true });

// Prevent Cloudflare Workers [assets] from uploading server Worker files as public assets
writeFileSync(
  join(staticDir, ".assetsignore"),
  "_worker.js\n_routes.json\n",
  "utf8"
);

console.log("Prepared .vercel/output/static/.assetsignore for Wrangler deploy.");
