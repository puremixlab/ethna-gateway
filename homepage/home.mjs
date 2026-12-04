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
        navRoutes: "访问方式",
        navHow: "解析过程",
        navHelp: "打不开时",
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
        eqTitle: "网关转换",
        eqReplay: "重播",
        eqSr: "puremix.eth 加上 na.me，得到浏览器地址 puremix.ethna.me。",
        eqA: "ENS 名称",
        eqB: "加上网关后缀",
        eqC: "浏览器直接打开",
        eqIpnsA: "IPNS 目标",
        eqIpnsB: "走根域路径",
        eqIpnsC: "地址栏保留路径",
        routesNo: "01",
        routesKicker: "访问方式",
        routesTitle: "两种真实入口",
        aName: "站点子域",
        aText: "独立 HTTPS 域名，支持完整登录态与本地存储。",
        bName: "/ipns/ 路径",
        bText: "访问与站内跳转都保留 /ipns/puremix.eth 路径，沙盒隔离。",
        barShows: "地址栏",
        accepts: "支持",
        aBar: "puremix.ethna.me/…",
        aAccepts: "单级 .eth 名称",
        bBar: "ethna.me/ipns/puremix.eth/…",
        bAccepts: "多级 .eth 与原生 IPNS",
        native: "原生 IPNS：",
        howNo: "02",
        howKicker: "解析过程",
        howTitle: "三步打开站点",
        s1Tag: "01 · 读 ENS",
        s1Sub: "dns.ethna.me",
        s2Tag: "02 · 找版本",
        s2Sub: "最新 IPNS",
        s3Tag: "03 · 返回",
        s3Sub: "HTTPS 200",
        n1Title: "输入名称",
        n2Title: "IPNS 指针",
        n3Title: "站点文件",
        n4Title: "浏览器打开",
        s1Link: "查看 _dnslink.puremix.eth 实时结果",
        dnsHide: "收起结果",
        dnsLoading: "正在向 dns.ethna.me 查询…",
        dnsRefresh: "重新查询",
        dnsEmpty: "未查到该名称的 DNSLink TXT 记录。",
        dnsError: "查询暂时失败，请稍后重试。",
        dnsRecord: "解析结果",
        current: "当前版本",
        helpNo: "03",
        helpKicker: "打不开时",
        helpTitle: "常见错误与处理",
        thCase: "情况",
        thWhat: "原因",
        thEdit: "改地址",
        thRetry: "重试",
        thLater: "稍后再来",
        rows: [
            ["地址格式错误", "格式不支持，或混入空格符号。", [1, "改正重开"], [0, "没用"], [0, "没用"]],
            ["名称解析失败", "拼写有误、未设记录，或 IPNS 过期。", [1, "查拼写"], [1, "刚更新时"], [1, "等几分钟"]],
            ["站点暂不可读", "节点离线，或读取超时。", [0, "没用"], [1, "立即重试"], [1, "稍后再来"]],
            ["地区限制", "当前地区暂未开放。", [0, "没用"], [1, "换网络后"], [0, "没用"]],
        ],
        footColNav: "导航",
        footColLive: "真实入口",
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
        navHelp: "If it fails",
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
        eqTitle: "How it maps",
        eqReplay: "Replay",
        eqSr: "puremix.eth plus na.me gives the browser address puremix.ethna.me.",
        eqA: "ENS name",
        eqB: "Add gateway suffix",
        eqC: "Opens over HTTPS",
        eqIpnsA: "IPNS target",
        eqIpnsB: "Served under root path",
        eqIpnsC: "Path stays in address bar",
        routesNo: "01",
        routesKicker: "Routes",
        routesTitle: "Two live routes",
        aName: "Site subdomain",
        aText: "Dedicated HTTPS origin with full storage and Service Workers.",
        bName: "/ipns/ path",
        bText: "Keeps /ipns/puremix.eth in the address bar as you browse. Pages are sandboxed.",
        barShows: "Address bar",
        accepts: "Accepts",
        aBar: "puremix.ethna.me/…",
        aAccepts: "Single-label .eth",
        bBar: "ethna.me/ipns/puremix.eth/…",
        bAccepts: "Multi-level .eth & IPNS",
        native: "Native IPNS: ",
        howNo: "02",
        howKicker: "Resolution",
        howTitle: "Three steps to a page",
        s1Tag: "01 · ENS",
        s1Sub: "dns.ethna.me",
        s2Tag: "02 · IPNS",
        s2Sub: "Latest CID",
        s3Tag: "03 · HTTPS",
        s3Sub: "200 OK",
        n1Title: "Name",
        n2Title: "Pointer",
        n3Title: "Files",
        n4Title: "Browser",
        s1Link: "Inspect live _dnslink.puremix.eth query",
        dnsHide: "Hide result",
        dnsLoading: "Querying dns.ethna.me…",
        dnsRefresh: "Refresh",
        dnsEmpty: "No DNSLink TXT record found for this name.",
        dnsError: "Lookup failed. Please try again.",
        dnsRecord: "Record",
        current: "CID",
        helpNo: "03",
        helpKicker: "If it fails",
        helpTitle: "Errors & next steps",
        thCase: "Case",
        thWhat: "Cause",
        thEdit: "Edit",
        thRetry: "Retry",
        thLater: "Later",
        rows: [
            ["Invalid address", "Unsupported format or stray characters.", [1, "Fix it"], [0, "No"], [0, "No"]],
            ["Name not resolved", "Typo, missing record, or expired IPNS.", [1, "Check name"], [1, "If updated"], [1, "Wait a bit"]],
            ["Site unreadable", "Nodes offline or timed out.", [0, "No"], [1, "Try again"], [1, "Come back"]],
            ["Region restricted", "Not available in this region yet.", [0, "No"], [1, "Switch net"], [0, "No"]],
        ],
        footColNav: "Page",
        footColLive: "Live routes",
        footColProto: "Protocol",
        footDns: "DNSLink query",
        footNative: "Native IPNS",
        top: "Back to top",
        footer: "Public ENS & IPNS gateway",
    },
};

function siteDestination(input) {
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
    if (singleLabel && !pathPrefix) {
        return new URL(`https://${singleLabel}.${gatewayDomain}${tail}`);
    }
    const sitePath = `/ipns/${isEns ? name.toLowerCase() : name}`;
    const target = new URL(`${origin}${sitePath}${tail}`);
    return target.pathname.startsWith(`${sitePath}/`) ? target : null;
}

function mark([ok, text]) {
    return `<span class="${ok ? "yes" : "no"}">${text}</span>`;
}

function markup(url, language, invalidInput) {
    const t = copy[language];
    const invalid = invalidInput !== null;
    const inputValue = invalid ? escapeHtml(invalidInput.slice(0, 2048)) : "";
    const home = `/?lang=${language}`;
    const labels = [t.thEdit, t.thRetry, t.thLater];

    const rows = t.rows.map(([name, what, ...cells]) => `<tr data-reveal>
                        <th scope="row">${name}</th>
                        <td class="what">${what}</td>
                        ${cells.map((cell, index) => `<td data-label="${labels[index]}">${mark(cell)}</td>`).join("")}
                    </tr>`).join("");

    return `<!doctype html>
<html lang="${t.lang}" id="top">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${escapeHtml(t.description)}">
    <meta name="theme-color" content="#eeede7">
    <title>${escapeHtml(t.title)}</title>
    ${invalid ? '<meta name="robots" content="noindex">' : indexMetadata(url, language, t)}
    <link rel="preload" href="${fontPath}" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="${stylePath}">
    ${iconLinks()}
    <script src="${scriptPath}?v=2" defer></script>
</head>
<body>
    <a class="skip" href="#main">${t.skip}</a>
    <header class="bar">
        <div class="wrap bar-inner">
            ${brandHtml(home)}
            <nav aria-label="${t.nav}">
                <a class="nav-section" href="#routes">${t.navRoutes}</a>
                <a class="nav-section" href="#how">${t.navHow}</a>
                <a class="nav-section" href="#help">${t.navHelp}</a>
                ${langSwitchHtml(language, "/?lang=zh", "/?lang=en")}
            </nav>
        </div>
    </header>

    <main id="main">
        <section class="wrap hero" aria-labelledby="page-title">
            <div class="hero-main">
                <h1 id="page-title">${t.h1Start}<span class="h1-key">${t.h1Key}</span></h1>
                <p class="hero-lead">${t.lead}</p>
                <form class="open" action="/" method="get" data-open>
                    <input type="hidden" name="lang" value="${language}">
                    <label class="field-label" for="site-address">${t.label}</label>
                    <div class="field${invalid ? " is-invalid" : ""}">
                        <input id="site-address" name="site" type="text" inputmode="url" enterkeyhint="go" maxlength="2048" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${t.placeholder}" value="${inputValue}" required${invalid ? ' aria-invalid="true" aria-describedby="address-error"' : ""}>
                        <button class="btn" type="submit">${t.open} <span class="btn-arrow" aria-hidden="true">→</span></button>
                    </div>
                    ${invalid ? `<p id="address-error" class="form-error" role="alert"><strong>${t.invalidTitle}</strong> ${t.invalid}</p>` : ""}
                    <p class="preview" data-preview data-ok="${t.willOpen}" data-bad="${t.cannotOpen}" data-hint="${escapeHtml(t.invalidHint)}" aria-live="polite">
                        <span class="preview-k" data-preview-k>${t.willOpen}</span>
                        <span class="preview-v" data-preview-v>https://puremix.eth<span class="na">na.me</span></span>
                    </p>
                </form>
                <p class="examples">${t.examples}
                    <a href="${exampleSite}">puremix.ethna.me</a>
                    <a href="${examplePath}">ethna.me/ipns/puremix.eth</a>
                </p>
            </div>

            <figure class="eq" data-eq
                data-ens-a="${escapeHtml(t.eqA)}"
                data-ens-b="${escapeHtml(t.eqB)}"
                data-ens-c="${escapeHtml(t.eqC)}"
                data-ipns-a="${escapeHtml(t.eqIpnsA)}"
                data-ipns-b="${escapeHtml(t.eqIpnsB)}"
                data-ipns-c="${escapeHtml(t.eqIpnsC)}">
                <figcaption class="eq-head">
                    <span>${t.eqTitle}</span>
                    <button class="eq-replay" type="button" data-replay hidden>${t.eqReplay} <span aria-hidden="true">↻</span></button>
                </figcaption>
                <p class="sr-only">${t.eqSr}</p>
                <div class="eq-body" aria-hidden="true">
                    <div class="eq-row eq-a">
                        <span class="eq-op"></span>
                        <code class="eq-v" data-eq-a>puremix.eth</code>
                        <p class="eq-note" data-eq-na>${t.eqA}</p>
                    </div>
                    <div class="eq-row eq-b">
                        <span class="eq-op">+</span>
                        <code class="eq-v" data-eq-b><span class="ghost">puremix.eth</span><span class="na">na.me</span></code>
                        <p class="eq-note" data-eq-nb>${t.eqB}</p>
                    </div>
                    <div class="eq-rule"></div>
                    <a class="eq-row eq-c" data-eq-link href="${exampleSite}" tabindex="-1">
                        <span class="eq-op">=</span>
                        <code class="eq-v" data-eq-c>puremix.eth<span class="na">na.me</span></code>
                        <p class="eq-note" data-eq-nc>${t.eqC}</p>
                    </a>
                </div>
            </figure>
        </section>

        <section class="sec" id="routes" aria-labelledby="routes-title">
            <div class="wrap sec-grid">
                <p class="sec-no"><span>${t.routesNo}</span> ${t.routesKicker}</p>
                <div class="sec-body">
                    <h2 id="routes-title">${t.routesTitle}</h2>
                    <ol class="routes">
                        <li class="route" data-reveal>
                            <span class="route-key" aria-hidden="true">A</span>
                            <div class="route-main">
                                <a class="route-url" href="${exampleSite}">puremix.ethna.me</a>
                                <h3>${t.aName}</h3>
                                <p>${t.aText}</p>
                            </div>
                            <dl class="route-meta">
                                <div><dt>${t.barShows}</dt><dd><code>${t.aBar}</code></dd></div>
                                <div><dt>${t.accepts}</dt><dd>${t.aAccepts}</dd></div>
                            </dl>
                        </li>
                        <li class="route" data-reveal>
                            <span class="route-key" aria-hidden="true">B</span>
                            <div class="route-main">
                                <a class="route-url" href="${examplePath}">ethna.me/ipns/puremix.eth</a>
                                <h3>${t.bName}</h3>
                                <p>${t.bText}</p>
                            </div>
                            <dl class="route-meta">
                                <div><dt>${t.barShows}</dt><dd><code>${t.bBar}</code></dd></div>
                                <div><dt>${t.accepts}</dt><dd>${t.bAccepts}</dd></div>
                            </dl>
                        </li>
                    </ol>
                    <p class="native">${t.native}<a href="${exampleIpns}"><code>ethna.me/ipns/${ipnsShort}</code></a></p>
                </div>
            </div>
        </section>

        <section class="sec" id="how" aria-labelledby="how-title">
            <div class="wrap sec-grid">
                <p class="sec-no"><span>${t.howNo}</span> ${t.howKicker}</p>
                <div class="sec-body">
                    <h2 id="how-title">${t.howTitle}</h2>
                    <figure class="diagram" data-reveal aria-label="${t.howTitle}">
                        <div class="diag-node">
                            <svg class="diag-ico" viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
                                <polygon points="14,3 22,14 14,25 6,14" stroke="currentColor" stroke-width="1.6"/>
                                <path d="M6 14h16" stroke="currentColor" stroke-width="1.3"/>
                            </svg>
                            <span class="diag-k">${t.n1Title}</span>
                            <code class="diag-v">puremix.eth</code>
                        </div>

                        <div class="diag-edge" aria-hidden="true">
                            <span class="diag-step">${t.s1Tag}</span>
                            <div class="diag-line"><span class="diag-dot"></span></div>
                            <span class="diag-sub">${t.s1Sub}</span>
                        </div>

                        <div class="diag-node">
                            <svg class="diag-ico" viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
                                <circle cx="9" cy="14" r="3.5" stroke="currentColor" stroke-width="1.6"/>
                                <circle cx="20" cy="9" r="2.5" stroke="currentColor" stroke-width="1.5"/>
                                <circle cx="20" cy="19" r="2.5" stroke="currentColor" stroke-width="1.5"/>
                                <path d="M12.2 12.6l5.4-2.5M12.2 15.4l5.4 2.5" stroke="currentColor" stroke-width="1.4"/>
                            </svg>
                            <span class="diag-k">${t.n2Title}</span>
                            <code class="diag-v">/ipns/k51q…</code>
                        </div>

                        <div class="diag-edge" aria-hidden="true">
                            <span class="diag-step">${t.s2Tag}</span>
                            <div class="diag-line"><span class="diag-dot"></span></div>
                            <span class="diag-sub">${t.s2Sub}</span>
                        </div>

                        <div class="diag-node">
                            <svg class="diag-ico" viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
                                <polygon points="14,4 23,9 23,19 14,24 5,19 5,9" stroke="currentColor" stroke-width="1.6"/>
                                <path d="M5 9l9 5 9-5M14 14v10" stroke="currentColor" stroke-width="1.3"/>
                            </svg>
                            <span class="diag-k">${t.n3Title}</span>
                            <code class="diag-v">/ipfs/&lt;${t.current}&gt;</code>
                        </div>

                        <div class="diag-edge" aria-hidden="true">
                            <span class="diag-step">${t.s3Tag}</span>
                            <div class="diag-line"><span class="diag-dot"></span></div>
                            <span class="diag-sub">${t.s3Sub}</span>
                        </div>

                        <a class="diag-node diag-end" href="${exampleSite}">
                            <svg class="diag-ico" viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
                                <rect x="4" y="6" width="20" height="16" stroke="currentColor" stroke-width="1.6"/>
                                <path d="M4 11h20" stroke="currentColor" stroke-width="1.4"/>
                                <rect x="7" y="8" width="2" height="1.5" fill="currentColor"/>
                            </svg>
                            <span class="diag-k">${t.n4Title}</span>
                            <code class="diag-v">puremix.eth<span class="na-inv">na.me</span></code>
                        </a>
                    </figure>
                    <div class="diag-foot">
                        <a class="dns-trigger" href="${dnslinkQuery}" data-dns-trigger data-name="puremix.eth" data-open-label="${escapeHtml(t.s1Link)}" data-close-label="${escapeHtml(t.dnsHide)}" aria-expanded="false" aria-controls="dnslink-panel">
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
            </div>
        </section>

        <section class="sec" id="help" aria-labelledby="help-title">
            <div class="wrap sec-grid">
                <p class="sec-no"><span>${t.helpNo}</span> ${t.helpKicker}</p>
                <div class="sec-body">
                    <h2 id="help-title">${t.helpTitle}</h2>
                    <table class="matrix">
                        <thead>
                            <tr><th scope="col">${t.thCase}</th><th scope="col">${t.thWhat}</th><th scope="col">${t.thEdit}</th><th scope="col">${t.thRetry}</th><th scope="col">${t.thLater}</th></tr>
                        </thead>
                        <tbody>
                    ${rows}
                        </tbody>
                    </table>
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
                        <li><a href="#help">${t.navHelp}</a></li>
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
            const assetHeaders = { ...headers, "Content-Type": asset.type, "Cache-Control": "public, max-age=3600" };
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
