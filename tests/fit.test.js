import test from "node:test";
import assert from "node:assert/strict";
import { arrange } from "../js/core/packing.js";
import { inspect } from "../js/editor/collisions.js";
const item = { x: 0, y: 0, width: 4, depth: 5, locked: true };
const p = { width: 10, depth: 5, objects: [item, { ...item, locked: false, width: 5, depth: 6 }] };
test("encaja solo mediante giro, respeta bloqueos y no muta", () => {
    const { plans } = arrange(p, 0, true);
    assert.ok(plans.length);
    for (const objects of plans) {
        assert.equal(objects[0], item);
        assert.equal(inspect({ ...p, objects }).bad.size, 0);
    }
    assert.equal(p.objects[1].x, 0);
    assert.ok(arrange(p, 0, false).impossible);
});
test("distingue prueba de imposibilidad y búsqueda inconclusa", () => {
    assert.equal(arrange(p, 1, true).plans.length, 0);
    assert.ok(!arrange(p, 0, true, 0).impossible);
    assert.ok(arrange({ ...p, objects: [item, item] }, 0, true).impossible);
});
