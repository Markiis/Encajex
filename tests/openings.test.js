import test from "node:test";
import assert from "node:assert/strict";
import { openingLine, doorArc, blockedDoors } from "../js/core/openings.js";

const room = { width: 400, depth: 300, objects: [] };
const door = { type: "door", wall: "bottom", offset: 100, width: 80 };
const box = (x, y, width = 10, depth = 10) => ({ x, y, width, depth });

test("el hueco se limita a la pared y no desaparece", () => {
    assert.deepEqual(openingLine(room, { ...door, offset: 900 }), {
        x1: 320,
        y1: 300,
        x2: 400,
        y2: 300
    });
    assert.deepEqual(openingLine(room, { wall: "right", offset: 50, width: 999 }), {
        x1: 400,
        y1: 0,
        x2: 400,
        y2: 300
    });
});

test("bisagra, sentido de apertura y sentido del arco", () => {
    const arc = doorArc(room, door);
    assert.deepEqual(arc, {
        hinge: [100, 300],
        closed: [180, 300],
        open: [100, 220],
        radius: 80,
        sweep: 0
    });
    const other = doorArc(room, { ...door, hinge: "end", swing: "out" });
    assert.deepEqual(other.hinge, [180, 300]);
    assert.deepEqual(other.open, [180, 380]);
    assert.equal(other.sweep, 0);
    assert.equal(doorArc(room, { ...door, hinge: "end" }).sweep, 1);
});

test("hacia dentro bloquea el cuarto de círculo; tocar el borde no", () => {
    const at = (o, h = door) => blockedDoors({ ...room, openings: [h], objects: [o] });
    assert.deepEqual(at(box(120, 270)), [{ opening: 0, objects: [0] }]);
    assert.deepEqual(at(box(100, 210)), []);
    assert.deepEqual(at(box(180, 290)), []);
    // Esquina del cuadrado, fuera del arco.
    assert.deepEqual(at(box(170, 220)), []);
    assert.deepEqual(at(box(120, 270), { ...door, type: "window" }), []);
});

test("hacia fuera vigila la franja interior de 60 cm", () => {
    const h = { ...door, swing: "out" };
    const at = (o) => blockedDoors({ ...room, openings: [h], objects: [o] }).length;
    assert.equal(at(box(170, 245)), 1);
    assert.equal(at(box(170, 230)), 0);
});
