import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../css/variables.css", import.meta.url), "utf8");
function luminance(hex) {
    const [r, g, b] = hex
        .match(/../g)
        .map((pair) => parseInt(pair, 16) / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
for (const [i, part] of css.split(":root").slice(1).entries())
    test("contraste de cuerpo y controles · " + (i ? "oscuro" : "claro"), () => {
        const color = (key) => {
            const value = part.match(new RegExp("--color-" + key + ": #([a-f0-9]+);"))[1];
            return luminance(value.length === 3 ? [...value].map((c) => c + c).join("") : value);
        };
        for (const [a, b] of [
            ["text", "background"],
            ["text-secondary", "surface"],
            ["text-muted", "background"],
            ["primary", "text-inverse"]
        ]) {
            const x = color(a),
                y = color(b);
            assert.ok((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= 4.5, a);
        }
    });
