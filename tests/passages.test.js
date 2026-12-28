import test from "node:test";
import assert from "node:assert/strict";
import { narrowPassages } from "../js/core/passages.js";

const box = (x, y, width = 100, depth = 100) => ({ x, y, width, depth });
const room = { width: 400, depth: 100, passage: 60 };

test("paso estrecho entre objetos; la pared pegada no cuenta", () => {
    const found = narrowPassages({ ...room, objects: [box(0, 0, 100), box(140, 0, 260)] });
    assert.deepEqual(found, [
        { x: 100, y: 0, width: 40, depth: 100, gap: 40, axis: "x", a: 0, b: 1 }
    ]);
});

test("paso entre objeto y pared", () => {
    const [found] = narrowPassages({ ...room, objects: [box(30, 0, 370)] });
    assert.deepEqual([found.gap, found.a, found.b], [30, 0, null]);
});

test("límites de hueco, frente, obstáculo intermedio y aviso desactivado", () => {
    const count = (objects, passage = 60) => narrowPassages({ ...room, passage, objects }).length;
    const pair = (gap, y = 0) => [box(0, 0), box(100 + gap, y, 300 - gap)];
    assert.equal(count(pair(29.9)), 0);
    assert.equal(count(pair(30)), 1);
    assert.equal(count(pair(60)), 0);
    assert.equal(count(pair(40, 71)), 0);
    assert.equal(count([...pair(50), box(110, 40, 10, 10)]), 0);
    assert.equal(count(pair(40), 0), 0);
    assert.equal(count(pair(40), null), 0);
});
