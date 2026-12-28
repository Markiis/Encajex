// Todo en milímetros; los rectángulos son [x, y, derecha, abajo], como bounds().

// La sala admite [ancho, fondo], [0, 0, ancho, fondo] o { width, depth }.
const sizeOf = (room) => (Array.isArray(room) ? room.slice(-2) : [room.width, room.depth]);

// Distancia entre dos rectángulos, para desempatar.
const distance = (a, b) =>
    Math.hypot(Math.max(b[0] - a[2], 0, a[0] - b[2]), Math.max(b[1] - a[3], 0, a[1] - b[3]));

// Bordes con bordes y centros con centros.
const marks = (r, axis) => [
    [r[axis], "edge"],
    [(r[axis] + r[axis + 2]) / 2, "center"],
    [r[axis + 2], "edge"]
];

function matches(rect, targets, axis, tolerance) {
    const found = [];
    for (const target of targets)
        for (const [at, type] of marks(target.rect, axis))
            for (const [own, ownType] of marks(rect, axis))
                if (type === ownType && Math.abs(at - own) <= tolerance)
                    found.push({ delta: at - own, at, target });
    return found.sort(
        (a, b) =>
            Math.abs(a.delta) - Math.abs(b.delta) ||
            distance(rect, a.target.rect) - distance(rect, b.target.rect)
    );
}

export function snap(rect, others, room, tolerance) {
    const [w, h] = sizeOf(room);
    const targets = [...others.map((r) => ({ rect: r })), { rect: [0, 0, w, h] }];
    const found = [0, 1].map((axis) => matches(rect, targets, axis, tolerance));
    const [dx, dy] = found.map((list) => list[0]?.delta ?? 0);
    const moved = [rect[0] + dx, rect[1] + dy, rect[2] + dx, rect[3] + dy];
    const lines = found.flatMap((list, axis) => {
        const spans = new Map(),
            cross = 1 - axis;
        for (const { delta, at, target } of list) {
            if (delta !== list[0].delta) continue;
            const [from, to] = spans.get(at) ?? [moved[cross], moved[cross + 2]];
            spans.set(at, [
                Math.min(from, target.rect[cross]),
                Math.max(to, target.rect[cross + 2])
            ]);
        }
        return [...spans].map(([at, [from, to]]) =>
            axis ? { x1: from, y1: at, x2: to, y2: at } : { x1: at, y1: from, x2: at, y2: to }
        );
    });
    return { dx, dy, lines };
}

// Coordenadas en mm; value en cm.
export function clearances(rect, others, room) {
    const size = sizeOf(room);
    return [0, 1].flatMap((axis) => {
        const cross = 1 - axis;
        const facing = others.filter(
            (o) => o[cross] < rect[cross + 2] && o[cross + 2] > rect[cross]
        );
        return [false, true].flatMap((after) => {
            const from = after ? rect[axis + 2] : rect[axis];
            let to = after ? size[axis] : 0,
                span = [rect[cross], rect[cross + 2]];
            for (const o of facing) {
                const edge = after ? o[axis] : o[axis + 2];
                if (after ? edge >= from && edge < to : edge <= from && edge > to) {
                    to = edge;
                    span = [
                        Math.max(rect[cross], o[cross]),
                        Math.min(rect[cross + 2], o[cross + 2])
                    ];
                }
            }
            const value = (after ? to - from : from - to) / 10;
            if (value <= 0) return [];
            const mid = (span[0] + span[1]) / 2;
            const [a, b] = after ? [from, to] : [to, from];
            return [
                axis
                    ? { x1: mid, y1: a, x2: mid, y2: b, value }
                    : { x1: a, y1: mid, x2: b, y2: mid, value }
            ];
        });
    });
}
