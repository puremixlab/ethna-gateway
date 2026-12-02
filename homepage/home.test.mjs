import assert from "node:assert/strict";
import { test } from "node:test";
import { createHomepage, lookupDnslink } from "./home.mjs";
import { classifyGatewayError, renderErrorPage } from "./error-page.mjs";
import { routeIpnsPath } from "../ipns-route.mjs";

const serve = createHomepage("body {}", "/* home */", new Uint8Array([1, 2, 3]));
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
    assert.match(html, /href="https:\/\/puremix\.ethna\.me\//);
    assert.match(html, /href="https:\/\/ethna\.me\/ipns\/puremix\.eth\//);
    assert.match(html, /保留 \/ipns\/puremix\.eth\/ 路径/);

    const english = request("/?lang=en", { headers: { "Accept-Language": "zh" } });
    assert.equal(english.headers.get("Content-Language"), "en");
    assert.match(await english.text(), /Public gateway for <span class="h1-key">ENS & IPNS<\/span>/);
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
        assert.doesNotMatch(body, /<b>example<\/b>/);
    }
});

test("serves only the homepage and its v4 assets", async () => {
    assert.equal(request("/ipns/puremix.eth/"), null);
    assert.equal(request("/_ethna/unknown.js"), null);
    assert.equal(request("/", { method: "POST" }).status, 405);
    assert.equal(request("/_ethna/v4/home.css").headers.get("Content-Type"), "text/css; charset=utf-8");
    assert.equal(request("/_ethna/v4/home.js").headers.get("Content-Type"), "text/javascript; charset=utf-8");
    const font = request("/_ethna/v4/bricolage.woff2");
    assert.equal(font.headers.get("Content-Type"), "font/woff2");
    assert.equal(font.headers.get("Access-Control-Allow-Origin"), "*");
    assert.deepEqual(new Uint8Array(await font.arrayBuffer()), new Uint8Array([1, 2, 3]));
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
