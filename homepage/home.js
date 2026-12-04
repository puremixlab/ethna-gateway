// Live address preview, debounced screen-reader announcements, one-shot scroll reveals,
// inline DNSLink lookup, and a lazy-mounted halftone dot-matrix footer canvas.
// The form and page work cleanly without this script.
const singleEnsName = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.eth$/i;
const ensName = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*)\.eth$/i;
const ipnsName = /^[A-Za-z0-9]{2,128}$/;
const maxEnsNameLength = 244;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function destination(input) {
    const value = input.trim();
    if (!value || value.length > 2048 || /[\u0000-\u0020\u007f\\]/u.test(value)) {
        return null;
    }
    const prefix = /^(?:ipns:\/\/|\/ipns\/|https:\/\/ethna\.me\/ipns\/)/i.exec(value);
    const [, name, suffix = ""] = /^([^/?#]+)([/?#].*)?$/.exec(value.slice(prefix ? prefix[0].length : 0)) || [];
    if (!name) {
        return null;
    }
    const isEns = name.length <= maxEnsNameLength && ensName.test(name);
    const singleLabel = (name.match(singleEnsName) || [])[1];
    if (!isEns && (!ipnsName.test(name) || (!prefix && name.length < 32))) {
        return null;
    }
    const tail = suffix.startsWith("/") ? suffix : `/${suffix}`;
    if (/(^|\/)\.\.?(\/|$)/.test(tail.split(/[?#]/)[0])) {
        return null;
    }
    if (singleLabel && !prefix) {
        const clean = singleLabel.toLowerCase();
        return {
            mode: "ens",
            name: `${clean}.eth`,
            ensName: `${clean}.eth`,
            before: `https://${clean}.eth`,
            na: "na.me",
            after: tail,
            href: `https://${clean}.ethna.me${tail}`,
        };
    }
    const targetName = isEns ? name.toLowerCase() : name;
    const shortName = targetName.length > 20 ? `${targetName.slice(0, 8)}…${targetName.slice(-7)}` : targetName;
    return {
        mode: "ipns",
        name: shortName,
        ensName: isEns ? targetName : null,
        before: `https://ethna.me/ipns/${targetName}`,
        na: "",
        after: tail,
        href: `https://ethna.me/ipns/${targetName}${tail}`,
    };
}

// 1. Live address preview + interactive equation sync + debounced SR announcement + DNSLink sync
const preview = document.querySelector("[data-preview]");
const previewLive = document.querySelector("[data-preview-live]");
const input = document.getElementById("site-address");
const eq = document.querySelector("[data-eq]");
const eqA = eq?.querySelector("[data-eq-a]");
const eqB = eq?.querySelector("[data-eq-b]");
const eqC = eq?.querySelector("[data-eq-c]");
const eqLink = eq?.querySelector("[data-eq-link]");
const eqNa = eq?.querySelector("[data-eq-na]");
const eqNb = eq?.querySelector("[data-eq-nb]");
const eqNc = eq?.querySelector("[data-eq-nc]");
const dnsTrigger = document.querySelector("[data-dns-trigger]");
const dnsPanel = document.querySelector("[data-dns-panel]");
const dnsLabel = dnsTrigger?.querySelector("[data-dns-label]");

function syncEquation(target, animate) {
    if (!eq || !eqA || !eqB || !eqC || !eqLink) {
        return;
    }
    if (!target) {
        const typed = input?.value.trim() || "";
        const shortTyped = typed.length > 20 ? `${typed.slice(0, 8)}…${typed.slice(-7)}` : typed;
        eq.classList.add("is-invalid");
        eqA.textContent = shortTyped || "…";
        eqB.textContent = "?";
        eqC.textContent = "?";
        eqLink.removeAttribute("href");
        return;
    }
    eq.classList.remove("is-invalid");
    const naSpan = (text) => {
        const el = document.createElement("span");
        el.className = "na";
        el.textContent = text;
        return el;
    };
    const ghostSpan = (text) => {
        const el = document.createElement("span");
        el.className = "ghost";
        el.textContent = text;
        return el;
    };

    if (target.mode === "ens") {
        eqA.textContent = target.name;
        eqB.replaceChildren(ghostSpan(target.name), naSpan("na.me"));
        eqC.replaceChildren(target.name.slice(0, -3), naSpan("ethna.me"));
        eqNa.textContent = eq.dataset.ensA;
        eqNb.textContent = eq.dataset.ensB;
        eqNc.textContent = eq.dataset.ensC;
    } else {
        eqA.textContent = target.name;
        eqB.replaceChildren(naSpan("ethna.me/ipns/"));
        eqC.replaceChildren(naSpan("ethna.me/ipns/"), target.name);
        eqNa.textContent = eq.dataset.ipnsA;
        eqNb.textContent = eq.dataset.ipnsB;
        eqNc.textContent = eq.dataset.ipnsC;
    }
    eqLink.href = target.href;

    if (animate && !reduced.matches) {
        eq.classList.remove("is-sync");
        void eq.offsetWidth;
        eq.classList.add("is-sync");
    }
}

if (preview && input) {
    const key = preview.querySelector("[data-preview-k]");
    const value = preview.querySelector("[data-preview-v]");
    const field = input.closest(".field");
    let lastEqKey = "";
    let liveTimer = 0;

    const announceLive = (text) => {
        if (!previewLive) {
            return;
        }
        clearTimeout(liveTimer);
        liveTimer = setTimeout(() => {
            previewLive.textContent = text;
        }, 400);
    };

    const syncDnsTrigger = (ens) => {
        if (!dnsTrigger || !ens) {
            return;
        }
        dnsTrigger.dataset.name = ens;
        dnsTrigger.href = `https://dns.ethna.me/dns-query?name=_dnslink.${encodeURIComponent(ens)}&type=TXT`;
        const tpl = dnsTrigger.dataset.openTpl;
        if (tpl) {
            dnsTrigger.dataset.openLabel = tpl.replace("{name}", ens);
            if (dnsTrigger.getAttribute("aria-expanded") !== "true" && dnsLabel) {
                dnsLabel.textContent = dnsTrigger.dataset.openLabel;
            }
        }
    };

    const render = (fromInput) => {
        const typed = input.value.trim();
        const target = destination(typed || "puremix.eth");
        preview.classList.toggle("is-bad", !target);
        if (target) {
            key.textContent = preview.dataset.ok;
            const na = document.createElement("span");
            na.className = "na";
            na.textContent = target.na;
            const displayTail = target.after.replace(/^([^?#]*)\/(?=[?#]|$)/, "$1");
            value.replaceChildren(target.before, na, displayTail);
            const eqKey = `${target.mode}:${target.name}`;
            if (eqKey !== lastEqKey) {
                lastEqKey = eqKey;
                syncEquation(target, fromInput);
            }
            if (target.ensName) {
                syncDnsTrigger(target.ensName);
            }
            if (fromInput) {
                announceLive(`${preview.dataset.ok} ${target.before}${target.na}${displayTail}`);
            }
        } else {
            key.textContent = preview.dataset.bad;
            value.textContent = preview.dataset.hint;
            lastEqKey = "";
            syncEquation(null, false);
            if (fromInput) {
                announceLive(`${preview.dataset.bad} ${preview.dataset.hint}`);
            }
        }
    };
    input.addEventListener("input", () => {
        field?.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
        render(true);
    });
    for (const fillLink of document.querySelectorAll(".examples [data-fill]")) {
        fillLink.addEventListener("click", (event) => {
            event.preventDefault();
            input.value = fillLink.dataset.fill;
            field?.classList.remove("is-invalid");
            input.removeAttribute("aria-invalid");
            render(true);
            input.focus();
        });
    }
    render(false);
}

// 1b. Equation entrance & replay
const replay = document.querySelector("[data-replay]");
if (eq) {
    const play = () => {
        eq.classList.remove("is-in", "is-sync");
        void eq.offsetWidth;
        eq.classList.add("is-in");
    };
    if (reduced.matches || !("IntersectionObserver" in window)) {
        eq.classList.add("is-in");
    } else {
        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                play();
                observer.disconnect();
            }
        }, { threshold: 0.45 });
        observer.observe(eq);
    }
    if (replay) {
        replay.hidden = reduced.matches;
        replay.addEventListener("click", play);
    }
}

// 2. One-shot Scroll Reveal + Stagger (never hide elements already in view)
const reveals = document.querySelectorAll("[data-reveal]");
if (reveals.length && "IntersectionObserver" in window) {
    const pending = [];
    const cutoff = window.innerHeight * 0.95;
    for (const el of reveals) {
        if (el.getBoundingClientRect().top < cutoff) {
            el.classList.add("is-shown");
        } else {
            pending.push(el);
        }
    }
    if (pending.length) {
        document.documentElement.classList.add("has-motion");
        const revealObserver = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-shown");
                    revealObserver.unobserve(entry.target);
                }
            }
        }, { threshold: 0.28 });
        for (const el of pending) {
            revealObserver.observe(el);
        }
    }
}

// 2b. Live palette switcher (with localStorage persistence)
const palButtons = document.querySelectorAll("[data-palette]");
if (palButtons.length) {
    const applyPalette = (name) => {
        if (!name || name === "mint") {
            document.documentElement.removeAttribute("data-palette");
        } else {
            document.documentElement.setAttribute("data-palette", name);
        }
        for (const b of palButtons) {
            const active = b.dataset.palette === (name || "mint");
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
        }
    };
    try {
        const saved = localStorage.getItem("ethna-palette");
        if (saved) {
            applyPalette(saved);
        }
    } catch {}
    for (const btn of palButtons) {
        btn.addEventListener("click", () => {
            const name = btn.dataset.palette;
            applyPalette(name);
            try {
                localStorage.setItem("ethna-palette", name);
            } catch {}
        });
    }
}

// 3. Inline live DNSLink lookup (stays in-page right below section 02 diagram)
if (dnsTrigger && dnsPanel) {
    let loadedName = "";
    let busy = false;

    const showLoading = () => {
        const status = document.createElement("p");
        status.className = "dns-status";
        const dot = document.createElement("span");
        dot.className = "dns-pulse";
        dot.setAttribute("aria-hidden", "true");
        status.append(dot, document.createTextNode(dnsPanel.dataset.loading));
        dnsPanel.replaceChildren(status);
    };

    const showError = (message) => {
        const wrap = document.createElement("div");
        wrap.className = "dns-meta";
        const err = document.createElement("span");
        err.className = "dns-status is-err";
        err.textContent = message;
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "dns-refresh";
        retry.textContent = `${dnsPanel.dataset.refresh} ↻`;
        retry.addEventListener("click", () => runLookup());
        wrap.append(err, retry);
        dnsPanel.replaceChildren(wrap);
    };

    const showResult = (data) => {
        const meta = document.createElement("div");
        meta.className = "dns-meta";

        const left = document.createElement("span");
        left.textContent = `TXT · ${data.query}`;

        const right = document.createElement("span");
        right.className = "dns-meta-right";
        const stats = [
            data.ttl != null ? `TTL ${data.ttl}s` : null,
            data.ms != null ? `${data.ms}ms` : null,
            data.source || null,
        ].filter(Boolean).join(" · ");
        if (stats) {
            const statSpan = document.createElement("span");
            statSpan.textContent = stats;
            right.append(statSpan);
        }
        const refresh = document.createElement("button");
        refresh.type = "button";
        refresh.className = "dns-refresh";
        refresh.textContent = `${dnsPanel.dataset.refresh} ↻`;
        refresh.addEventListener("click", () => runLookup(refresh));
        right.append(refresh);

        meta.append(left, right);

        const record = document.createElement("p");
        record.className = "dns-record";
        const value = String(data.record || "");
        if (value.startsWith("dnslink=")) {
            const prefix = document.createElement("span");
            prefix.className = "dns-prefix";
            prefix.textContent = "dnslink=";
            const target = value.slice(8);
            if (target.startsWith("/ipns/")) {
                const link = document.createElement("a");
                link.className = "dns-value";
                link.href = `https://ethna.me${target.endsWith("/") ? target : `${target}/`}`;
                link.textContent = target;
                record.append(prefix, link);
            } else {
                const val = document.createElement("span");
                val.className = "dns-value";
                val.textContent = target;
                record.append(prefix, val);
            }
        } else {
            record.textContent = value;
        }

        dnsPanel.replaceChildren(meta, record);
    };

    const runLookup = async (button) => {
        if (busy) {
            return;
        }
        busy = true;
        if (button) {
            button.disabled = true;
        } else {
            showLoading();
        }
        try {
            const name = dnsTrigger.dataset.name || "puremix.eth";
            const res = await fetch(`/_api/dnslink?name=${encodeURIComponent(name)}`, {
                headers: { Accept: "application/json" },
            });
            const data = await res.json();
            if (!res.ok) {
                showError(dnsPanel.dataset.error);
            } else if (!data.ok || !data.record) {
                showError(dnsPanel.dataset.empty);
            } else {
                loadedName = name;
                showResult(data);
            }
        } catch {
            showError(dnsPanel.dataset.error);
        } finally {
            busy = false;
            if (button) {
                button.disabled = false;
            }
        }
    };

    dnsTrigger.addEventListener("click", (event) => {
        event.preventDefault();
        const expanded = dnsTrigger.getAttribute("aria-expanded") === "true";
        if (expanded) {
            dnsTrigger.setAttribute("aria-expanded", "false");
            if (dnsLabel) {
                dnsLabel.textContent = dnsTrigger.dataset.openLabel;
            }
            dnsPanel.hidden = true;
        } else {
            dnsTrigger.setAttribute("aria-expanded", "true");
            if (dnsLabel) {
                dnsLabel.textContent = dnsTrigger.dataset.closeLabel;
            }
            dnsPanel.hidden = false;
            if (loadedName !== (dnsTrigger.dataset.name || "puremix.eth")) {
                runLookup();
            }
        }
    });
}

// 5. Lazy-mounted halftone dot-matrix footer scene (vermilion/ink)
const scene = document.querySelector("[data-foot-scene]");
if (scene) {
    let mounted = false;
    const dark = matchMedia("(prefers-color-scheme: dark)");
    const mountScene = () => {
        if (mounted) {
            return;
        }
        mounted = true;
        const canvas = document.createElement("canvas");
        canvas.setAttribute("aria-hidden", "true");
        scene.prepend(canvas);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
            return;
        }
        const offscreen = document.createElement("canvas");
        const offCtx = offscreen.getContext("2d");

        let width = 0;
        let height = 0;
        let dpr = 1;
        let visible = true;
        let raf = 0;
        let resizeRaf = 0;
        let pointerX = 0.5;
        let pointerY = 0.5;
        let smoothX = 0.5;
        let smoothY = 0.5;
        let gridDots = [];
        let twinkleDots = [];
        const pulses = [];
        const streaks = [];

        // Deterministic hash for stable dot-matrix clusters
        const hash = (x, y) => {
            const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
            return n - Math.floor(n);
        };

        const palette = () => (dark.matches
            ? { ink: "236, 235, 228", accent: "232, 106, 66" }
            : { ink: "18, 18, 17", accent: "200, 75, 36" });

        const renderBackdrop = () => {
            if (!offCtx || !width || !height) {
                return;
            }
            const { ink } = palette();
            offscreen.width = Math.floor(width * dpr);
            offscreen.height = Math.floor(height * dpr);
            offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            offCtx.clearRect(0, 0, width, height);

            const step = width < 520 ? 14 : 16;
            const arcX = width * 0.16;
            const arcY = height * 0.42;
            const arcR = Math.min(width, height) * 0.34;
            const ringX = width * 0.82;
            const ringY = height * 0.86;
            const ringR = Math.min(width, height) * 0.42;

            gridDots = [];
            twinkleDots = [];

            for (let gx = step * 0.5; gx < width; gx += step) {
                for (let gy = step * 0.5; gy < height; gy += step) {
                    const seed = hash(Math.floor(gx / step), Math.floor(gy / step));
                    let r = 0;

                    // Left orbital crescent (ENS / gateway arc)
                    const dArc = Math.hypot(gx - arcX, gy - arcY);
                    const dArcCut = Math.hypot(gx - (arcX + arcR * 0.42), gy - (arcY - arcR * 0.08));
                    if (dArc < arcR && dArcCut > arcR * 0.84) {
                        r = Math.max(r, 1.3 + (1 - dArc / arcR) * 1.4);
                    }

                    // Bottom-right ringed node mesh
                    const dRing = Math.hypot(gx - ringX, gy - ringY);
                    if (dRing < ringR * 0.58) {
                        r = Math.max(r, 1.2 + (1 - dRing / (ringR * 0.58)) * 1.6);
                    }
                    const elx = (gx - ringX) * 0.88 + (gy - ringY) * 0.36;
                    const ely = -(gx - ringX) * 0.36 + (gy - ringY) * 0.88;
                    const dOrbit = Math.hypot(elx * 0.55, ely * 2.1);
                    if (Math.abs(dOrbit - ringR * 0.62) < 9) {
                        r = Math.max(r, 1.45);
                    }

                    gridDots.push({ x: gx, y: gy });
                    if (seed > 0.915) {
                        twinkleDots.push({ x: gx, y: gy, seed });
                    }
                    if (r > 0.35) {
                        offCtx.fillStyle = `rgba(${ink}, ${(0.14 + Math.min(r, 2.8) * 0.1).toFixed(3)})`;
                        offCtx.beginPath();
                        offCtx.arc(gx, gy, r, 0, Math.PI * 2);
                        offCtx.fill();
                    }
                }
            }
        };

        const resize = () => {
            const rect = scene.getBoundingClientRect();
            width = Math.max(1, Math.floor(rect.width));
            height = Math.max(1, Math.floor(rect.height));
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            renderBackdrop();
        };

        const draw = (now) => {
            const t = now * 0.001;
            smoothX += (pointerX - smoothX) * 0.09;
            smoothY += (pointerY - smoothY) * 0.09;
            const { ink, accent } = palette();

            ctx.clearRect(0, 0, width, height);
            ctx.drawImage(offscreen, 0, 0, width, height);

            const cx = width * 0.5;
            const cy = height * 0.5;

            // Twinkling peer clusters
            for (let i = 0; i < twinkleDots.length; i++) {
                const d = twinkleDots[i];
                const twinkle = reduced.matches ? 0.8 : 0.45 + 0.55 * Math.sin(t * (1.2 + d.seed * 2) + d.seed * 20);
                const r = 0.9 + twinkle * 1.3;
                ctx.fillStyle = `rgba(${ink}, ${(0.14 + Math.min(r, 2.8) * 0.1).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
                ctx.fill();
            }

            // Click pulse waves turn halftone dots vermilion as the ring passes
            for (let i = pulses.length - 1; i >= 0; i--) {
                const p = pulses[i];
                const age = (now - p.start) * 0.001;
                if (age > 1.6) {
                    pulses.splice(i, 1);
                    continue;
                }
                const radius = age * 290;
                const bound = radius + 28;
                for (let j = 0; j < gridDots.length; j++) {
                    const d = gridDots[j];
                    if (Math.abs(d.x - p.x) > bound || Math.abs(d.y - p.y) > bound) {
                        continue;
                    }
                    const dist = Math.abs(Math.hypot(d.x - p.x, d.y - p.y) - radius);
                    if (dist < 26) {
                        const strength = (1 - dist / 26) * (1 - age / 1.6);
                        if (strength > 0.12) {
                            ctx.fillStyle = `rgba(${accent}, ${(0.24 + strength * 0.5).toFixed(3)})`;
                            ctx.beginPath();
                            ctx.arc(d.x, d.y, 1.2 + strength * 2.4, 0, Math.PI * 2);
                            ctx.fill();
                        }
                    }
                }
            }

            // Diagonal signal streaks on click
            for (let i = streaks.length - 1; i >= 0; i--) {
                const s = streaks[i];
                const age = (now - s.start) * 0.001;
                if (age > 0.75) {
                    streaks.splice(i, 1);
                    continue;
                }
                const p = age / 0.75;
                const x1 = s.x + s.vx * age;
                const y1 = s.y + s.vy * age;
                ctx.strokeStyle = `rgba(${accent}, ${(1 - p) * 0.7})`;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x1 - s.vx * 0.09, y1 - s.vy * 0.09);
                ctx.stroke();
            }

            // Center interactive gateway beacon (understated ink frame + warm vermilion core)
            const tiltX = (smoothX - 0.5) * 18;
            const tiltY = (smoothY - 0.5) * 12;
            const bob = reduced.matches ? 0 : Math.sin(t * 1.9) * 4;
            const bx = cx + tiltX;
            const by = cy + tiltY + bob;

            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate((smoothX - 0.5) * 0.24);

            // Outer portal bracket frame
            ctx.strokeStyle = `rgba(${ink}, 0.72)`;
            ctx.lineWidth = 1.75;
            ctx.strokeRect(-20, -20, 40, 40);

            // Warm vermilion core
            ctx.fillStyle = `rgba(${accent}, 0.85)`;
            ctx.fillRect(-5, -5, 10, 10);

            // Subtle orbiting ink sparks
            const sparks = [
                [-32, -13, 0],
                [30, -17, 2.1],
                [28, 20, 4.2],
                [-28, 18, 5.4],
            ];
            for (const [sx, sy, phase] of sparks) {
                const alpha = reduced.matches ? 0.35 : 0.14 + 0.36 * Math.abs(Math.sin(t * 2.2 + phase));
                ctx.fillStyle = `rgba(${ink}, ${alpha.toFixed(3)})`;
                ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
            }
            ctx.restore();
        };

        const loop = (now) => {
            if (!visible || document.hidden) {
                raf = 0;
                return;
            }
            draw(now);
            raf = requestAnimationFrame(loop);
        };

        const start = () => {
            if (reduced.matches) {
                draw(performance.now());
                return;
            }
            if (!raf && visible && !document.hidden) {
                raf = requestAnimationFrame(loop);
            }
        };

        resize();
        const scheduleResize = () => {
            if (resizeRaf) {
                return;
            }
            resizeRaf = requestAnimationFrame(() => {
                resizeRaf = 0;
                resize();
                if (reduced.matches) {
                    draw(performance.now());
                }
            });
        };
        if ("ResizeObserver" in window) {
            new ResizeObserver(scheduleResize).observe(scene);
        } else {
            window.addEventListener("resize", scheduleResize);
        }
        dark.addEventListener("change", () => {
            renderBackdrop();
            if (reduced.matches) {
                draw(performance.now());
            }
        });
        document.addEventListener("visibilitychange", () => {
            if (!document.hidden && visible) {
                start();
            }
        });

        scene.addEventListener("pointermove", (event) => {
            const rect = scene.getBoundingClientRect();
            pointerX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
            pointerY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
            if (reduced.matches) {
                draw(performance.now());
            }
        });

        scene.addEventListener("click", (event) => {
            const rect = scene.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const now = performance.now();
            pulses.push({ x, y, start: now });
            streaks.push({ x, y, vx: 380, vy: -190, start: now });
            if (reduced.matches) {
                draw(now);
            } else {
                start();
            }
        });

        if ("IntersectionObserver" in window) {
            const visObserver = new IntersectionObserver((entries) => {
                visible = entries.some((entry) => entry.isIntersecting);
                if (visible) {
                    start();
                }
            }, { threshold: 0.01 });
            visObserver.observe(scene);
        } else {
            start();
        }
    };

    if ("IntersectionObserver" in window) {
        const mountObserver = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                mountScene();
                mountObserver.disconnect();
            }
        }, { rootMargin: "120px" });
        mountObserver.observe(scene);
    } else {
        mountScene();
    }
}
