import { mm, bounds, clash } from "../editor/collisions.js";

// Por debajo de 30 cm es un rincón, no un sitio de paso.
const MIN_GAP = 300,
    MIN_FRONT = 300;

export function narrowPassages(p) {
    if (!p.passage) return [];
    const max = mm(p.passage),
        boxes = p.objects.map(bounds),
        found = [];
    const size = [mm(p.width), mm(p.depth)];
    function add(rect, axis, a, b) {
        const along = axis === "x" ? 0 : 1;
        const gap = rect[along + 2] - rect[along],
            front = rect[3 - along] - rect[1 - along];
        if (gap < MIN_GAP || gap >= max || front < MIN_FRONT) return;
        if (boxes.some((box, i) => i !== a && i !== b && clash(box, rect))) return;
        found.push({
            x: rect[0] / 10,
            y: rect[1] / 10,
            width: (rect[2] - rect[0]) / 10,
            depth: (rect[3] - rect[1]) / 10,
            gap: gap / 10,
            axis,
            a,
            b
        });
    }
    boxes.forEach(([x, y, r, d], i) => {
        add([0, y, x, d], "x", i, null);
        add([r, y, size[0], d], "x", i, null);
        add([x, 0, r, y], "y", i, null);
        add([x, d, r, size[1]], "y", i, null);
        boxes.forEach(([u, v, s, t], j) => {
            if (i === j) return;
            if (u >= r) add([r, Math.max(y, v), u, Math.min(d, t)], "x", i, j);
            if (v >= d) add([Math.max(x, u), d, Math.min(r, s), v], "y", i, j);
        });
    });
    return found;
}
