import { escapeText } from "../editor/renderer.js";
import { heightOf, kindOf, parts, turned } from "./furniture.js";
import { openingLine } from "./openings.js";

const EPS = 1e-6;
const RAD = Math.PI / 180;

function shader(color) {
    const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) || 0);
    return (tone) => {
        const t = Math.max(-0.85, Math.min(0.85, tone));
        const mix = (c) => Math.round(t < 0 ? c * (1 + t) : c + (255 - c) * t);
        return `#${rgb.map((c) => mix(c).toString(16).padStart(2, "0")).join("")}`;
    };
}

// Giro horario dentro de la huella: w0 × d0 son las medidas sin girar.
function rotate({ x, y, w, d, ...rest }, turn, w0, d0) {
    if (turn === 1) return { ...rest, x: d0 - y - d, y: x, w: d, d: w };
    if (turn === 2) return { ...rest, x: w0 - x - w, y: d0 - y - d, w, d };
    if (turn === 3) return { ...rest, x: y, y: w0 - x - w, w: d, d: w };
    return { ...rest, x, y, w, d };
}

function camera(azimuth, elevation) {
    const sin = Math.sin(azimuth * RAD),
        cos = Math.cos(azimuth * RAD),
        se = Math.sin(elevation * RAD),
        ce = Math.cos(elevation * RAD);
    const depth = (x, y) => x * sin + y * cos;
    return {
        sin,
        cos,
        se,
        ce,
        project: (x, y, z) => [x * cos - y * sin, depth(x, y) * se - z * ce],
        near: (x, y, z) => depth(x, y) * ce + z * se
    };
}

// Caja con su contorno en pantalla y su profundidad.
function solid(view, x0, y0, z0, x1, y1, z1, data) {
    const corners = [x0, x1].flatMap((x) =>
        [y0, y1].flatMap((y) => [z0, z1].map((z) => view.project(x, y, z)))
    );
    const u = corners.map((c) => c[0]),
        v = corners.map((c) => c[1]);
    return {
        min: [x0, y0, z0],
        max: [x1, y1, z1],
        screen: [Math.min(...u), Math.min(...v), Math.max(...u), Math.max(...v)],
        near: view.near((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
        data
    };
}

// Orden topológico de atrás hacia delante; los ciclos y los solapes se resuelven por profundidad.
function sort(view, items) {
    const toward = [view.sin, view.cos, view.se];
    const list = [...items].sort((a, b) => a.near - b.near);
    const next = list.map(() => []),
        waiting = list.map(() => 0);
    for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) {
            const a = list[i],
                b = list[j];
            if (
                a.screen[0] >= b.screen[2] - EPS ||
                b.screen[0] >= a.screen[2] - EPS ||
                a.screen[1] >= b.screen[3] - EPS ||
                b.screen[1] >= a.screen[3] - EPS
            )
                continue;
            for (const axis of [2, 0, 1]) {
                if (Math.abs(toward[axis]) < EPS) continue;
                const below = a.max[axis] <= b.min[axis] + EPS,
                    above = b.max[axis] <= a.min[axis] + EPS;
                if (!below && !above) continue;
                const [far, close] = below === toward[axis] > 0 ? [i, j] : [j, i];
                next[far].push(close);
                waiting[close]++;
                break;
            }
        }
    const done = new Set(),
        result = [];
    let first = 0;
    while (result.length < list.length) {
        while (done.has(first)) first++;
        let pick = first;
        while (pick < list.length && (done.has(pick) || waiting[pick])) pick++;
        if (pick === list.length) pick = first;
        done.add(pick);
        result.push(list[pick]);
        for (const i of next[pick]) waiting[i]--;
    }
    return result;
}

export function scene(p, { azimuth = 45, elevation = 35, zoom = 1, labels = false } = {}) {
    const { width: w, depth: d, objects, openings = [] } = p;
    const H = p.height ?? 250;
    const view = camera(azimuth, elevation);
    const cx = w / 2,
        cy = d / 2,
        cz = H / 2;
    const n = (v) => Math.round(v * 100) / 100;
    const at = (x, y, z) => view.project(x - cx, y - cy, z - cz).map(n);
    const face = (points, attributes) =>
        `<polygon points="${points.map((q) => at(...q).join(",")).join(" ")}" ${attributes}/>`;

    // El encuadre usa el círculo que envuelve la sala: no cambia al orbitar.
    const radius = Math.hypot(w, d) / 2;
    const margin = radius * 0.08;
    const vw = (2 * radius + 2 * margin) / zoom,
        vh = (2 * radius * Math.abs(view.se) + H * Math.abs(view.ce) + 2 * margin) / zoom;
    const unit = Math.max(2 * radius, H) / 700;
    const edge = `stroke="#1e293b" stroke-opacity=".35" stroke-width="${n(unit * 0.8)}" stroke-linejoin="round"`;
    const border = `stroke="var(--color-space-border, #334155)" stroke-width="${n(unit * 1.5)}"`;

    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(-vw / 2)} ${n(-vh / 2)} ${n(vw)} ${n(vh)}" role="img" aria-label="Vista en 3D de un espacio de ${w} por ${d} centímetros con ${objects.length} objetos">`;
    out += face(
        [
            [0, 0, 0],
            [w, 0, 0],
            [w, d, 0],
            [0, d, 0]
        ],
        `style="fill:var(--color-space, #ffffff)" ${border}`
    );
    const step = Math.max(50, Math.ceil(Math.max(w, d) / 2000) * 50);
    let grid = "";
    for (let x = step; x < w; x += step) grid += `M${at(x, 0, 0)}L${at(x, d, 0)}`;
    for (let y = step; y < d; y += step) grid += `M${at(0, y, 0)}L${at(w, y, 0)}`;
    if (grid)
        out += `<path d="${grid}" fill="none" stroke="#94a3b8" stroke-opacity=".35" stroke-width="${n(unit)}"/>`;

    // Solo las paredes que quedan al fondo desde el punto de vista.
    const walls = [
        ["top", view.cos > EPS, (t, z) => [t, 0, z], w],
        ["bottom", view.cos < -EPS, (t, z) => [t, d, z], w],
        ["left", view.sin > EPS, (t, z) => [0, t, z], d],
        ["right", view.sin < -EPS, (t, z) => [w, t, z], d]
    ];
    for (const [wall, visible, point, length] of walls) {
        if (!visible) continue;
        const quad = (a, b, low, high, attributes) =>
            face([point(a, low), point(b, low), point(b, high), point(a, high)], attributes);
        const shade = wall === "left" || wall === "right" ? 0.1 : 0.04;
        out += quad(0, length, 0, H, `style="fill:var(--color-surface-active, #e2e8f0)" ${border}`);
        out += quad(0, length, 0, H, `fill="#0f172a" fill-opacity="${shade}"`);
        for (const h of openings) {
            if (h.wall !== wall) continue;
            const line = openingLine(p, h);
            const flat = wall === "top" || wall === "bottom";
            const [a, b] = flat ? [line.x1, line.x2] : [line.y1, line.y2];
            const door = h.type === "door";
            const low = Math.min(door ? 0 : 90, H),
                high = Math.min(door ? 200 : 210, H);
            if (high <= low) continue;
            if (door) {
                out += quad(a, b, low, high, `fill="#a8825f" ${edge}`);
                const knob = h.hinge === "end" ? a + (b - a) * 0.12 : b - (b - a) * 0.12;
                const [x, y] = at(...point(knob, Math.min(100, H / 2)));
                out += `<circle cx="${x}" cy="${y}" r="${n(unit * 3)}" fill="#3f2d20"/>`;
            } else {
                out += quad(a, b, low, high, `fill="#7dd3fc" fill-opacity=".65" ${edge}`);
                const mid = (a + b) / 2;
                out += `<path d="M${at(...point(mid, low))}L${at(...point(mid, high))}" stroke="#f8fafc" stroke-width="${n(unit * 3)}"/>`;
            }
        }
    }

    const items = objects.map((o) => {
        const height = heightOf(o);
        return solid(view, o.x, o.y, 0, o.x + o.width, o.y + o.depth, height, o);
    });
    const spread = Math.min(12, radius * 0.03);
    for (const { min, max } of items)
        out += face(
            [
                [min[0] - spread / 3, min[1] - spread / 3, 0],
                [max[0] + spread, min[1] - spread / 3, 0],
                [max[0] + spread, max[1] + spread, 0],
                [min[0] - spread / 3, max[1] + spread, 0]
            ],
            `fill="#0f172a" fill-opacity=".13"`
        );

    const front = view.cos > 0,
        side = view.sin > 0;
    let names = "";
    for (const { data: o, max } of sort(view, items)) {
        const { w: w0, d: d0, turn } = turned(o);
        const paint = shader(o.color);
        const boxes = parts(kindOf(o), w0, d0, max[2]).map((part) => {
            const b = rotate(part, turn, w0, d0);
            const x = o.x + b.x,
                y = o.y + b.y;
            return solid(view, x, y, b.z, x + b.w, y + b.d, b.z + b.h, b.tone);
        });
        for (const {
            min: [x0, y0, z0],
            max: [x1, y1, z1],
            data: tone
        } of sort(view, boxes)) {
            const draw = (points, light) =>
                face(points, `fill="${paint(tone * 0.6 + light)}" ${edge}`);
            if (Math.abs(view.cos) > EPS) {
                const y = front ? y1 : y0;
                out += draw(
                    [
                        [x0, y, z0],
                        [x1, y, z0],
                        [x1, y, z1],
                        [x0, y, z1]
                    ],
                    0.08
                );
            }
            if (Math.abs(view.sin) > EPS) {
                const x = side ? x1 : x0;
                out += draw(
                    [
                        [x, y0, z0],
                        [x, y1, z0],
                        [x, y1, z1],
                        [x, y0, z1]
                    ],
                    -0.14
                );
            }
            out += draw(
                [
                    [x0, y0, z1],
                    [x1, y0, z1],
                    [x1, y1, z1],
                    [x0, y1, z1]
                ],
                0.28
            );
        }
        if (labels) {
            const [x, y] = at(o.x + o.width / 2, o.y + o.depth / 2, max[2]);
            names += `<text x="${x}" y="${n(y - unit * 6)}">${escapeText(o.name.slice(0, 20))}</text>`;
        }
    }
    if (names)
        out += `<g text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-weight="600" font-size="${n(unit * 15)}" style="fill:var(--color-text, #0f172a);stroke:var(--color-space, #ffffff)" stroke-width="${n(unit * 4)}" paint-order="stroke">${names}</g>`;
    return out + "</svg>";
}
