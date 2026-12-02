import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createHomepage, lookupDnslink } from "./home.mjs";
import { classifyGatewayError, renderErrorPage } from "./error-page.mjs";
import { routeIpnsPath } from "../ipns-route.mjs";
import { assetVersion, logoPath, shareImagePath } from "./theme.mjs";

const readBrand = (name) => readFileSync(new URL("./brand/" + name, import.meta.url));
const brand = {
    logo: readBrand("logo.svg").toString("utf8"),
    favicon: readBrand("favicon.png"),
    ico: readBrand("favicon.ico"),
    apple: readBrand("apple-touch-icon.png"),
    social: readBrand("social.png"),
};
const serve = createHomepage("body {}", "/* home */", new Uint8Array([1, 2, 3]), brand);
const ipns = "k51qzi5uqu5dibskauhaqkm0kc5esm5p4v5nu7xvy9zfjnybyqydc73qi5g16w";

function request(path, options) {
    const url = new URL(path, "https://ethna.me");
    return serve(new Request(url, options), url);
}

test("serves both localized homepages and accepts HEAD", async () => {
    const chinese = request("/", { headers: { "Accept-Language": "zh-CN,zh;q=0.9" } });
    assert.equal(chinese.status, 200);
    assert.equal(chinese.headers.get("Content-Language"), "zh-CN");
    const html = await chinese.text();
    assert.match(html, /ENS 与 IPNS 的<span class="h1-key">公共网关<\/span>/);
    assert.match(html, /puremix\.eth 加上 na\.me，得到浏览器地址 puremix\.ethna\.me/);
    assert.match(html, /href="https:\/\/puremix\.ethna\.me\/">puremix\.ethna\.me<\/a>/);
    assert.match(html, /href="https:\/\/ethna\.me\/ipns\/puremix\.eth\/">ethna\.me\/ipns\/puremix\.eth<\/a>/);
    assert.match(html, /保留 \/ipns\/puremix\.eth 路径/);

    const english = request("/?lang=en", { headers: { "Accept-Language": "zh" } });
    assert.equal(english.headers.get("Content-Language"), "en");
    const englishHtml = await english.text();
    assert.match(englishHtml, /Public gateway for <span class="h1-key">ENS & IPNS<\/span>/);
    assert.match(englishHtml, /Keeps \/ipns\/puremix\.eth in the address bar/);
    assert.equal(request("/", { method: "HEAD" }).body, null);
});

test("converts ENS and IPNS addresses into gateway URLs", () => {
    const inputs = [
        ["Puremix.ETH", "https://puremix.ethna.me/"],
        ["puremix.eth/post/?a=b#notes", "https://puremix.ethna.me/post/?a=b#notes"],
        ["/ipns/puremix.eth/", "https://ethna.me/ipns/puremix.eth/"],
        ["https://ethna.me/ipns/puremix.eth/post/", "https://ethna.me/ipns/puremix.eth/post/"],
        [ipns, "https://ethna.me/ipns/" + ipns + "/"],
        ["ipns://" + ipns + "/post/", "https://ethna.me/ipns/" + ipns + "/post/"],
    ];
    for (const [input, destination] of inputs) {
        const response = request("/?site=" + encodeURIComponent(input));
        assert.equal(response.status, 303, input);
        assert.equal(response.headers.get("Location"), destination);
    }
});

test("shows a safe error instead of navigating to an invalid destination", async () => {
    for (const input of ["", "https://example.org/", "/ipns/puremix.eth/../..", '"><b>example</b>']) {
        const response = request("/?site=" + encodeURIComponent(input));
        assert.equal(response.status, 400, input);
        assert.equal(response.headers.get("Location"), null);
        const body = await response.text();
        assert.match(body, /aria-invalid="true"/);
        assert.match(body, /<meta name="robots" content="noindex">/);
        assert.doesNotMatch(body, /<b>example<\/b>/);
    }
});

test("serves only the homepage and its current assets", async () => {
    assert.equal(request("/ipns/puremix.eth/"), null);
    assert.equal(request("/_ethna/unknown.js"), null);
    assert.equal(request("/", { method: "POST" }).status, 405);
    assert.equal(request(`/_ethna/${assetVersion}/home.css`).headers.get("Content-Type"), "text/css; charset=utf-8");
    assert.equal(request(`/_ethna/${assetVersion}/home.js`).headers.get("Content-Type"), "text/javascript; charset=utf-8");
    const font = request(`/_ethna/${assetVersion}/bricolage.woff2`);
    assert.equal(font.headers.get("Content-Type"), "font/woff2");
    assert.equal(font.headers.get("Access-Control-Allow-Origin"), "*");
    assert.deepEqual(new Uint8Array(await font.arrayBuffer()), new Uint8Array([1, 2, 3]));
});

test("declares locale canonicals, a site name, and a public share image", async () => {
    for (const [path, canonical, ogLocale] of [
        ["/?utm_source=demo", "https://ethna.me/", "en_US"],
        ["/?lang=en", "https://ethna.me/?lang=en", "en_US"],
        ["/?lang=zh&utm_source=demo", "https://ethna.me/?lang=zh", "zh_CN"],
    ]) {
        const html = await request(path).text();
        assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`));
        assert.ok(html.includes(`<meta property="og:locale" content="${ogLocale}">`));
        assert.ok(html.includes(`<meta property="og:image" content="https://ethna.me${shareImagePath}">`));
        assert.ok(html.includes(`<img src="${logoPath}"`));
        assert.match(html, /rel="alternate" hreflang="zh-Hans" href="https:\/\/ethna\.me\/\?lang=zh"/);
        assert.match(html, /rel="alternate" hreflang="en" href="https:\/\/ethna\.me\/\?lang=en"/);
        assert.match(html, /rel="alternate" hreflang="x-default" href="https:\/\/ethna\.me\/"/);
        const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
        assert.equal(schema["@type"], "WebSite");
        assert.equal(schema.name, "ethna.me");
    }
});

test("serves the crawler resources and real icon and share assets", async () => {
    const robots = request("/robots.txt");
    assert.equal(robots.status, 200);
    assert.match(await robots.text(), /^Sitemap: https:\/\/ethna\.me\/sitemap\.xml$/m);
    const sitemap = request("/sitemap.xml");
    assert.match(sitemap.headers.get("Content-Type"), /^application\/xml/);
    const entries = Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
    assert.deepEqual(entries.sort(), ["https://ethna.me/", "https://ethna.me/?lang=en", "https://ethna.me/?lang=zh"]);
    assert.equal(request("/sitemap.xml", { method: "HEAD" }).body, null);
    for (const [path, content, mime] of [
        ["/favicon.png", brand.favicon, "image/png"],
        ["/favicon.ico", brand.ico, "image/x-icon"],
        ["/apple-touch-icon.png", brand.apple, "image/png"],
        [shareImagePath, brand.social, "image/png"],
    ]) {
        const res = request(path);
        assert.equal(res.headers.get("Content-Type"), mime);
        assert.deepEqual(Buffer.from(await res.arrayBuffer()), content);
    }
    const logo = request(logoPath);
    assert.equal(logo.headers.get("Content-Type"), "image/svg+xml");
    assert.equal(await logo.text(), brand.logo);
});

test("renders unified error pages for all four failure states in zh and en", async () => {
    const cases = [
        ["invalid-address", 400, /这个地址无法识别/, /This address can’t be recognized/],
        ["resolve-failed", 404, /没有找到这个名称的网站记录/, /No website record was found/],
        ["site-unreadable", 502, /站点暂时读不出来/, /This site can’t be read right now/],
        ["region-restricted", 403, /网关暂未对你所在的地区开放/, /This gateway isn’t available in your region yet/],
    ];
    for (const [kind, status, zhPattern, enPattern] of cases) {
        const url = new URL("https://ethna.me/ipns/bad.eth/");
        const zhRes = renderErrorPage(
            new Request(url, { headers: { Accept: "text/html", "Accept-Language": "zh-CN" } }),
            url,
            { kind, status, target: "bad.eth", prefill: "bad.eth" },
        );
        assert.equal(zhRes.status, status);
        assert.equal(zhRes.headers.get("Content-Language"), "zh-CN");
        const zhBody = await zhRes.text();
        assert.match(zhBody, zhPattern);
        assert.match(zhBody, /rel="icon" href="https:\/\/ethna\.me\/favicon\.png"/);

        const enUrl = new URL("https://ethna.me/ipns/bad.eth/?lang=en");
        const enRes = renderErrorPage(
            new Request(enUrl, { headers: { Accept: "text/html", "Accept-Language": "zh-CN" } }),
            enUrl,
            { kind, status, target: "bad.eth", prefill: "bad.eth" },
        );
        assert.equal(enRes.headers.get("Content-Language"), "en");
        const enBody = await enRes.text();
        assert.match(enBody, enPattern);
    }
});

test("keeps a successful root IPNS mirror accessible with a noindex header", async (t) => {
    t.mock.method(globalThis, "fetch", async () => new Response("published file", {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    }));
    const url = new URL("https://ethna.me/ipns/puremix.eth/file.txt");
    const response = await routeIpnsPath(new Request(url), url, "test-token");
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("X-Robots-Tag"), "noindex");
    assert.equal(await response.text(), "published file");
});

test("classifies upstream gateway errors and returns unified HTML from routeIpnsPath", async () => {
    assert.equal(classifyGatewayError(500, "failed to resolve /ipns/missing.eth: no link named"), "resolve-failed");
    assert.equal(classifyGatewayError(400, "invalid path /ipns/!!!"), "invalid-address");
    assert.equal(classifyGatewayError(504, "gateway timeout"), "site-unreadable");

    const badUrl = new URL("https://ethna.me/ipns/bad!name/");
    const badRes = await routeIpnsPath(
        new Request(badUrl, { headers: { Accept: "text/html", "Accept-Language": "zh-CN" } }),
        badUrl,
        "test-token",
    );
    assert.equal(badRes.status, 400);
    assert.match(await badRes.text(), /这个地址无法识别/);

    const plainRes = await routeIpnsPath(
        new Request(badUrl, { headers: { Accept: "application/json", "Accept-Language": "zh-CN" } }),
        badUrl,
        "test-token",
    );
    assert.equal(plainRes.status, 400);
    assert.match(plainRes.headers.get("Content-Type"), /^text\/plain/);
});

test("validates inline DNSLink lookup requests safely", async () => {
    const badNameUrl = new URL("https://ethna.me/_api/dnslink?name=example.com");
    const badName = await lookupDnslink(new Request(badNameUrl), badNameUrl, "token");
    assert.equal(badName.status, 400);

    const postUrl = new URL("https://ethna.me/_api/dnslink?name=puremix.eth");
    const postRes = await lookupDnslink(new Request(postUrl, { method: "POST" }), postUrl, "token");
    assert.equal(postRes.status, 405);
});
