import test from "node:test";
import assert from "node:assert/strict";
import { snap, clearances } from "../js/core/guides.js";

const room = [4000, 3000];

test("alinea bordes y la línea cubre ambos objetos", () => {
    const other = [1000, 200, 1500, 700];
    const result = snap([1008, 1500, 1808, 2000], [other], room, 20);
    assert.equal(result.dx, -8);
    assert.equal(result.dy, 0);
    assert.deepEqual(result.lines, [{ x1: 1000, y1: 200, x2: 1000, y2: 2000 }]);
});

test("alinea con la sala, respeta la tolerancia y desempata por cercanía", () => {
    assert.equal(snap([15, 500, 515, 900], [], room, 20).dx, -15);
    assert.deepEqual(snap([300, 500, 800, 900], [], { width: 4000, depth: 3000 }, 20), {
        dx: 0,
        dy: 0,
        lines: []
    });
    const near = [1010, 1000, 1400, 1100],
        far = [990, 2500, 1340, 2600];
    assert.equal(snap([1000, 500, 1600, 900], [far, near], room, 20).dx, 10);
});

test("distancias libres en cuatro direcciones, sin las nulas", () => {
    const found = clearances([0, 1000, 500, 1500], [[900, 1200, 1000, 1800]], room);
    assert.deepEqual(
        found.map((c) => c.value),
        [40, 100, 150]
    );
    assert.deepEqual(found[0], { x1: 500, y1: 1350, x2: 900, y2: 1350, value: 40 });
});
