import { create } from "./database.js";
import { KINDS } from "./furniture.js";
function valid(v) {
    if (!v) throw Error("Archivo incompatible o dañado");
}
const number = (v) => typeof v === "number" && Number.isSafeInteger(v * 10) && v <= 100000;
const measure = (v) => number(v) && v >= 0.1;
const length = (v) => number(v) && v >= 0;
const label = (s, n) => typeof s === "string" && s.trim() && s.length <= n;
const optional = (v, test) => v === undefined || test(v);
const oneOf = (list) => (v) => list.includes(v);
// Los campos ausentes no se añaden: un plano de 1.2 sale como entró.
const defined = (fields) =>
    Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined));

function opening(data) {
    const { type, wall, offset, width, hinge, swing } = data ?? {};
    valid(
        oneOf(["door", "window"])(type) &&
            oneOf(["top", "right", "bottom", "left"])(wall) &&
            length(offset) &&
            measure(width) &&
            optional(hinge, oneOf(["start", "end"])) &&
            optional(swing, oneOf(["in", "out"]))
    );
    const door = type === "door" ? { hinge, swing } : {};
    return defined({ type, wall, offset, width, ...door });
}

function object(data) {
    const { x, y, width, depth, color, name, locked, kind, height, turn } = data;
    valid(
        [x, y].every((v) => number(v) && v >= -100000) &&
            measure(width) &&
            measure(depth) &&
            label(name, 60) &&
            typeof locked === "boolean" &&
            typeof color === "string" &&
            /^#[a-f0-9]{6}$/i.test(color) &&
            optional(height, measure) &&
            optional(turn, oneOf([0, 1, 2, 3]))
    );
    return defined({
        x,
        y,
        width,
        depth,
        color,
        name,
        locked,
        kind: Object.hasOwn(KINDS, kind) ? kind : undefined,
        height,
        turn
    });
}

export function decode(data) {
    valid(data?.encajex === 1 && Array.isArray(data.projects));
    return data.projects.map(({ name, width, depth, objects, height, passage, openings }) => {
        valid(
            label(name, 80) &&
                measure(width) &&
                measure(depth) &&
                Array.isArray(objects) &&
                objects.length <= 150 &&
                optional(height, measure) &&
                optional(passage, length) &&
                optional(openings, (list) => Array.isArray(list) && list.length <= 20)
        );
        return create({
            name,
            width,
            depth,
            objects: objects.map(object),
            height,
            passage,
            openings: openings?.map(opening)
        });
    });
}
