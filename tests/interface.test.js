import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { checkFit } from "../js/core/geometry.js";
import { fitOpenings } from "../js/features/projects.js";
import { projectFromCheck } from "../js/features/quick-check.js";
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
test("once fragmentos sin identificadores repetidos y etiquetas enlazadas", () => {
    const html = read("index.html");
    const parts = Array.from(html.matchAll(/data-fragment="([^"]+)"/g), (m) =>
        read("views/" + m[1] + ".html")
    );
    assert.equal(parts.length, 11);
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
test("ningún módulo usa alert, confirm ni prompt", () => {
    for (const name of readdirSync(new URL("js", root), { recursive: true })) {
        if (!name.endsWith(".js")) continue;
        assert.doesNotMatch(read("js/" + name.replaceAll("\\", "/")), /(?<![.\w])(alert|prompt)\(/);
    }
});
test("los huecos de la plantilla se limitan a la pared nueva", () => {
    const openings = [{ type: "door", wall: "top", offset: 300, width: 90 }];
    assert.deepEqual(fitOpenings(openings, 200, 100)[0], { ...openings[0], offset: 110 });
    assert.deepEqual(fitOpenings(openings, 50, 100)[0], { ...openings[0], offset: 0, width: 50 });
});
test("la comprobación rápida se convierte en proyecto con el objeto girado", () => {
    const values = [200, 100, 250, 80, 150, 90];
    const p = projectFromCheck(values, checkFit(...values, true));
    assert.deepEqual([p.width, p.depth, p.height], [200, 100, 250]);
    const [object] = p.objects;
    assert.deepEqual([object.width, object.depth, object.height, object.turn], [150, 80, 90, 1]);
});
