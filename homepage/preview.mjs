import http from "node:http";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHomepage, lookupDnslink } from "./home.mjs";
import { renderErrorPage, setAssetOrigin } from "./error-page.mjs";
import { routeIpnsPath } from "../ipns-route.mjs";

const dir = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 4173);

setAssetOrigin(`http://127.0.0.1:${port}`);

const css = readFileSync(join(dir, "home.css"), "utf8");
const script = readFileSync(join(dir, "home.js"), "utf8");
const font = readFileSync(join(dir, "bricolage.woff2"));
const brand = {
    logo: readFileSync(join(dir, "brand", "logo.svg"), "utf8"),
    favicon: readFileSync(join(dir, "brand", "favicon.png")),
    ico: readFileSync(join(dir, "brand", "favicon.ico")),
    apple: readFileSync(join(dir, "brand", "apple-touch-icon.png")),
    social: readFileSync(join(dir, "brand", "social.png")),
};
const serveHomepage = createHomepage(css, script, font, brand);

const previewErrors = {
    "invalid-address": {
        kind: "invalid-address",
        status: 400,
        target: "/ipns/not valid!!/",
        prefill: "not valid!!",
    },
    "resolve-failed": {
        kind: "resolve-failed",
        status: 404,
        target: "missing-site-example.ethna.me",
        prefill: "missing-site-example.eth",
        ensNameForDnslink: "missing-site-example.eth",
    },
    "site-unreadable": {
        kind: "site-unreadable",
        status: 502,
        target: "puremix.ethna.me",
        prefill: "puremix.eth",
        ensNameForDnslink: "puremix.eth",
        alternateRouteUrl: "https://ethna.me/ipns/puremix.eth/",
        alternateRouteKind: "path",
    },
    "region-restricted": {
        kind: "region-restricted",
        status: 403,
        target: "puremix.ethna.me",
        defaultLang: "zh",
    },
};

function makeRequest(req, targetUrl) {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
        if (value !== undefined) {
            headers.set(key, Array.isArray(value) ? value.join(", ") : value);
        }
    }
    if (!headers.has("CF-Connecting-IP")) {
        headers.set("CF-Connecting-IP", "203.0.113.42");
    }
    if (!headers.has("CF-Ray")) {
        headers.set("CF-Ray", "8f2a9c10d4e7-HKG");
    }
    const request = new Request(targetUrl, { method: req.method, headers });
    Object.defineProperty(request, "cf", {
        value: { country: "CN", asn: 4134, asOrganization: "Chinanet" },
    });
    return request;
}

async function sendResponse(res, response) {
    res.statusCode = response.status;
    response.headers.forEach((value, key) => {
        if (key.toLowerCase() === "content-security-policy") {
            return;
        }
        res.setHeader(key, value);
    });
    const buffer = Buffer.from(await response.arrayBuffer());
    res.end(buffer);
}

const server = http.createServer(async (req, res) => {
    const incoming = new URL(req.url || "/", `http://127.0.0.1:${port}`);
    const virtualUrl = new URL(`${incoming.pathname}${incoming.search}`, "https://ethna.me");
    const request = makeRequest(req, virtualUrl);

    const previewMatch = incoming.pathname.match(/^\/_preview\/error\/([a-z-]+)$/);
    if (previewMatch && previewErrors[previewMatch[1]]) {
        const response = renderErrorPage(request, virtualUrl, previewErrors[previewMatch[1]]);
        await sendResponse(res, response);
        return;
    }

    if (incoming.pathname === "/_api/dnslink") {
        const response = await lookupDnslink(request, virtualUrl, "");
        await sendResponse(res, response);
        return;
    }

    const homeResponse = serveHomepage(request, virtualUrl);
    if (homeResponse) {
        await sendResponse(res, homeResponse);
        return;
    }

    if (incoming.pathname.startsWith("/ipns/puremix.eth")) {
        res.statusCode = 302;
        res.setHeader("Location", `https://ethna.me${incoming.pathname}${incoming.search}`);
        res.end();
        return;
    }

    const ipnsResponse = await routeIpnsPath(request, virtualUrl, "preview-token");
    await sendResponse(res, ipnsResponse);
});

server.listen(port, "127.0.0.1", () => {
    console.log(`ethna.me preview server listening on http://127.0.0.1:${port}/`);
    console.log(`  Homepage (ZH):        http://127.0.0.1:${port}/?lang=zh`);
    console.log(`  Homepage (EN):        http://127.0.0.1:${port}/?lang=en`);
    console.log(`  Error - Invalid:      http://127.0.0.1:${port}/_preview/error/invalid-address?lang=zh`);
    console.log(`  Error - Resolve fail: http://127.0.0.1:${port}/_preview/error/resolve-failed?lang=zh`);
    console.log(`  Error - Unreadable:   http://127.0.0.1:${port}/_preview/error/site-unreadable?lang=zh`);
    console.log(`  Error - Restricted:   http://127.0.0.1:${port}/_preview/error/region-restricted?lang=zh`);
});
