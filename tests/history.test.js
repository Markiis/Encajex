import test from "node:test";
import assert from "node:assert/strict";
import { history } from "../js/editor/history.js";
test("edición tras deshacer descarta la rama anterior", () => {
    const h = history([]);
    h.push([1]);
    h.undo();
    h.redo();
    assert.deepEqual(h.value, [1]);
    h.undo();
    h.push([2]);
    assert.ok(!h.redoable);
});
