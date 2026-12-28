import { inspect } from "./collisions.js";
import { kindOf, symbol, turned } from "../core/furniture.js";
import { openingLine, doorArc, blockedDoors } from "../core/openings.js";
import { narrowPassages } from "../core/passages.js";

export const escapeText = (s) =>
    s
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");

export const cm = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 1 });
export const area = (cm2) => (cm2 >= 10000 ? cm(cm2 / 10000) + " m²" : cm(cm2) + " cm²");

const themes = {
    light: {
        floor: "#ffffff",
        wall: "#334155",
        grid: "#eef1f6",
        major: "#dbe1ea",
        ink: "#0f172a",
        muted: "#64748b",
        accent: "#7c3aed",
        bad: "#dc2626",
        warn: "#b45309",
        guide: "#db2777",
        on: "#ffffff"
    },
    app: {
        floor: "var(--color-space)",
        wall: "var(--color-space-border)",
        grid: "var(--color-grid)",
        major: "var(--color-grid-major)",
        ink: "var(--color-text)",
        muted: "var(--color-measurement)",
        accent: "var(--color-selection)",
        bad: "var(--color-collision)",
        warn: "var(--color-warning)",
        guide: "#db2777",
        on: "var(--color-space)"
    }
};
let serial = 0;

export function warningsFor(p, bad) {
    const name = (i) => p.objects[i]?.name ?? "";
    const list = [...bad].map((i) => ({
        type: "conflict",
        text: `${name(i)}: solapa o se sale del espacio`,
        indexes: [i]
    }));
    for (const { opening, objects } of blockedDoors(p))
        list.push({
            type: "door",
            text: `Puerta ${opening + 1} bloqueada por ${objects.map(name).join(", ")}`,
            indexes: objects,
            opening
        });
    for (const { gap, a, b } of narrowPassages(p))
        list.push({
            type: "passage",
            text: `Paso de ${cm(gap)} cm entre ${name(a)} y ${b === null ? "la pared" : name(b)}`,
            indexes: b === null ? [a] : [a, b]
        });
    return list;
}

// Lado mayor del espacio en px al exportar; `px` lo ajusta donde el plano se ve más pequeño.
const EXPORT_PX = 760;

// viewBox y cm por píxel. Sin `size` (exportación) el encuadre sigue la proporción del espacio.
export function frame(
    { width: w, depth: h },
    { size, px = EXPORT_PX, zoom = 1, x = 0, y = 0 } = {}
) {
    let u, vw, vh;
    if (size) {
        const pad = Math.min(size.width, size.height) < 500 ? 34 : 56;
        const fit = Math.min(
            Math.max(40, size.width - 2 * pad) / w,
            Math.max(40, size.height - 2 * pad) / h
        );
        u = 1 / (fit * zoom);
        vw = size.width * u;
        vh = size.height * u;
    } else {
        u = Math.max(w, h) / Math.max(120, px);
        vw = (w + 90 * u) / zoom;
        vh = (h + 90 * u) / zoom;
        u /= zoom;
    }
    return { u, vw, vh, left: (w - vw) / 2 + x, top: (h - vh) / 2 + y };
}

function gridStep(u, step) {
    if (step >= 8 * u) return step;
    for (let unit = 1; ; unit *= 10)
        for (const s of [unit, unit * 2.5, unit * 5]) if (s >= 12 * u) return s;
}

const text = (x, y, value, attrs = "") => `<text x="${x}" y="${y}" ${attrs}>${value}</text>`;

// Etiqueta con fondo, centrada en (x, y). Tamaño constante en pantalla.
function pill(x, y, value, u, fill, ink) {
    const w = (value.length * 6.7 + 10) * u;
    return `<rect x="${x - w / 2}" y="${y - 9 * u}" width="${w}" height="${18 * u}" rx="${4 * u}" fill="${fill}"/>${text(x, y + 3.9 * u, value, `fill="${ink}" font-size="${11 * u}"`)}`;
}

function label(o, u, c, hidden) {
    const { width: a, depth: b, name } = o;
    const vertical = b > a * 1.4 && a < 110 * u;
    const long = (vertical ? b : a) / u - 10,
        short = (vertical ? a : b) / u - 6;
    if (hidden || long < 30 || short < 14) return "";
    const max = Math.floor(long / 7);
    const title = name.length > max ? name.slice(0, Math.max(1, max - 1)) + "…" : name;
    const size = `${cm(a)} × ${cm(b)}`;
    const both = short >= 30 && size.length * 6.2 <= long;
    const w = (Math.max(title.length * 6.8, both ? size.length * 6.2 : 0) + 8) * u,
        h = (both ? 28 : 14) * u;
    return `<g transform="translate(${a / 2} ${b / 2})${vertical ? " rotate(-90)" : ""}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${4 * u}" fill="${c.floor}" fill-opacity=".82"/>${text(0, both ? -2 * u : 4 * u, escapeText(title), `fill="${c.ink}" font-size="${11.5 * u}" font-weight="600" font-family="Plus Jakarta Sans, system-ui, sans-serif"`)}${both ? text(0, 11 * u, size, `fill="${c.muted}" font-size="${10 * u}"`) : ""}</g>`;
}

function furniture(o, i, { u, c, bad, active, labels, hatch }) {
    const { width: a, depth: b, color, locked } = o;
    const { w, d, turn } = turned(o);
    const spin = [
        "",
        `translate(${a} 0) rotate(90)`,
        `translate(${a} ${b}) rotate(180)`,
        `translate(0 ${b}) rotate(270)`
    ][turn];
    const wrong = bad.has(i);
    const box = `width="${a}" height="${b}" rx="${Math.min(3 * u, a / 4, b / 4)}"`;
    return `<g data-index="${i}" transform="translate(${o.x} ${o.y})"><rect ${box} fill="${c.floor}"/><rect ${box} fill="${color}" fill-opacity=".26"/>
<g transform="${spin}" color="${c.ink}" opacity=".55">${symbol(kindOf(o), w, d, 1.1 * u)}</g>
${wrong ? `<rect ${box} fill="url(#${hatch})"/>` : ""}
<rect ${box} fill="none" stroke="${wrong ? c.bad : color}" stroke-width="${(wrong ? 2 : 1.5) * u}"/>
${label(o, u, c, !labels)}
${locked && a > 22 * u && b > 22 * u ? `<g transform="translate(${4 * u} ${4 * u}) scale(${u})"><rect width="14" height="14" rx="3" fill="${c.floor}"/><path d="M4 6.5h6v4.5H4zM5.2 6.5V5a1.8 1.8 0 0 1 3.6 0v1.5" fill="none" stroke="${c.ink}" stroke-width="1.2"/></g>` : ""}
${active ? `<rect x="${-2 * u}" y="${-2 * u}" width="${a + 4 * u}" height="${b + 4 * u}" rx="${4 * u}" fill="none" stroke="${c.accent}" stroke-width="${2 * u}"/>` : ""}</g>`;
}

function wallOpenings(p, u, c, blocked) {
    return (p.openings || [])
        .map((h, i) => {
            const { x1, y1, x2, y2 } = openingLine(p, h);
            const line = `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`;
            const t = 6 * u;
            // La pared queda por fuera del espacio: el hueco se centra en ella.
            const out = {
                top: [0, -t / 2],
                right: [t / 2, 0],
                bottom: [0, t / 2],
                left: [-t / 2, 0]
            }[h.wall];
            const gap = `<g transform="translate(${out})"><line ${line} stroke="${c.floor}" stroke-width="${t + u}"/>`;
            if (h.type === "window")
                return `${gap}<line ${line} stroke="${c.wall}" stroke-width="${t}"/><line ${line} stroke="${c.floor}" stroke-width="${t - 2.4 * u}"/><line ${line} stroke="${c.wall}" stroke-width="${1.2 * u}"/></g>`;
            const { hinge, closed, open, radius, sweep } = doorArc(p, h);
            const ink = blocked.has(i) ? c.bad : c.wall;
            const fan = `M${hinge}L${closed}A${radius} ${radius} 0 0 ${+sweep} ${open}Z`;
            return `${gap}</g><path d="${fan}" fill="${ink}" fill-opacity="${blocked.has(i) ? 0.14 : 0.05}"/><path d="M${closed}A${radius} ${radius} 0 0 ${+sweep} ${open}" fill="none" stroke="${ink}" stroke-width="${u}" stroke-dasharray="${4 * u} ${3 * u}"/><line x1="${hinge[0]}" y1="${hinge[1]}" x2="${open[0]}" y2="${open[1]}" stroke="${ink}" stroke-width="${3 * u}" stroke-linecap="round"/>`;
        })
        .join("");
}

function measures({ x, y, width: a, depth: b }, u, c) {
    // Junto a la pared superior iría encima de la cota de la sala: pasa debajo del objeto.
    const above = y > 14 * u;
    return (
        pill(x + a / 2, above ? y - 14 * u : y + b + 14 * u, cm(a), u, c.accent, "#fff") +
        pill(x + a + 14 * u + cm(b).length * 3.4 * u, y + b / 2, cm(b), u, c.accent, "#fff")
    );
}

export function draw(p, options = {}) {
    const {
        selected = [],
        step = 0,
        theme = "light",
        guides = [],
        distances = [],
        labels = true,
        passages = true
    } = options;
    const { width: w, depth: h, objects } = p;
    const c = themes[theme] || themes.light;
    const { bad, used, free } = inspect(p);
    const warnings = warningsFor(p, bad);
    const { u, vw, vh, left, top } = frame(p, options);
    const active = new Set(typeof selected === "number" ? [selected] : selected);
    const id = "plan" + ++serial;
    const hatch = (name, color) =>
        `<pattern id="${id + name}" width="${7 * u}" height="${7 * u}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${2.5 * u}" height="${7 * u}" fill="${color}" fill-opacity=".3"/></pattern>`;
    const cells = (name, size, color) =>
        `<pattern id="${id + name}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><path d="M0 ${size}V0H${size}" fill="none" stroke="${color}" stroke-width="${u}"/></pattern>`;
    const minor = step > 0 ? gridStep(u, step) : 0;
    const major = minor && (minor < 100 && 100 % minor === 0 ? 100 : minor * 5);
    const t = 6 * u;
    const blocked = new Set(warnings.filter((n) => n.type === "door").map((n) => n.opening));
    const one = active.size === 1 ? objects[[...active][0]] : null;
    const group = active.size > 1 ? [...active].map((i) => objects[i]).filter(Boolean) : [];
    const context = { u, c, bad, labels, hatch: id + "bad" };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${vw} ${vh}"${options.size ? "" : ` width="${Math.round(vw / u)}" height="${Math.round(vh / u)}"`} role="img" aria-label="Plano de ${w} por ${h} centímetros, ${objects.length} objetos" font-family="JetBrains Mono, monospace" text-anchor="middle">
<defs>${hatch("bad", c.bad)}${hatch("warn", c.warn)}${minor ? cells("minor", minor, c.grid) + cells("major", major, c.major) : ""}</defs>
<rect width="${w}" height="${h}" fill="${c.floor}"/>
${minor ? `<rect width="${w}" height="${h}" fill="url(#${id}minor)"/><rect width="${w}" height="${h}" fill="url(#${id}major)"/>` : ""}
<rect x="${-t / 2}" y="${-t / 2}" width="${w + t}" height="${h + t}" fill="none" stroke="${c.wall}" stroke-width="${t}"/>
<g fill="${c.muted}" font-size="${11.5 * u}">
<path d="M0 ${-20 * u}H${w}M0 ${-24 * u}v${8 * u}M${w} ${-24 * u}v${8 * u}M${-20 * u} 0V${h}M${-24 * u} 0h${8 * u}M${-24 * u} ${h}h${8 * u}" fill="none" stroke="${c.muted}" stroke-width="${u}" stroke-opacity=".6"/>
${pill(w / 2, -20 * u, cm(w) + " cm", u, c.floor, c.muted)}<g transform="translate(${-20 * u} ${h / 2}) rotate(-90)">${pill(0, 0, cm(h) + " cm", u, c.floor, c.muted)}</g></g>
${objects.map((o, i) => furniture(o, i, { ...context, active: active.has(i) })).join("")}
<g pointer-events="none">${wallOpenings(p, u, c, blocked)}
${
    passages
        ? narrowPassages(p)
              .map(
                  (n) =>
                      `<rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.depth}" fill="url(#${id}warn)" stroke="${c.warn}" stroke-width="${u}"/>${pill(n.x + n.width / 2, n.y + n.depth / 2, cm(n.gap) + " cm", u, c.warn, c.on)}`
              )
              .join("")
        : ""
}
${guides.map((g) => `<line x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}" stroke="${c.guide}" stroke-width="${u}"/>`).join("")}
${distances.map((g) => `<line x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}" stroke="${c.guide}" stroke-width="${u}" stroke-dasharray="${3 * u}"/>${pill((g.x1 + g.x2) / 2, (g.y1 + g.y2) / 2, cm(g.value), u, c.guide, "#fff")}`).join("")}
${group.length ? groupBox(group, u, c) : ""}
${one && !distances.length ? measures(one, u, c) : ""}</g></svg>`;
    return {
        svg,
        bad,
        warnings,
        status: `${bad.size ? bad.size + " con solape o fuera de límites" : "Distribución válida"} · ${used.toLocaleString("es-ES")} cm² ocupados · ${free.toLocaleString("es-ES")} cm² libres`
    };
}

function groupBox(items, u, c) {
    const x = Math.min(...items.map((o) => o.x)),
        y = Math.min(...items.map((o) => o.y)),
        width = Math.max(...items.map((o) => o.x + o.width)) - x,
        depth = Math.max(...items.map((o) => o.y + o.depth)) - y;
    return `<rect x="${x - 4 * u}" y="${y - 4 * u}" width="${width + 8 * u}" height="${depth + 8 * u}" fill="none" stroke="${c.accent}" stroke-width="${u}" stroke-dasharray="${5 * u} ${3 * u}"/>`;
}
