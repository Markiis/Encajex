import test from "node:test";
import assert from "node:assert/strict";
import { inspect } from "../js/editor/collisions.js";
const box = (x, y, width = 5, depth = 5) => ({ x, y, width, depth });
const run = (...objects) => inspect({ width: 10, depth: 10, objects });
test("unión recortada y tres solapes", () => {
    const r = run(box(-1, 0), box(2, 0), box(2, 0));
    assert.equal(r.used, 35);
    assert.equal(r.free, 65);
    assert.equal(r.bad.size, 3);
});
test("contacto y decimales", () => assert.equal(run(box(0.1, 0, 0.2), box(0.3, 0)).bad.size, 0));
test("fuera del espacio", () => assert.equal(run(box(20, 0)).free, 100));
