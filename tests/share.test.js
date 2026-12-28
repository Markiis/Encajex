import test from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { encodeShare, decodeShare } from "../js/core/share.js";

const project = {
    id: "x",
    createdAt: 1,
    updatedAt: 2,
    name: "Habitación ñ",
    width: 400,
    depth: 300,
    passage: 60,
    openings: [{ type: "door", wall: "top", offset: 0, width: 80 }],
    objects: [
        { name: "A", x: 0, y: 0, width: 10, depth: 10, color: "#000000", locked: false, turn: 1 }
    ]
};
const pack = (text) => deflateRawSync(text).toString("base64url");

test("ida y vuelta: conserva el plano y regenera id y fechas", async () => {
    const text = await encodeShare(project);
    assert.match(text, /^[\w-]+$/);
    const { id, createdAt, updatedAt, ...rest } = await decodeShare(text);
    const original = { ...project };
    for (const key of ["id", "createdAt", "updatedAt"]) delete original[key];
    assert.deepEqual(rest, original);
    assert.notEqual(id, "x");
    assert.ok(createdAt > 2 && updatedAt > 2);
});

test("truncado, inválido o con caracteres extraños", async () => {
    const text = await encodeShare(project);
    for (const bad of [
        "",
        undefined,
        "***",
        text.slice(0, 20),
        pack("no es json"),
        pack("null"),
        pack(JSON.stringify({ encajex: 1, projects: [] })),
        pack(JSON.stringify({ encajex: 1, projects: [{ ...project, width: -1 }] }))
    ])
        await assert.rejects(decodeShare(bad), /dañado/);
});

test("una bomba de compresión se corta", async () => {
    await assert.rejects(decodeShare(pack(" ".repeat(5_000_000))), /demasiado grande/);
    await assert.rejects(decodeShare("A".repeat(2_000_000)), /demasiado grande/);
});
