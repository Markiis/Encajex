import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initNavigation } from "../js/ui/navigation.js";

test("Recargar #inicio no roba el foco. Navegar enfoca el título", (t) => {
    let focused = 0;
    let navigate;
    globalThis.window = {
        location: { hash: "#inicio" },
        scrollTo() {},
        addEventListener(event, fn) {
            if (event === "hashchange") navigate = fn;
        }
    };
    globalThis.document = {
        getElementById: () => null,
        querySelectorAll: () => [],
        querySelector: () => ({ focus: () => focused++ })
    };
    t.after(() => {
        delete globalThis.window;
        delete globalThis.document;
    });
    initNavigation();
    assert.equal(focused, 0);
    globalThis.window.location.hash = "#ayuda";
    navigate();
    assert.equal(focused, 1);
});

test("Live Server tiene un único punto de inyección y el planificador conserva su contenido", () => {
    const modes = readFileSync(new URL("../views/modes.html", import.meta.url), "utf8");
    assert.equal(modes.match(/<\/body>/gi)?.length, 1);
    const card = modes.split("mode-card-planner")[1].split("</article>")[0];
    assert.match(card, /Crea y experimenta/);
    assert.match(card, /Planificador visual/);
    assert.match(card, /mode-card-description/);
    assert.equal(card.match(/<li>/g)?.length, 3);
    assert.match(card, /href="#nuevo-proyecto"/);
    assert.match(card, /Crear distribución/);
});
