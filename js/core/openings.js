import { mm, bounds } from "../editor/collisions.js";

const INWARD = { top: [0, 1], right: [-1, 0], bottom: [0, -1], left: [1, 0] };

// Si la sala encogió, el hueco se limita a la pared en lugar de desaparecer.
export function openingLine(p, { wall, offset, width }) {
    const flat = wall === "top" || wall === "bottom";
    const length = flat ? p.width : p.depth;
    const size = Math.min(width, length);
    const start = Math.min(Math.max(offset, 0), (mm(length) - mm(size)) / 10);
    const end = (mm(start) + mm(size)) / 10;
    if (flat) {
        const y = wall === "top" ? 0 : p.depth;
        return { x1: start, y1: y, x2: end, y2: y };
    }
    const x = wall === "left" ? 0 : p.width;
    return { x1: x, y1: start, x2: x, y2: end };
}

export function doorArc(p, h) {
    const { x1, y1, x2, y2 } = openingLine(p, h);
    const [hinge, closed] =
        h.hinge === "end"
            ? [
                  [x2, y2],
                  [x1, y1]
              ]
            : [
                  [x1, y1],
                  [x2, y2]
              ];
    const radius = Math.abs(x2 - x1) + Math.abs(y2 - y1);
    const side = h.swing === "out" ? -radius : radius;
    const [nx, ny] = INWARD[h.wall];
    const open = [hinge[0] + nx * side, hinge[1] + ny * side];
    const cross =
        (closed[0] - hinge[0]) * (open[1] - hinge[1]) -
        (closed[1] - hinge[1]) * (open[0] - hinge[0]);
    return { hinge, closed, open, radius, sweep: cross > 0 ? 1 : 0 };
}

// Cuadrado en mm que envuelve el arco de una puerta.
export function swingBox(arc) {
    const xs = [arc.hinge[0], arc.closed[0], arc.open[0]].map(mm),
        ys = [arc.hinge[1], arc.closed[1], arc.open[1]].map(mm);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

function blocks(p, h, rect) {
    const arc = doorArc(p, h);
    let zone = swingBox(arc);
    if (h.swing === "out") {
        // Quien entra necesita sitio: franja interior de 60 cm.
        const { x1, y1, x2, y2 } = openingLine(p, h);
        const [nx, ny] = INWARD[h.wall];
        const xs = [x1, x2, x1 + nx * 60].map(mm),
            ys = [y1, y2, y1 + ny * 60].map(mm);
        zone = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    }
    const left = Math.max(rect[0], zone[0]),
        top = Math.max(rect[1], zone[1]),
        right = Math.min(rect[2], zone[2]),
        bottom = Math.min(rect[3], zone[3]);
    if (left >= right || top >= bottom) return false;
    if (h.swing === "out") return true;
    const [hx, hy] = arc.hinge.map(mm);
    const near = Math.hypot(Math.max(left - hx, 0, hx - right), Math.max(top - hy, 0, hy - bottom));
    return near < mm(arc.radius);
}

export function blockedDoors(p) {
    const boxes = p.objects.map(bounds);
    return (p.openings ?? []).flatMap((h, opening) => {
        if (h.type !== "door") return [];
        const objects = boxes.flatMap((rect, i) => (blocks(p, h, rect) ? [i] : []));
        return objects.length ? [{ opening, objects }] : [];
    });
}
