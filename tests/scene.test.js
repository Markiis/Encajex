import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { scene } from "../js/core/scene.js";
import { decode } from "../js/core/validation.js";
import { KINDS } from "../js/core/furniture.js";

const [room] = decode(JSON.parse(readFileSync(new URL("../data/demos.json", import.meta.url))));
const item = (x, y, color, extra) => ({
    name: "A",
    x,
    y,
    width: 100,
    depth: 100,
    color,
    locked: false,
    ...extra
});
const viewBox = (svg) => svg.match(/viewBox="([^"]+)"/)[1];

test("de atrás hacia delante según el azimut", () => {
    const p = {
        width: 400,
        depth: 400,
        objects: [item(0, 250, "#00ff00"), item(0, 0, "#ff0000")]
    };
    const order = (azimuth) => {
        const svg = scene(p, { azimuth });
        return svg.indexOf('fill="#ff') < svg.search(/fill="#[0-9a-f]{2}ff/);
    };
    assert.ok(order(0));
    assert.ok(!order(180));
});

test("sin NaN en cualquier ángulo, encuadre estable y nombres escapados", () => {
    const p = { ...room, objects: [{ ...room.objects[0], name: '<b>"' }] };
    const first = viewBox(scene(p));
    for (let azimuth = -90; azimuth <= 450; azimuth += 45) {
        const svg = scene(p, { azimuth, labels: true });
        assert.equal(viewBox(svg), first);
        assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
        assert.ok(!svg.includes("<b>"));
    }
    assert.ok(!scene(p).includes("<text"));
    assert.match(scene(p), /role="img" aria-label="/);
});

test("medidas extremas y huecos en salas diminutas", () => {
    for (const size of [0.1, 100000]) {
        const p = {
            width: size,
            depth: size,
            height: size,
            objects: [item(0, 0, "#123456", { width: size, depth: size, turn: 1 })],
            openings: [{ type: "window", wall: "top", offset: 0, width: 80 }]
        };
        assert.doesNotMatch(scene(p), /NaN|Infinity/);
    }
});

test("150 objetos en un tiempo razonable", () => {
    const kinds = Object.keys(KINDS);
    const objects = Array.from({ length: 150 }, (_, i) =>
        item((i % 15) * 110, Math.floor(i / 15) * 110, "#7c3aed", {
            kind: kinds[i % kinds.length]
        })
    );
    const p = { width: 1700, depth: 1200, objects };
    const times = Array.from({ length: 9 }, () => {
        const start = performance.now();
        scene(p);
        return performance.now() - start;
    }).sort((a, b) => a - b);
    // Holgura para máquinas cargadas; el objetivo es 16-20 ms.
    assert.ok(times[4] < 100, "mediana " + times[4]);
});
