// Atajos del editor. Nunca actúan dentro de campos ni diálogos.
export function keyboard(store, board, signal) {
    const arrows = {
        arrowup: [0, -1],
        arrowdown: [0, 1],
        arrowleft: [-1, 0],
        arrowright: [1, 0]
    };
    const space = { down: false };
    addEventListener(
        "keydown",
        (e) => {
            if (e.defaultPrevented || document.querySelector("dialog[open]")) return;
            if (e.target.closest?.("input,select,textarea,[contenteditable],[role=tab]")) return;
            const k = e.key.toLowerCase(),
                command = e.ctrlKey || e.metaKey;
            const act = (fn) => {
                e.preventDefault();
                fn();
            };
            if (e.altKey) return;
            if (command) {
                if (k === "z") return act(e.shiftKey ? store.redo : store.undo);
                if (k === "y") return act(store.redo);
                if (k === "a") return act(() => store.select(store.doc.objects.keys()));
                if (k === "d") return act(store.duplicate);
                if (k === "c" && !String(getSelection())) return act(store.copy);
                if (k === "v") return act(store.paste);
                if (arrows[k]) return act(() => board.nudge(...arrows[k]));
                return;
            }
            if (k === " " && (e.target === board.node || e.target === document.body)) {
                space.down = true;
                return e.preventDefault();
            }
            if (arrows[k]) {
                if (!store.selection.size) return;
                const d = e.shiftKey ? 10 : 1;
                return act(() => store.move(arrows[k][0] * d, arrows[k][1] * d));
            }
            if (k === "r") return act(store.rotate);
            if (k === "delete" || k === "backspace") return act(store.remove);
            if (k === "escape") return act(() => store.select([]));
            if (k === "0") return act(board.fit);
            if (k === "3") return act(board.toggle3d);
            if (k === "+") return act(() => board.zoomBy(1.25));
            if (k === "-") return act(() => board.zoomBy(0.8));
        },
        { signal }
    );
    addEventListener("keyup", (e) => e.key === " " && (space.down = false), { signal });
    addEventListener("blur", () => (space.down = false), { signal });
    return space;
}
