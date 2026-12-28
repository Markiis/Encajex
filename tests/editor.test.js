import test from "node:test";
import assert from "node:assert/strict";
import * as sel from "../js/editor/selection.js";
import { draw, frame } from "../js/editor/renderer.js";

const box = (x, y, width = 10, depth = 10, more) => ({
    name: "A",
    color: "#7c3aed",
    x,
    y,
    width,
    depth,
    locked: false,
    ...more
});
const room = { width: 200, depth: 100 };

test("mover y girar no tocan los bloqueados", () => {
    const items = [box(0, 0, 30, 10), box(50, 50, 10, 10, { locked: true })];
    const moved = sel.move(items, new Set([0, 1]), 5.04, 0);
    assert.equal(moved[0].x, 5);
    assert.equal(moved[1], items[1]);
    const [turned] = sel.rotate(items, new Set([0]));
    assert.deepEqual(
        [turned.x, turned.y, turned.width, turned.depth, turned.turn],
        [10, -10, 10, 30, 1]
    );
});
test("alinear a la sala y entre objetos", () => {
    const items = [box(5, 5), box(40, 30, 20)];
    assert.equal(sel.align(items, new Set([0]), "x", 2, room)[0].x, 190);
    const among = sel.align(items, new Set([0, 1]), "x", 2, null);
    assert.deepEqual(
        among.map((o) => o.x),
        [50, 40]
    );
});
test("distribuir deja huecos iguales y conserva los extremos", () => {
    const items = [box(0, 0), box(90, 0), box(20, 0)];
    assert.deepEqual(
        sel.distribute(items, new Set([0, 1, 2]), "x").map((o) => o.x),
        [0, 90, 45]
    );
    assert.equal(sel.distribute(items, new Set([0, 1]), "x"), items);
});
test("las copias se desplazan sin salirse de la sala", () => {
    const [copy] = sel.copies([box(190, 0, 10, 10, { locked: true })], room, 10);
    assert.deepEqual([copy.x, copy.y, copy.locked], [190, 10, false]);
});
test("el dibujo admite selección, ids únicos y espacios extremos", () => {
    const p = { ...room, objects: [box(0, 0), box(50, 50)] };
    const first = draw(p, { selected: new Set([0, 1]), step: 10 }).svg;
    const second = draw(p, { selected: [0], step: 10 }).svg;
    const id = (svg) => svg.match(/<pattern id="(\w+)"/)[1];
    assert.notEqual(id(first), id(second));
    assert.ok(!first.includes("var("));
    for (const side of [0.1, 100000]) {
        const { svg } = draw({ width: side, depth: side, objects: [] }, { step: 10 });
        assert.ok(!/NaN|Infinity/.test(svg));
    }
    const view = frame(room, { size: { width: 800, height: 600 } });
    assert.equal(view.left + view.vw / 2, 100);
});
