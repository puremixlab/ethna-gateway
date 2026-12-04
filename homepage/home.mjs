import { ipnsName, isValidEnsName, singleEnsName } from "../ipns-route.mjs";
import {
    appleTouchIconPath, assetVersion, baseCss, brandHtml, escapeHtml, faviconIcoPath, faviconPath, fontPath,
    gatewayDomain, gatewayOrigin, iconLinks, langSwitchHtml, languageFor, logoPath, shareImagePath,
} from "./theme.mjs";
import { crawlerResources, indexMetadata } from "./seo.mjs";

const origin = gatewayOrigin;
const stylePath = `/_ethna/${assetVersion}/home.css`;
const scriptPath = `/_ethna/${assetVersion}/home.js`;
const ipnsKey = "k51qzi5uqu5dibskauhaqkm0kc5esm5p4v5nu7xvy9zfjnybyqydc73qi5g16w";
const ipnsShort = "k51qzi5u…qi5g16w";
const exampleSite = `https://puremix.${gatewayDomain}/`;
const examplePath = `${origin}/ipns/puremix.eth/`;
const exampleIpns = `${origin}/ipns/${ipnsKey}/`;
const dnslinkQuery = `https://dns.${gatewayDomain}/dns-query?name=_dnslink.puremix.eth&amp;type=TXT`;

const copy = {
    zh: {
        lang: "zh-CN",
        title: "ethna.me · ENS 与 IPNS 公共网关",
        description: "在浏览器通过 HTTPS 打开 .eth 网站或原生 IPNS 地址。支持 ENS 解析、DNSLink 查询和保留 /ipns/ 路径。",
        skip: "跳到正文",
        nav: "主导航",
        navRoutes: "入口",
        navHow: "解析",
        h1Start: "ENS 与 IPNS 的",
        h1Key: "公共网关",
        lead: "输入 .eth 或 IPNS 地址，免插件在浏览器直接打开。",
        label: "输入地址",
        placeholder: "puremix.eth",
        open: "打开",
        willOpen: "将打开",
        cannotOpen: "无法识别",
        invalidHint: "支持 puremix.eth、k51q… 或 /ipns/ 路径。",
        invalidTitle: "地址无法识别。",
        invalid: "请输入 .eth 名称（含多级子域）、原生 IPNS 名称或 /ipns/ 路径。",
        examples: "试试：",
        heroMore: "三种入口与解析过程",
        routesNo: "01",
        routesKicker: "访问方式",
        routesTitle: "三种访问入口",
        aName: "站点子域",
        aText: "独立 HTTPS 域名 · 支持单级 .eth",
        bName: "/ipns/ 路径",
        bText: "保留地址栏路径 · 支持多级 .eth",
        cName: "原生 IPNS",
        cText: "无需 ENS · 支持公钥与 PeerID",
        howNo: "02",
        howKicker: "解析过程",
        howTitle: "三步打开站点",
        seqBrowser: "浏览器",
        seqGateway: "ethna.me",
        seqDns: "DNS / IPNS",
        seqIpfs: "IPFS 节点",
        s1Link: "查看 _dnslink.puremix.eth 实时结果",
        s1LinkTpl: "查看 _dnslink.{name} 实时结果",
        dnsHide: "收起结果",
        dnsLoading: "正在向 dns.ethna.me 查询…",
        dnsRefresh: "重新查询",
        dnsEmpty: "未查到该名称的 DNSLink TXT 记录。",
        dnsError: "查询暂时失败，请稍后重试。",
        dnsRecord: "解析结果",
        current: "当前版本",
        footColNav: "导航",
        footColLive: "示例入口",
        footColProto: "协议",
        footDns: "DNSLink 查询",
        footNative: "原生 IPNS",
        top: "回到顶部",
        footer: "ENS 与 IPNS 公共网关",
    },
    en: {
        lang: "en",
        title: "ethna.me · Public ENS & IPNS gateway",
        description: "Open ENS .eth websites and native IPNS addresses over HTTPS. Look up DNSLink records or keep the /ipns/ path in your browser.",
        skip: "Skip to content",
        nav: "Main navigation",
        navRoutes: "Routes",
        navHow: "Resolution",
        h1Start: "Public gateway for ",
        h1Key: "ENS & IPNS",
        lead: "Enter a .eth or IPNS address. Open directly in any browser.",
        label: "Address",
        placeholder: "puremix.eth",
        open: "Open",
        willOpen: "Opens",
        cannotOpen: "Invalid",
        invalidHint: "Try puremix.eth, k51q…, or /ipns/.",
        invalidTitle: "Address not recognized.",
        invalid: "Enter a .eth name (including subdomains), native IPNS name, or /ipns/ path.",
        examples: "Try:",
        heroMore: "Routes & resolution",
        routesNo: "01",
        routesKicker: "Routes",
        routesTitle: "Three live routes",
        aName: "Site subdomain",
        aText: "Dedicated origin · Single-label .eth",
        bName: "/ipns/ path",
        bText: "Preserves path · Multi-level .eth",
        cName: "Native IPNS",
        cText: "No ENS required · CIDv1 key & PeerID",
        howNo: "02",
        howKicker: "Resolution",
        howTitle: "Three steps to a page",
        seqBrowser: "Browser",
        seqGateway: "ethna.me",
        seqDns: "DNS / IPNS",
        seqIpfs: "IPFS Node",
        s1Link: "Inspect live _dnslink.puremix.eth query",
        s1LinkTpl: "Inspect live _dnslink.{name} query",
        dnsHide: "Hide result",
        dnsLoading: "Querying dns.ethna.me…",
        dnsRefresh: "Refresh",
        dnsEmpty: "No DNSLink TXT record found for this name.",
        dnsError: "Lookup failed. Please try again.",
        dnsRecord: "Record",
        current: "CID",
        footColNav: "Page",
        footColLive: "Live routes",
        footColProto: "Protocol",
        footDns: "DNSLink query",
        footNative: "Native IPNS",
        top: "Back to top",
        footer: "Public ENS & IPNS gateway",
    },
};

export function siteDestination(input) {
    const value = input.trim();
    if (!value || value.length > 2048 || /[\u0000-\u0020\u007f\\]/u.test(value)) {
        return null;
    }
    const pathPrefix = /^(?:ipns:\/\/|\/ipns\/|https:\/\/ethna\.me\/ipns\/)/i.exec(value);
    const [, name, suffix = ""] = /^([^/?#]+)([/?#].*)?$/.exec(value.slice(pathPrefix?.[0].length ?? 0)) ?? [];
    if (!name) {
        return null;
    }
    const isEns = isValidEnsName(name);
    const singleLabel = name.match(singleEnsName)?.[1].toLowerCase();
    if (!isEns && (!ipnsName.test(name) || (!pathPrefix && name.length < 32))) {
        return null;
    }

    const tail = suffix.startsWith("/") ? suffix : `/${suffix}`;
    if (/(^|\/)\.\.?(\/|$)/.test(tail.split(/[?#]/)[0])) {
        return null;
    }
    if (singleLabel && !pathPrefix) {
        return new URL(`https://${singleLabel}.${gatewayDomain}${tail}`);
    }
    const sitePath = `/ipns/${isEns ? name.toLowerCase() : name}`;
    const target = new URL(`${origin}${sitePath}${tail}`);
    return target.pathname.startsWith(`${sitePath}/`) ? target : null;
}

function markup(url, language, invalidInput) {
    const t = copy[language];
    const invalid = invalidInput !== null;
    const inputValue = invalid ? escapeHtml(invalidInput.slice(0, 2048)) : "";
    const home = `/?lang=${language}`;

    return `<!doctype html>
<html lang="${t.lang}" id="top">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${escapeHtml(t.description)}">
    <meta name="theme-color" content="#eeede7" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#141413" media="(prefers-color-scheme: dark)">
    <title>${escapeHtml(t.title)}</title>
    ${invalid ? '<meta name="robots" content="noindex">' : indexMetadata(url, language, t)}
    ${language === "en" ? `<link rel="preload" href="${fontPath}" as="font" type="font/woff2" crossorigin>` : ""}
    <link rel="stylesheet" href="${stylePath}">
    ${iconLinks()}
    <script src="${scriptPath}" defer></script>
</head>
<body>
    <a class="skip" href="#main">${t.skip}</a>
    <header class="bar">
        <div class="wrap bar-inner">
            ${brandHtml(home)}
            <nav aria-label="${t.nav}">
                <a class="nav-section" href="#routes">${t.navRoutes}</a>
                <a class="nav-section" href="#how">${t.navHow}</a>
                ${langSwitchHtml(language, "/?lang=zh", "/?lang=en")}
            </nav>
        </div>
    </header>

    <main id="main">
        <section class="wrap hero" aria-labelledby="page-title">
            <svg class="hero-art" viewBox="0 0 960 420" fill="none" aria-hidden="true">
                <circle cx="140" cy="210" r="118" class="hero-ring" />
                <circle cx="140" cy="210" r="64" class="hero-ring hero-ring-dashed" />
                <circle cx="820" cy="210" r="118" class="hero-ring" />
                <circle cx="820" cy="210" r="64" class="hero-ring hero-ring-dashed" />
                <path class="hero-arc" d="M140 92 C 340 28, 620 28, 820 92" />
                <path class="hero-arc hero-arc-accent" d="M140 328 C 340 392, 620 392, 820 328" />
                <line x1="22" y1="210" x2="938" y2="210" class="hero-axis" />
                <rect x="134" y="204" width="12" height="12" class="hero-dot-ink" />
                <rect x="814" y="204" width="12" height="12" class="hero-dot-accent" />
                <polygon points="480,26 490,36 480,46 470,36" class="hero-dot-accent" />
            </svg>
            <div class="hero-main">
                <h1 id="page-title">${t.h1Start}<span class="h1-key">${t.h1Key}</span></h1>
                <p class="hero-lead">${t.lead}</p>
                <form class="open" action="/" method="get" data-open>
                    <input type="hidden" name="lang" value="${language}">
                    <label class="sr-only" for="site-address">${t.label}</label>
                    <div class="field${invalid ? " is-invalid" : ""}">
                        <input id="site-address" name="site" type="text" inputmode="url" enterkeyhint="go" maxlength="2048" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${t.placeholder}" value="${inputValue}" required${invalid ? ' aria-invalid="true" aria-describedby="address-error"' : ""}>
                        <button class="btn" type="submit">${t.open} <span class="btn-arrow" aria-hidden="true">→</span></button>
                    </div>
                    ${invalid ? `<p id="address-error" class="form-error" role="alert"><strong>${t.invalidTitle}</strong> ${t.invalid}</p>` : ""}
                    <p class="preview" data-preview data-ok="${t.willOpen}" data-bad="${t.cannotOpen}" data-hint="${escapeHtml(t.invalidHint)}">
                        <span class="preview-k" data-preview-k>${t.willOpen}</span>
                        <span class="preview-v" data-preview-v>https://puremix.eth<span class="na">na.me</span></span>
                    </p>
                    <p class="sr-only" aria-live="polite" data-preview-live></p>
                </form>
                <p class="examples">${t.examples}
                    <span class="example-item"><a href="${exampleSite}" data-fill="puremix.eth">puremix.ethna.me</a><a class="example-go" href="${exampleSite}" aria-label="${escapeHtml(t.open)} puremix.ethna.me">↗</a></span>
                    <span class="example-item"><a href="${examplePath}" data-fill="/ipns/puremix.eth">ethna.me/ipns/puremix.eth</a><a class="example-go" href="${examplePath}" aria-label="${escapeHtml(t.open)} ethna.me/ipns/puremix.eth">↗</a></span>
                </p>
            </div>
            <a class="hero-more" href="#routes">${t.heroMore} <span aria-hidden="true">↓</span></a>
        </section>

        <nav class="mobile-nav wrap" aria-label="${t.nav}">
            <a href="#routes">${t.navRoutes}</a>
            <a href="#how">${t.navHow}</a>
        </nav>

        <section class="sec" id="routes" aria-labelledby="routes-title">
            <div class="wrap">
                <div class="sec-head">
                    <p class="sec-no"><span>${t.routesNo}</span> ${t.routesKicker}</p>
                    <h2 id="routes-title">${t.routesTitle}</h2>
                </div>
                <ol class="routes">
                    <li class="route-card" data-reveal>
                        <div class="route-top">
                            <span class="route-key" aria-hidden="true">A</span>
                            <svg class="route-ico" viewBox="0 0 32 32" width="28" height="28" fill="none" aria-hidden="true">
                                <rect x="4" y="6" width="24" height="20" stroke="currentColor" stroke-width="1.6"/>
                                <path d="M4 12h24" stroke="currentColor" stroke-width="1.4"/>
                                <rect x="8" y="8.5" width="4" height="1.8" fill="var(--accent)"/>
                            </svg>
                        </div>
                        <h3>${t.aName}</h3>
                        <a class="route-url" href="${exampleSite}">puremix.ethna.me</a>
                        <p>${t.aText}</p>
                    </li>
                    <li class="route-card" data-reveal>
                        <div class="route-top">
                            <span class="route-key" aria-hidden="true">B</span>
                            <svg class="route-ico" viewBox="0 0 32 32" width="28" height="28" fill="none" aria-hidden="true">
                                <rect x="4" y="6" width="24" height="20" stroke="currentColor" stroke-width="1.6"/>
                                <path d="M12 6v20M12 16h16" stroke="currentColor" stroke-width="1.4"/>
                                <rect x="16" y="10" width="8" height="2.2" fill="var(--accent)"/>
                            </svg>
                        </div>
                        <h3>${t.bName}</h3>
                        <a class="route-url" href="${examplePath}">ethna.me/ipns/puremix.eth</a>
                        <p>${t.bText}</p>
                    </li>
                    <li class="route-card" data-reveal>
                        <div class="route-top">
                            <span class="route-key" aria-hidden="true">C</span>
                            <svg class="route-ico" viewBox="0 0 32 32" width="28" height="28" fill="none" aria-hidden="true">
                                <polygon points="16,4 27,10.5 27,21.5 16,28 5,21.5 5,10.5" stroke="currentColor" stroke-width="1.6"/>
                                <circle cx="16" cy="16" r="3.5" fill="var(--accent)"/>
                            </svg>
                        </div>
                        <h3>${t.cName}</h3>
                        <a class="route-url" href="${exampleIpns}">ethna.me/ipns/${ipnsShort}</a>
                        <p>${t.cText}</p>
                    </li>
                </ol>
            </div>
        </section>

        <section class="sec" id="how" aria-labelledby="how-title">
            <div class="wrap">
                <div class="sec-head">
                    <p class="sec-no"><span>${t.howNo}</span> ${t.howKicker}</p>
                    <h2 id="how-title">${t.howTitle}</h2>
                </div>
                <figure class="viz viz-sequence" data-reveal aria-label="${t.howTitle}">
                    <svg viewBox="0 0 760 250" width="760" height="250" fill="none">
                        <g class="seq-actors">
                            <a href="${exampleSite}">
                                <rect x="30" y="16" width="120" height="34" class="viz-end-box" />
                                <text class="viz-end-code" x="90" y="38" text-anchor="middle">${t.seqBrowser}</text>
                            </a>

                            <rect x="220" y="16" width="120" height="34" class="viz-box" />
                            <text class="viz-code" x="280" y="38" text-anchor="middle">${t.seqGateway}</text>

                            <rect x="410" y="16" width="120" height="34" class="viz-box" />
                            <text class="viz-code" x="470" y="38" text-anchor="middle">${t.seqDns}</text>

                            <rect x="600" y="16" width="120" height="34" class="viz-box" />
                            <text class="viz-code" x="660" y="38" text-anchor="middle">${t.seqIpfs}</text>
                        </g>
                        <line x1="90" y1="50" x2="90" y2="232" class="seq-line" />
                        <line x1="280" y1="50" x2="280" y2="232" class="seq-line" />
                        <line x1="470" y1="50" x2="470" y2="232" class="seq-line" />
                        <line x1="660" y1="50" x2="660" y2="232" class="seq-line" />

                        <path class="seq-arrow seq-a1" d="M90 88 H274" pathLength="100" />
                        <text class="viz-code" x="185" y="80" text-anchor="middle">puremix.ethna.me</text>
                        <path class="seq-arrow seq-a2" d="M280 118 H464" pathLength="100" />
                        <text class="viz-tag" x="375" y="110" text-anchor="middle">01 · _dnslink TXT</text>

                        <path class="seq-arrow seq-ret seq-a3" d="M470 148 H286" pathLength="100" />
                        <text class="viz-sub" x="375" y="140" text-anchor="middle">02 · /ipns/k51q…</text>
                        <path class="seq-arrow seq-a4" d="M280 178 H654" pathLength="100" />
                        <text class="viz-tag" x="470" y="170" text-anchor="middle">/ipfs/&lt;CID&gt;</text>

                        <path class="seq-arrow seq-ret seq-a5" d="M660 212 H96" pathLength="100" />
                        <text class="viz-tag" x="185" y="204" text-anchor="middle">03 · HTTPS 200</text>
                    </svg>
                </figure>
                <div class="diag-foot">
                    <a class="dns-trigger" href="${dnslinkQuery}" data-dns-trigger data-name="puremix.eth" data-open-label="${escapeHtml(t.s1Link)}" data-open-tpl="${escapeHtml(t.s1LinkTpl)}" data-close-label="${escapeHtml(t.dnsHide)}" aria-expanded="false" aria-controls="dnslink-panel">
                        <span data-dns-label>${t.s1Link}</span> <span class="dns-caret" aria-hidden="true">↓</span>
                    </a>
                    <div id="dnslink-panel" class="dns-panel" data-dns-panel hidden
                        data-loading="${escapeHtml(t.dnsLoading)}"
                        data-refresh="${escapeHtml(t.dnsRefresh)}"
                        data-empty="${escapeHtml(t.dnsEmpty)}"
                        data-error="${escapeHtml(t.dnsError)}"
                        data-record="${escapeHtml(t.dnsRecord)}"
                        aria-live="polite">
                    </div>
                </div>
            </div>
        </section>
    </main>

    <footer class="foot">
        <div class="wrap foot-grid">
            <div class="foot-brand">
                ${brandHtml(home)}
                <p>${t.footer}</p>
            </div>
            <div class="foot-cols">
                <div class="foot-col">
                    <h3>${t.footColNav}</h3>
                    <ul>
                        <li><a href="#routes">${t.navRoutes}</a></li>
                        <li><a href="#how">${t.navHow}</a></li>
                        <li><a href="#top">${t.top} ↑</a></li>
                    </ul>
                </div>
                <div class="foot-col">
                    <h3>${t.footColLive}</h3>
                    <ul>
                        <li><a href="${exampleSite}">puremix.ethna.me</a></li>
                        <li><a href="${examplePath}">/ipns/puremix.eth</a></li>
                        <li><a href="${exampleIpns}">${t.footNative}</a></li>
                    </ul>
                </div>
                <div class="foot-col">
                    <h3>${t.footColProto}</h3>
                    <ul>
                        <li><a href="${dnslinkQuery}">${t.footDns}</a></li>
                        <li><a href="/?lang=zh">中文</a></li>
                        <li><a href="/?lang=en">English</a></li>
                    </ul>
                </div>
            </div>
        </div>
        <div class="foot-scene" data-foot-scene></div>
    </footer>
</body>
</html>`;
}

export async function lookupDnslink(request, url, originToken) {
    const jsonHeaders = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
    };
    if (request.method !== "GET") {
        return new Response(JSON.stringify({ ok: false, error: "method_not_allowed" }), {
            status: 405,
            headers: { ...jsonHeaders, Allow: "GET" },
        });
    }
    const raw = (url.searchParams.get("name") || "puremix.eth").trim().toLowerCase();
    if (!isValidEnsName(raw)) {
        return new Response(JSON.stringify({ ok: false, error: "invalid_name" }), {
            status: 400,
            headers: jsonHeaders,
        });
    }
    const name = raw;
    const query = `_dnslink.${name}`;
    const target = `https://dns.${gatewayDomain}/dns-query?name=${encodeURIComponent(query)}&type=TXT`;
    const headers = { Accept: "application/dns-json" };
    if (originToken) {
        headers["X-Ethna-Origin-Token"] = originToken;
    }

    const started = Date.now();
    try {
        const res = await fetch(target, { headers, cache: "no-store" });
        const ms = Date.now() - started;
        if (!res.ok) {
            return new Response(JSON.stringify({ ok: false, name, query, status: res.status, ms }), {
                status: 502,
                headers: jsonHeaders,
            });
        }
        const data = await res.json();
        const answers = Array.isArray(data.Answer) ? data.Answer : [];
        const txt = answers.find((item) => item?.type === 16 && typeof item.data === "string");
        const record = txt ? txt.data.replace(/^"|"$/g, "") : "";
        return new Response(JSON.stringify({
            ok: Boolean(record),
            name,
            query,
            record,
            ttl: txt?.TTL ?? txt?.ttl ?? null,
            dnsStatus: data.Status ?? null,
            ms,
            source: `dns.${gatewayDomain}`,
        }), { status: 200, headers: jsonHeaders });
    } catch {
        return new Response(JSON.stringify({ ok: false, name, query, error: "upstream_failed" }), {
            status: 502,
            headers: jsonHeaders,
        });
    }
}

export function createHomepage(stylesheet, script, font, brand) {
    const assets = new Map([
        [stylePath, { body: `${baseCss(fontPath)}\n${stylesheet}`, type: "text/css; charset=utf-8" }],
        [scriptPath, { body: script, type: "text/javascript; charset=utf-8" }],
        [fontPath, { body: font, type: "font/woff2", cors: true }],
        [logoPath, { body: brand.logo, type: "image/svg+xml" }],
        [shareImagePath, { body: brand.social, type: "image/png" }],
        [faviconPath, { body: brand.favicon, type: "image/png" }],
        [faviconIcoPath, { body: brand.ico, type: "image/x-icon" }],
        [appleTouchIconPath, { body: brand.apple, type: "image/png" }],
        ...crawlerResources,
    ]);
    return (request, url) => {
        const asset = assets.get(url.pathname);
        if (url.pathname !== "/" && !asset) {
            return null;
        }
        const headers = {
            "Cache-Control": "no-store",
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        };
        const head = request.method === "HEAD";
        if (!head && request.method !== "GET") {
            return new Response("GET and HEAD only.", { status: 405, headers: { ...headers, Allow: "GET, HEAD" } });
        }
        if (url.protocol === "http:") {
            return Response.redirect(`${origin}${url.pathname}${url.search}`, 308);
        }
        if (asset) {
            const immutable = url.pathname.startsWith(`/_ethna/${assetVersion}/`);
            const assetHeaders = {
                ...headers,
                "Content-Type": asset.type,
                "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "public, max-age=3600",
            };
            if (asset.cors) {
                // Error pages on site subdomains load the same font.
                assetHeaders["Access-Control-Allow-Origin"] = "*";
            }
            return new Response(head ? null : asset.body, { headers: assetHeaders });
        }

        const input = url.searchParams.get("site");
        const target = input === null ? null : siteDestination(input);
        if (target) {
            return new Response(null, { status: 303, headers: { ...headers, Location: target.href } });
        }
        const language = languageFor(request, url);
        return new Response(head ? null : markup(url, language, input), {
            status: input === null ? 200 : 400,
            headers: {
                ...headers,
                "Content-Type": "text/html; charset=utf-8",
                "Content-Language": copy[language].lang,
                "Content-Security-Policy": "default-src 'none'; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; img-src 'self' data:; form-action 'self' https://*.ethna.me; base-uri 'none'; frame-ancestors 'none'",
                "Vary": "Accept-Language",
            },
        });
    };
}
