import test from "node:test";
import assert from "node:assert/strict";
import { checkFit } from "../js/core/geometry.js";
test("giro opcional y planta", () => {
    const v = [10, 20, null, 20, 10, 5];
    assert.equal(checkFit(...v, false).ok, false);
    const r = checkFit(...v, true);
    assert.ok(r.turned && r.ok);
    assert.equal(r.height, null);
    assert.equal(r.percent, 100);
});
test("altura y precisión", () => {
    const r = checkFit(1, 2, 3, 0.9, 2, 4);
    assert.equal(r.x, 0.1);
    assert.equal(r.ok, false);
});
test("medidas inválidas", () => {
    for (const n of [0, -1, Infinity, NaN, 0.01])
        assert.throws(() => checkFit(n, 1, null, 1, 1, null));
});
