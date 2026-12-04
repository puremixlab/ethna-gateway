import { gatewayDomain, isIpnsLabel, routeIpnsPath } from "./ipns-route.mjs";
import { createHomepage, lookupDnslink } from "./homepage/home.mjs";
import { classifyGatewayError, renderErrorPage, wantsHtml } from "./homepage/error-page.mjs";
import homepageStyle from "./homepage/home.css";
import homepageScript from "./homepage/home.js";
import displayFont from "./homepage/bricolage.woff2";
import logo from "./homepage/brand/logo.svg";
import favicon from "./homepage/brand/favicon.png";
import ico from "./homepage/brand/favicon.ico";
import apple from "./homepage/brand/apple-touch-icon.png";
import social from "./homepage/brand/social.png";

const serveHomepage = createHomepage(homepageStyle, homepageScript, displayFont, { logo, favicon, ico, apple, social });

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

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const { hostname } = url;
        const gatewaySuffix = "." + gatewayDomain;
        if (hostname !== gatewayDomain && !hostname.endsWith(gatewaySuffix)) {
            return new Response(null, { status: 404 });
        }

        // Error pages and crawlers use the root domain's public assets.
        if (hostname === gatewayDomain && url.pathname !== "/") {
            const asset = serveHomepage(request, url);
            if (asset) {
                return asset;
            }
        }

        if (request.cf?.country === "CN") {
            return renderErrorPage(request, url, {
                kind: "region-restricted",
                status: 403,
                target: hostname,
                defaultLang: "zh",
            });
        }

        if (!env.ETHNA_ORIGIN_TOKEN) {
            return renderErrorPage(request, url, {
                kind: "site-unreadable",
                status: 503,
                target: hostname,
            });
        }

        if (hostname === gatewayDomain) {
            if (url.pathname === "/_api/dnslink") {
                return lookupDnslink(request, url, env.ETHNA_ORIGIN_TOKEN);
            }
            return serveHomepage(request, url) ?? routeIpnsPath(request, url, env.ETHNA_ORIGIN_TOKEN);
        }

        const headers = new Headers(request.headers);
        headers.set("X-Ethna-Origin-Token", env.ETHNA_ORIGIN_TOKEN);
        headers.delete("X-Ethna-Ipns-Name");
        headers.delete("X-Ethna-Ens-Name");
        const label = hostname.slice(0, -gatewaySuffix.length);
        const isIpns = isIpnsLabel(label);
        if (isIpns) {
            headers.set("X-Ethna-Ipns-Name", label);
        }

        const prefill = isIpns ? label : `${label}.eth`;
        const pathAlternative = `https://${gatewayDomain}/ipns/${prefill}${url.pathname}${url.search}`;

        let upstream;
        try {
            upstream = await fetch(new Request(request, { headers, redirect: "manual" }));
        } catch {
            return renderErrorPage(request, url, {
                kind: "site-unreadable",
                status: 502,
                target: hostname,
                prefill,
                ensNameForDnslink: isIpns ? "" : prefill,
                alternateRouteUrl: pathAlternative,
                alternateRouteKind: "path",
            });
        }

        if (upstream.status >= 400 && isGatewayErrorResponse(upstream) && wantsHtml(request)) {
            const errorText = request.method === "HEAD" ? "" : (await upstream.text()).slice(0, 2048);
            const kind = classifyGatewayError(upstream.status, errorText);
            return renderErrorPage(request, url, {
                kind,
                status: upstream.status,
                target: hostname,
                prefill,
                ensNameForDnslink: isIpns ? "" : prefill,
                alternateRouteUrl: kind === "site-unreadable" ? pathAlternative : "",
                alternateRouteKind: "path",
            });
        }

        return upstream;
    },
};
