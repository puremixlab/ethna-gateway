import { classifyGatewayError, gatewayDomain, renderErrorPage, wantsHtml } from "./homepage/error-page.mjs";

export { gatewayDomain };

export const singleEnsName = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.eth$/i;
export const ensName = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*)\.eth$/i;
export const ipnsName = /^[A-Za-z0-9]{2,128}$/;
const maxEnsNameLength = 244;
const canonicalIpnsRedirect = /^https:\/\/(k[0-9a-z]{50,62})\.ipns\.localhost\/$/;
const forwardedHeaders = [
    "Accept", "Accept-Language", "If-Match", "If-Modified-Since",
    "If-None-Match", "If-Unmodified-Since", "If-Range", "Range",
];

export function isValidEnsName(name) {
    return typeof name === "string" && name.length <= maxEnsNameLength && ensName.test(name);
}

export function isIpnsLabel(label) {
    if (!/^k[1-9a-z][0-9a-z]{49,61}$/.test(label)) {
        return false;
    }

    let number = 0n;
    for (const digit of label.slice(1)) {
        number = number * 36n + BigInt(Number.parseInt(digit, 36));
    }

    let hex = number.toString(16);
    if (hex.length % 2) {
        hex = "0" + hex;
    }
    // A Peer ID uses CIDv1 with the libp2p-key codec and an identity or SHA-256 multihash.
    const hashCode = hex.slice(4, 6);
    const digestLength = Number.parseInt(hex.slice(6, 8), 16);
    const isPeerHash = (hashCode === "00" && digestLength > 0 && digestLength <= 42)
        || (hashCode === "12" && digestLength === 32);
    return hex.startsWith("0172") && isPeerHash && hex.length === 8 + digestLength * 2;
}

function isGatewayErrorResponse(response) {
    const { status } = response;
    if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
        return true;
    }
    if (status === 400 || status === 404) {
        const contentType = response.headers.get("Content-Type") ?? "";
        return !contentType || /^text\/plain(?:\s*;|$)/i.test(contentType);
    }
    return false;
}

function gatewayUrl(root, siteUrl) {
    return `https://${gatewayDomain}/ipns/${root}${siteUrl.pathname}${siteUrl.search}${siteUrl.hash}`;
}

function resolveWebUrl(value, base) {
    if (!URL.canParse(value, base)) {
        return null;
    }
    const url = new URL(value, base);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
}

function rewriteSrcset(value, target, root) {
    if (!value || /^\s*data:/i.test(value)) {
        return value;
    }
    return value.split(",").map((entry) => {
        const trimmed = entry.trim();
        if (!trimmed) {
            return entry;
        }
        const match = /^(\S+)([\s\S]*)$/.exec(trimmed);
        if (!match) {
            return entry;
        }
        const destination = resolveWebUrl(match[1], target);
        if (destination?.host !== target.host) {
            return trimmed;
        }
        return `${gatewayUrl(root, destination)}${match[2]}`;
    }).join(", ");
}

function rewritePage(response, target, root, pathOnly) {
    const attributeEscapes = { "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;" };
    const baseUrl = pathOnly ? gatewayUrl(root, target) : target.href;
    const base = baseUrl.replace(/[&"<>]/g, (character) => attributeEscapes[character]);
    const rewriteAttr = (attribute) => ({
        element(element) {
            const destination = resolveWebUrl(element.getAttribute(attribute), target);
            if (destination?.host === target.host) {
                element.setAttribute(attribute, gatewayUrl(root, destination));
            }
        },
    });
    const rewriteSrcsetAttr = () => ({
        element(element) {
            const current = element.getAttribute("srcset");
            if (current) {
                element.setAttribute("srcset", rewriteSrcset(current, target, root));
            }
        },
    });

    for (const header of ["Content-Length", "ETag", "Content-MD5", "Content-Digest", "Repr-Digest", "Accept-Ranges"]) {
        response.headers.delete(header);
    }

    let rewriter = new HTMLRewriter()
        .on("head", { element: (head) => head.prepend(`<base href="${base}">`, { html: true }) })
        .on("a[href]", rewriteAttr("href"))
        .on("area[href]", rewriteAttr("href"))
        .on("form[action]", rewriteAttr("action"));

    if (pathOnly) {
        rewriter = rewriter
            .on("link[href]", rewriteAttr("href"))
            .on("script[src]", rewriteAttr("src"))
            .on("img[src]", rewriteAttr("src"))
            .on("source[src]", rewriteAttr("src"))
            .on("video[src]", rewriteAttr("src"))
            .on("video[poster]", rewriteAttr("poster"))
            .on("audio[src]", rewriteAttr("src"))
            .on("iframe[src]", rewriteAttr("src"))
            .on("embed[src]", rewriteAttr("src"))
            .on("object[data]", rewriteAttr("data"))
            .on("img[srcset]", rewriteSrcsetAttr())
            .on("source[srcset]", rewriteSrcsetAttr());
    }

    return rewriter.transform(response);
}

async function serveSite(request, url, root, { label = "", ensHost = "" }, path, query, originToken) {
    const pathOnly = Boolean(ensHost);
    const target = new URL(pathOnly ? `https://${gatewayDomain}/` : `https://${label}.${gatewayDomain}/`);
    target.pathname = path || "/";
    target.search = query;
    const isEns = isValidEnsName(root);
    const displayTarget = `/ipns/${root}${path || "/"}`;

    const headers = new Headers({ "X-Ethna-Origin-Token": originToken });
    for (const name of forwardedHeaders) {
        const value = request.headers.get(name);
        if (value !== null) {
            headers.set(name, value);
        }
    }
    if (pathOnly) {
        headers.set("X-Ethna-Ens-Name", ensHost);
    } else if (isIpnsLabel(label)) {
        headers.set("X-Ethna-Ipns-Name", label);
    }

    let upstream;
    try {
        upstream = await fetch(target, { method: request.method, headers, redirect: "manual" });
    } catch {
        return renderErrorPage(request, url, {
            kind: "site-unreadable",
            status: 502,
            target: displayTarget,
            prefill: root,
            ensNameForDnslink: isEns ? root.toLowerCase() : "",
            alternateRouteUrl: pathOnly ? "" : target.href,
            alternateRouteKind: pathOnly ? "" : "subdomain",
        });
    }

    if (upstream.status >= 400 && isGatewayErrorResponse(upstream) && wantsHtml(request)) {
        const errorText = request.method === "HEAD" ? "" : (await upstream.text()).slice(0, 2048);
        const kind = classifyGatewayError(upstream.status, errorText);
        return renderErrorPage(request, url, {
            kind,
            status: upstream.status,
            target: displayTarget,
            prefill: root,
            ensNameForDnslink: isEns ? root.toLowerCase() : "",
            alternateRouteUrl: !pathOnly && kind === "site-unreadable" ? target.href : "",
            alternateRouteKind: pathOnly ? "" : "subdomain",
        });
    }

    const response = new Response(upstream.body, upstream);
    for (const name of ["Set-Cookie", "Clear-Site-Data", "Service-Worker-Allowed", "Refresh"]) {
        response.headers.delete(name);
    }
    // Each path document gets an opaque origin even though it uses the same public hostname.
    response.headers.append("Content-Security-Policy", "sandbox allow-scripts allow-forms; object-src 'none'");
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.append("X-Robots-Tag", "noindex");

    const location = response.headers.get("Location");
    if (location && [301, 302, 303, 307, 308].includes(response.status)) {
        const destination = resolveWebUrl(location, target);
        if (!destination) {
            return renderErrorPage(request, url, {
                kind: "site-unreadable",
                status: 502,
                target: displayTarget,
                prefill: root,
                ensNameForDnslink: isEns ? root.toLowerCase() : "",
            });
        }
        response.headers.set("Location", destination.host === target.host ? gatewayUrl(root, destination) : destination.href);
        return response;
    }

    const contentType = response.headers.get("Content-Type") ?? "";
    const disposition = response.headers.get("Content-Disposition") ?? "";
    if (response.body && response.status !== 206 && /^text\/html(?:\s*;|$)/i.test(contentType) && !/^attachment\b/i.test(disposition)) {
        return rewritePage(response, target, root, pathOnly);
    }
    return response;
}

export async function routeIpnsPath(request, url, originToken) {
    if (!/^\/ipns(?:\/|$)/.test(url.pathname)) {
        return renderErrorPage(request, url, {
            kind: "invalid-address",
            status: 404,
            target: url.pathname,
        });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
        return renderErrorPage(request, url, {
            kind: "invalid-address",
            status: 405,
            target: url.pathname,
            extraHeaders: { Allow: "GET, HEAD" },
        });
    }
    if (url.protocol === "http:") {
        url.protocol = "https:";
        return Response.redirect(url.href, 308);
    }

    const [, root, path] = url.pathname.match(/^\/ipns\/([^/]+)(\/.*)?$/) ?? [];
    if (!root) {
        return renderErrorPage(request, url, {
            kind: "invalid-address",
            status: 400,
            target: url.pathname,
            prefill: "/ipns/",
        });
    }

    if (isValidEnsName(root)) {
        const single = root.match(singleEnsName);
        if (single) {
            return serveSite(request, url, root, { label: single[1].toLowerCase() }, path, url.search, originToken);
        }
        return serveSite(request, url, root, { ensHost: root.toLowerCase() }, path, url.search, originToken);
    }
    if (isIpnsLabel(root)) {
        return serveSite(request, url, root, { label: root }, path, url.search, originToken);
    }
    if (!ipnsName.test(root)) {
        return renderErrorPage(request, url, {
            kind: "invalid-address",
            status: 400,
            target: `/ipns/${root}${path || "/"}`,
            prefill: root,
        });
    }

    // Let Kubo canonicalize other Peer ID and CID encodings. Only consume its redirect.
    const lookup = new URL(`https://${gatewayDomain}/ipns/${root}/`);
    let upstream;
    try {
        upstream = await fetch(lookup, {
            method: "HEAD",
            headers: { "X-Ethna-Origin-Token": originToken },
            redirect: "manual",
            cache: "no-store",
        });
    } catch {
        return renderErrorPage(request, url, {
            kind: "site-unreadable",
            status: 502,
            target: `/ipns/${root}${path || "/"}`,
            prefill: root,
        });
    }
    if (upstream.status >= 500) {
        return renderErrorPage(request, url, {
            kind: "site-unreadable",
            status: 502,
            target: `/ipns/${root}${path || "/"}`,
            prefill: root,
        });
    }

    const label = upstream.headers.get("Location")?.match(canonicalIpnsRedirect)?.[1];
    if (upstream.status !== 301 || !label || !isIpnsLabel(label)) {
        return renderErrorPage(request, url, {
            kind: "resolve-failed",
            status: 404,
            target: `/ipns/${root}${path || "/"}`,
            prefill: root,
        });
    }
    return serveSite(request, url, root, { label }, path, url.search, originToken);
}
