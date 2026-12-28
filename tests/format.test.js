import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decode } from "../js/core/validation.js";
import { arrange, freeSpot } from "../js/core/packing.js";
import { blockedDoors } from "../js/core/openings.js";
import { narrowPassages } from "../js/core/passages.js";
import { inspect } from "../js/editor/collisions.js";

const object = { name: "A", x: 0, y: 0, width: 4, depth: 5, color: "#000000", locked: false };
const base = { name: "P", width: 10, depth: 10, objects: [object] };
const one = (project) => decode({ encajex: 1, projects: [project] })[0];
const data = (file) => JSON.parse(readFileSync(new URL("../data/" + file, import.meta.url)));

test("un plano de 1.2 no gana campos nuevos", () => {
    const { id, createdAt, updatedAt, ...rest } = one(base);
    assert.ok(id && createdAt && updatedAt);
    assert.deepEqual(rest, base);
});

test("campos nuevos: se aceptan, se validan y el tipo desconocido se descarta", () => {
    const openings = [{ type: "window", wall: "left", offset: 0, width: 2, hinge: "end" }];
    const p = one({
        ...base,
        height: 250,
        passage: 0,
        openings,
        objects: [{ ...object, kind: "sofa", height: 2.5, turn: 3 }]
    });
    assert.equal(p.height, 250);
    assert.equal(p.passage, 0);
    assert.deepEqual(p.openings, [{ type: "window", wall: "left", offset: 0, width: 2 }]);
    assert.equal(p.objects[0].kind, "sofa");
    assert.equal(p.objects[0].turn, 3);
    for (const kind of ["nave", "constructor", 7])
        assert.ok(!("kind" in one({ ...base, objects: [{ ...object, kind }] }).objects[0]));
    const door = { type: "door", wall: "top", offset: 0, width: 1 };
    for (const bad of [
        { height: 0 },
        { height: null },
        { passage: -1 },
        { openings: {} },
        { openings: Array(21).fill(door) },
        { openings: [null] },
        { openings: [{ ...door, type: "arch" }] },
        { openings: [{ ...door, wall: "up" }] },
        { openings: [{ ...door, offset: -1 }] },
        { openings: [{ ...door, swing: "both" }] },
        { objects: [{ ...object, turn: 4 }] },
        { objects: [{ ...object, turn: "1" }] },
        { objects: [{ ...object, height: -2 }] }
    ])
        assert.throws(() => one({ ...base, ...bad }), JSON.stringify(bad));
});

test("freeSpot: primer hueco, sin sitio y puertas", () => {
    const p = { width: 100, depth: 100, objects: [{ x: 0, y: 0, width: 60, depth: 50 }] };
    assert.deepEqual(freeSpot(p, 40, 40), { x: 60, y: 0 });
    assert.equal(freeSpot(p, 90, 90), null);
    const openings = [{ type: "door", wall: "top", offset: 60, width: 40 }];
    assert.deepEqual(freeSpot({ ...p, openings }, 40, 40), { x: 60, y: 40 });
    // Si solo cabe en el barrido de la puerta, se usa.
    assert.deepEqual(freeSpot({ ...p, openings }, 40, 70), { x: 60, y: 0 });
});

test("arrange actualiza turn solo al girar y esquiva las puertas si puede", () => {
    const narrow = { width: 5, depth: 4, objects: [object] };
    assert.equal(arrange(narrow, 0, true).plans[0][0].turn, 1);
    const again = { ...narrow, objects: [{ ...object, turn: 3 }] };
    assert.equal(arrange(again, 0, true).plans[0][0].turn, 0);
    assert.ok(!("turn" in arrange(base, 0, false).plans[0][0]));
    const room = {
        width: 100,
        depth: 100,
        openings: [{ type: "door", wall: "top", offset: 0, width: 40 }],
        objects: [{ ...object, width: 40, depth: 40 }]
    };
    for (const objects of arrange(room, 0, false).plans)
        assert.deepEqual(blockedDoors({ ...room, objects }), []);
    const full = { ...room, objects: [{ ...object, width: 100, depth: 100 }] };
    assert.equal(arrange(full, 0, false).plans.length, 1);
});

test("la habitación demo no tiene solapes, puertas bloqueadas ni pasos estrechos", () => {
    const [room] = decode(data("demos.json"));
    assert.equal(inspect(room).bad.size, 0);
    assert.deepEqual(blockedDoors(room), []);
    assert.deepEqual(narrowPassages(room), []);
});

test("las plantillas llevan huecos válidos", () => {
    for (const t of data("templates.json").filter((t) => t.width))
        assert.ok(one({ ...t, objects: [] }), t.id);
});
