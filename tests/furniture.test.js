import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KINDS, kindOf, heightOf, symbol, parts, turned } from "../js/core/furniture.js";

const read = (file) => JSON.parse(readFileSync(new URL("../data/" + file, import.meta.url)));
const SIZES = [0.1, 1, 60, 200, 100000];

test("tipos desconocidos, alto por defecto y medidas sin girar", () => {
    assert.ok(Object.keys(KINDS).length >= 35);
    for (const kind of [undefined, "constructor", "__proto__", "nave"])
        assert.equal(kindOf({ kind }), "box");
    assert.equal(heightOf({ kind: "fridge" }), KINDS.fridge.height);
    assert.equal(heightOf({ kind: "fridge", height: 9 }), 9);
    assert.deepEqual(turned({ width: 1, depth: 2 }), { w: 1, d: 2, turn: 0 });
    assert.deepEqual(turned({ width: 1, depth: 2, turn: 3 }), { w: 2, d: 1, turn: 3 });
});

test("todos los símbolos son finitos y sin medidas negativas en proporciones extremas", () => {
    for (const kind of Object.keys(KINDS))
        for (const w of SIZES)
            for (const d of SIZES) {
                const svg = symbol(kind, w, d, Math.max(w, d) / 600);
                assert.ok(svg.includes("currentColor"), kind);
                assert.doesNotMatch(svg, /NaN|Infinity|undefined/, kind);
                assert.doesNotMatch(svg, /(width|height|rx|ry|r)="-/, kind);
            }
});

test("las piezas 3D quedan dentro de la caja del mueble", () => {
    const eps = 1e-6;
    for (const kind of Object.keys(KINDS))
        for (const size of SIZES) {
            const list = parts(kind, size, 100, 70);
            assert.ok(list.length, kind);
            for (const b of list) {
                for (const [from, span, max] of [
                    [b.x, b.w, size],
                    [b.y, b.d, 100],
                    [b.z, b.h, 70]
                ])
                    assert.ok(from >= 0 && span > 0 && from + span <= max * (1 + eps), kind);
                assert.ok(Math.abs(b.tone) <= 1);
            }
        }
});

test("catálogo y demos usan tipos existentes", () => {
    const catalog = Object.values(read("objects.json")).flat();
    assert.ok(catalog.length >= 45 && catalog.length <= 60);
    for (const [name, width, depth, height, kind] of catalog)
        assert.ok(width > 0 && depth > 0 && height > 0 && Object.hasOwn(KINDS, kind), name);
    for (const p of read("demos.json").projects)
        for (const o of p.objects) assert.ok(Object.hasOwn(KINDS, o.kind), o.name);
});
