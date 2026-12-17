import test from "node:test";
import assert from "node:assert/strict";
import { decode } from "../js/core/validation.js";
test("las copias regeneran claves y descartan campos externos", () => {
    const p = { name: "A", width: 10, depth: 10, objects: [], extra: 1 };
    const [a, b] = decode({ encajex: 1, projects: [p, p] });
    assert.notEqual(a.id, b.id);
    assert.ok(!a.extra);
});
test("rechaza colores no seguros y dimensiones inválidas", () => {
    const p = { name: "A", width: 10, depth: 10, objects: [] };
    p.objects.push({ ...p, x: 0, y: 0, color: "url(x)", locked: false });
    assert.throws(() => decode({ encajex: 1, projects: [p] }));
    assert.throws(() => decode({ encajex: 1, projects: [{ ...p, width: -1, objects: [] }] }));
});
