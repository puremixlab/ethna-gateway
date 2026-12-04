// Live address preview, interactive equation sync, one-shot scroll reveals,
// and a lazy-mounted halftone dot-matrix footer canvas.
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
        before: `https://ethna.me/ipns/${targetName}`,
        na: "",
        after: tail,
        href: `https://ethna.me/ipns/${targetName}${tail}`,
    };
}

// 1. Live address preview + interactive equation sync
const preview = document.querySelector("[data-preview]");
const input = document.getElementById("site-address");
const eq = document.querySelector("[data-eq]");
const eqA = eq?.querySelector("[data-eq-a]");
const eqB = eq?.querySelector("[data-eq-b]");
const eqC = eq?.querySelector("[data-eq-c]");
const eqLink = eq?.querySelector("[data-eq-link]");
const eqNa = eq?.querySelector("[data-eq-na]");
const eqNb = eq?.querySelector("[data-eq-nb]");
const eqNc = eq?.querySelector("[data-eq-nc]");

function syncEquation(target, animate) {
    if (!eq || !target || !eqA || !eqB || !eqC || !eqLink) {
        return;
    }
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
        eqC.replaceChildren(target.name, naSpan("na.me"));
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
        } else {
            key.textContent = preview.dataset.bad;
            value.textContent = preview.dataset.hint;
        }
    };
    input.addEventListener("input", () => {
        field?.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
        render(true);
    });
    render(false);
}

// 2. Equation entrance & replay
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

// 3. One-shot Scroll Reveal + Stagger
const reveals = document.querySelectorAll("[data-reveal]");
if (reveals.length && "IntersectionObserver" in window) {
    document.documentElement.classList.add("has-motion");
    const revealObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-shown");
                revealObserver.unobserve(entry.target);
            }
        }
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    for (const el of reveals) {
        revealObserver.observe(el);
    }
}

// 4. Inline live DNSLink lookup (stays in-page right below section 02 diagram)
const dnsTrigger = document.querySelector("[data-dns-trigger]");
const dnsPanel = document.querySelector("[data-dns-panel]");
if (dnsTrigger && dnsPanel) {
    const dnsLabel = dnsTrigger.querySelector("[data-dns-label]");
    let loaded = false;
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
                loaded = true;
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
            if (!loaded) {
                runLookup();
            }
        }
    });
}

// 5. Lazy-mounted halftone dot-matrix footer scene (claude.dev-inspired, ethna.me vermilion/ink)
const scene = document.querySelector("[data-foot-scene]");
if (scene) {
    let mounted = false;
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

        let width = 0;
        let height = 0;
        let dpr = 1;
        let visible = true;
        let raf = 0;
        let pointerX = 0.5;
        let pointerY = 0.5;
        let smoothX = 0.5;
        let smoothY = 0.5;
        const pulses = [];
        const streaks = [];

        const resize = () => {
            const rect = scene.getBoundingClientRect();
            width = Math.max(1, Math.floor(rect.width));
            height = Math.max(1, Math.floor(rect.height));
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        // Deterministic hash for stable dot-matrix clusters
        const hash = (x, y) => {
            const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
            return n - Math.floor(n);
        };

        const draw = (now) => {
            const t = now * 0.001;
            smoothX += (pointerX - smoothX) * 0.09;
            smoothY += (pointerY - smoothY) * 0.09;

            ctx.clearRect(0, 0, width, height);

            const step = width < 520 ? 14 : 16;
            const cx = width * 0.5;
            const cy = height * 0.5;
            const arcX = width * 0.16;
            const arcY = height * 0.42;
            const arcR = Math.min(width, height) * 0.34;
            const ringX = width * 0.82;
            const ringY = height * 0.86;
            const ringR = Math.min(width, height) * 0.42;

            // Halftone dot-matrix backdrop
            for (let gx = step * 0.5; gx < width; gx += step) {
                for (let gy = step * 0.5; gy < height; gy += step) {
                    const seed = hash(Math.floor(gx / step), Math.floor(gy / step));
                    let r = 0;
                    let cobalt = 0;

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

                    // Twinkling peer clusters
                    if (seed > 0.915) {
                        const twinkle = reduced.matches ? 0.8 : 0.45 + 0.55 * Math.sin(t * (1.2 + seed * 2) + seed * 20);
                        r = Math.max(r, 0.9 + twinkle * 1.3);
                    }

                    // Click pulse waves turn halftone dots cobalt as the ring passes
                    for (let i = 0; i < pulses.length; i++) {
                        const p = pulses[i];
                        const age = (now - p.start) * 0.001;
                        const radius = age * 290;
                        const dist = Math.abs(Math.hypot(gx - p.x, gy - p.y) - radius);
                        if (dist < 26 && age < 1.6) {
                            const strength = (1 - dist / 26) * (1 - age / 1.6);
                            r = Math.max(r, 1.2 + strength * 2.4);
                            cobalt = Math.max(cobalt, strength);
                        }
                    }

                    if (r > 0.35) {
                        ctx.fillStyle = cobalt > 0.12
                            ? `rgba(200, 75, 36, ${(0.24 + cobalt * 0.5).toFixed(3)})`
                            : `rgba(18, 18, 17, ${(0.14 + Math.min(r, 2.8) * 0.1).toFixed(3)})`;
                        ctx.beginPath();
                        ctx.arc(gx, gy, r, 0, Math.PI * 2);
                        ctx.fill();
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
                ctx.strokeStyle = `rgba(200, 75, 36, ${(1 - p) * 0.7})`;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x1 - s.vx * 0.09, y1 - s.vy * 0.09);
                ctx.stroke();
            }

            // Clean up expired pulses
            for (let i = pulses.length - 1; i >= 0; i--) {
                if ((now - pulses[i].start) * 0.001 > 1.65) {
                    pulses.splice(i, 1);
                }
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
            ctx.strokeStyle = "rgba(18, 18, 17, 0.72)";
            ctx.lineWidth = 1.75;
            ctx.strokeRect(-20, -20, 40, 40);

            // Warm vermilion core
            ctx.fillStyle = "rgba(200, 75, 36, 0.85)";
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
                ctx.fillStyle = `rgba(18, 18, 17, ${alpha.toFixed(3)})`;
                ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
            }
            ctx.restore();
        };

        const loop = (now) => {
            if (!visible) {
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
            if (!raf && visible) {
                raf = requestAnimationFrame(loop);
            }
        };

        resize();
        window.addEventListener("resize", () => {
            resize();
            if (reduced.matches) {
                draw(performance.now());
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
