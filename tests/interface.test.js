import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
const root = new URL("../", import.meta.url);
const read = (file) => readFileSync(new URL(file, root), "utf8");
test("cada vista y módulo local está disponible sin conexión", () => {
    const files = JSON.parse(read("service-worker.js").match(/const files = (\[[\s\S]*?\]);/)[1]);
    assert.equal(files.length, new Set(files).size);
    for (const file of files) assert.ok(readFileSync(new URL(file, root)).length, file);
    for (const dir of ["views", "js", "css", "data"]) {
        for (const name of readdirSync(new URL(dir, root), { recursive: true })) {
            if (/\.(html|js|css|json)$/.test(name))
                assert.ok(files.includes(dir + "/" + name.replaceAll("\\", "/")), name);
        }
    }
});
test("plantillas con iconos locales distintos para garaje y maletero", () => {
    const items = JSON.parse(read("data/templates.json"));
    const icon = (id) => items.find((t) => t.id === id).icon;
    assert.notEqual(icon("garage"), icon("trunk"));
    for (const { icon } of items) {
        assert.ok(read("css/components-icons.css").includes("icon-" + icon + " {"), icon);
        assert.ok(read("assets/icons/lucide/" + icon + ".svg").includes("<svg"));
    }
});
test("diez fragmentos sin identificadores repetidos y etiquetas enlazadas", () => {
    const html = read("index.html");
    const parts = Array.from(html.matchAll(/data-fragment="([^"]+)"/g), (m) =>
        read("views/" + m[1] + ".html")
    );
    assert.equal(parts.length, 10);
    const page = html + parts.join("");
    const ids = Array.from(page.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, id] of page.matchAll(/\sfor="([^"]+)"/g)) assert.ok(ids.includes(id), id);
});
test("el lector puede distinguir medidas del objeto y del espacio", () => {
    const form = read("views/quick.html");
    for (const part of ["objeto", "espacio"])
        assert.equal(form.split("del " + part + ", en centímetros").length - 1, 3);
});
