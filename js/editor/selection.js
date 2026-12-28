// Operaciones puras sobre la selección. `selected` es un Set de índices.
// Los objetos bloqueados nunca se modifican.
export const LIMIT = 150;
export const round = (n) => Math.round(n * 10) / 10;
export const clamp = (n) => Math.max(-100000, Math.min(100000, round(n)));

export function box(items) {
    const x = Math.min(...items.map((o) => o.x)),
        y = Math.min(...items.map((o) => o.y));
    return {
        x,
        y,
        width: round(Math.max(...items.map((o) => o.x + o.width)) - x),
        depth: round(Math.max(...items.map((o) => o.y + o.depth)) - y)
    };
}

export const movable = (objects, selected) =>
    [...selected].filter((i) => objects[i] && !objects[i].locked);

function change(objects, selected, fn) {
    const moving = new Set(movable(objects, selected));
    return objects.map((o, i) => (moving.has(i) ? { ...o, ...fn(o, i) } : o));
}

export const move = (objects, selected, dx, dy) =>
    change(objects, selected, (o) => ({ x: clamp(o.x + dx), y: clamp(o.y + dy) }));

// Cuarto de giro horario sobre el centro.
export const rotate = (objects, selected) =>
    change(objects, selected, (o) => ({
        width: o.depth,
        depth: o.width,
        turn: ((o.turn || 0) + 1) % 4,
        x: clamp(o.x + (o.width - o.depth) / 2),
        y: clamp(o.y + (o.depth - o.width) / 2)
    }));

// edge: 0 inicio, 1 centro, 2 fin. `area` es la sala o la caja de la selección.
export function align(objects, selected, axis, edge, area) {
    const items = [...selected].map((i) => objects[i]);
    const frame = area ? { x: 0, y: 0, ...area } : box(items);
    const size = axis === "x" ? "width" : "depth";
    return change(objects, selected, (o) => ({
        [axis]: clamp(frame[axis] + ((frame[size] - o[size]) * edge) / 2)
    }));
}

// Mismo hueco entre objetos consecutivos; los extremos no se mueven.
export function distribute(objects, selected, axis) {
    const size = axis === "x" ? "width" : "depth";
    const order = [...selected].sort((a, b) => objects[a][axis] - objects[b][axis]);
    if (order.length < 3) return objects;
    const first = objects[order[0]],
        last = objects[order.at(-1)];
    const taken = order.slice(1, -1).reduce((sum, i) => sum + objects[i][size], 0);
    const gap = (last[axis] - first[axis] - first[size] - taken) / (order.length - 1);
    const place = new Map();
    let at = first[axis] + first[size] + gap;
    for (const i of order.slice(1, -1)) {
        place.set(i, clamp(at));
        at += objects[i][size] + gap;
    }
    return change(objects, selected, (o, i) => (place.has(i) ? { [axis]: place.get(i) } : {}));
}

// Devuelve las copias desplazadas; dentro del espacio siempre que quepan.
export function copies(items, room, offset) {
    if (!items.length) return [];
    const b = box(items);
    const shift = (at, size, max) => Math.max(0, Math.min(at + offset, max - size)) - at;
    const dx = shift(b.x, b.width, room.width),
        dy = shift(b.y, b.depth, room.depth);
    return items.map((o) => ({ ...o, x: clamp(o.x + dx), y: clamp(o.y + dy), locked: false }));
}
