import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeBackup, readBackup } from "../js/core/backup-zip.js";
import { decode } from "../js/core/validation.js";
const demos = JSON.parse(readFileSync(new URL("../data/demos.json", import.meta.url), "utf8"));
test("ZIP con varios proyectos, tildes y objetos", async () => {
    const zip = await makeBackup(demos.projects);
    assert.equal(zip.type, "application/zip");
    const data = await readBackup(zip);
    assert.deepEqual(data, demos);
    assert.equal(decode(data).length, demos.projects.length);
});
test("compatibilidad con JSON y copias vacías", async () => {
    assert.deepEqual(await readBackup(new Blob([JSON.stringify(demos)])), demos);
    assert.deepEqual(decode(await readBackup(await makeBackup([]))), []);
});
test("rechaza copias truncadas, con ruta alterada o CRC incorrecto", async () => {
    const zip = await makeBackup(demos.projects);
    await assert.rejects(readBackup(zip.slice(0, -1)));
    const bytes = new Uint8Array(await zip.arrayBuffer());
    bytes[30] = 47;
    await assert.rejects(readBackup(new Blob([bytes])));
    const corrupt = new Uint8Array(await zip.arrayBuffer());
    corrupt[14] ^= 1;
    corrupt[corrupt.length - 22 - 60 + 16] ^= 1;
    await assert.rejects(readBackup(new Blob([corrupt])));
});
test("rechaza archivos grandes antes de leerlos", async () => {
    await assert.rejects(readBackup({ size: 51_000_000 }), /dañada/);
});
