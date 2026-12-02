import { readFile } from "node:fs/promises";

const worker = "ethna-geo-gateway";
const entry = "geo-worker.mjs";
const modules = {
  "application/javascript+module": [
    entry,
    "ipns-route.mjs",
    "homepage/theme.mjs",
    "homepage/home.mjs",
    "homepage/error-page.mjs",
    "homepage/seo.mjs",
  ],
  "text/plain": [
    "homepage/home.css",
    "homepage/home.js",
    "homepage/brand/logo.svg",
  ],
  "application/octet-stream": [
    "homepage/bricolage.woff2",
    "homepage/brand/favicon.png",
    "homepage/brand/favicon.ico",
    "homepage/brand/apple-touch-icon.png",
    "homepage/brand/social.png",
  ],
};

const upload = new FormData();
upload.set("metadata", new Blob([JSON.stringify({ main_module: entry })], {
  type: "application/json",
}));
for (const [type, paths] of Object.entries(modules)) {
  for (const path of paths) {
    const bytes = await readFile(new URL(`../${path}`, import.meta.url));
    upload.set(path, new Blob([bytes], { type }), path);
  }
}

if (process.argv.includes("--dry-run")) {
  for (const [path, part] of upload) {
    console.log(`${path} ${part.type} ${part.size} bytes`);
  }
} else {
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token } = process.env;
  if (!/^[a-f0-9]{32}$/i.test(account ?? "") || !token) {
    throw new Error("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN to deploy.");
  }

  // The content endpoint preserves the Worker's settings and bindings.
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${account}/workers/scripts/${worker}/content`;
  const response = await fetch(endpoint, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: upload,
    signal: AbortSignal.timeout(60_000),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.success !== true) {
    const errors = body?.errors?.map(({ code, message }) => `${code}: ${message}`).join(", ");
    throw new Error(`Cloudflare upload failed (HTTP ${response.status})${errors ? `: ${errors}` : "."}`);
  }
  console.log(`Published ${worker} (version ${body.result.deployment_id}).`);
}
