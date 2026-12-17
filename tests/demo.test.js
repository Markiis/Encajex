import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decode } from "../js/core/validation.js";
import { draw } from "../js/editor/renderer.js";
import { arrange } from "../js/core/packing.js";
const [room, trunk] = decode(
    JSON.parse(readFileSync(new URL("../data/demos.json", import.meta.url), "utf8"))
);
test("demo de dormitorio sin conflictos y SVG con texto escapado", () => {
    assert.equal(draw(room).bad.size, 0);
    const item = { ...room.objects[0], name: '<script> & "abc"' };
    assert.ok(!draw({ ...room, objects: [item] }).svg.includes("<script>"));
});
test("reto de maletero con separación", () => {
    assert.equal(draw(trunk).bad.size, 3);
    const { plans } = arrange(trunk, 2, true);
    assert.ok(plans.length);
    for (const objects of plans) assert.equal(draw({ ...trunk, objects }).bad.size, 0);
});
