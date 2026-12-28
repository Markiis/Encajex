// Estado del editor: documento con historial, selección, vista y guardado.
import { history } from "./history.js";
import * as sel from "./selection.js";
import { freeSpot } from "../core/packing.js";
import { showToast } from "../ui/toast.js";

const FIELDS = ["width", "depth", "height", "passage", "openings", "objects"];
// El portapapeles vive en el módulo: sirve para pegar en otro proyecto.
let clipboard = [],
    pastes = 0;

const snapshot = (p) =>
    Object.fromEntries(FIELDS.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));

export function createEditor(project, save) {
    const log = history(snapshot(project));
    let name = project.name,
        revision = 0;
    const store = {
        selection: new Set(),
        view: { zoom: 1, x: 0, y: 0, step: 10, grid: true, snap: false },
        multi: false,
        changed: () => {},
        saved: () => {},
        get doc() {
            return log.value;
        },
        get project() {
            return { ...project, name, ...log.value };
        },
        get items() {
            return [...store.selection].map((i) => log.value.objects[i]);
        },
        get undoable() {
            return log.undoable;
        },
        get redoable() {
            return log.redoable;
        },
        select(indexes) {
            store.selection = new Set(indexes);
            store.changed();
        },
        toggle(i) {
            const next = new Set(store.selection);
            if (!next.delete(i)) next.add(i);
            store.select(next);
        },
        commit(changes) {
            const next = { ...log.value, ...changes };
            if (JSON.stringify(next) === JSON.stringify(log.value)) return store.changed();
            log.push(next);
            persist();
        },
        undo: () => travel("undo"),
        redo: () => travel("redo"),
        rename(value) {
            const next = value.trim().slice(0, 80);
            if (!next || next === name) return;
            name = next;
            persist();
        },
        add(item, at) {
            const { objects, width, depth } = log.value;
            if (objects.length >= sel.LIMIT) return full();
            const object = {
                name: "Objeto " + (objects.length + 1),
                color: "#7c3aed",
                width: Math.min(50, width),
                depth: Math.min(50, depth),
                ...item,
                locked: false
            };
            const spot = !at && freeSpot(store.project, object.width, object.depth);
            const center = at || {
                x: width / 2 + store.view.x,
                y: depth / 2 + store.view.y
            };
            const fit = (v, size, max) =>
                sel.round(Math.max(0, Math.min(v - size / 2, max - size)));
            object.x = spot ? spot.x : fit(center.x, object.width, width);
            object.y = spot ? spot.y : fit(center.y, object.depth, depth);
            store.selection = new Set([objects.length]);
            store.commit({ objects: [...objects, object] });
        },
        move(dx, dy) {
            store.commit({ objects: sel.move(log.value.objects, store.selection, dx, dy) });
        },
        rotate() {
            store.commit({ objects: sel.rotate(log.value.objects, store.selection) });
        },
        patch(changes) {
            const moving = new Set(sel.movable(log.value.objects, store.selection));
            store.commit({
                objects: log.value.objects.map((o, i) => (moving.has(i) ? { ...o, ...changes } : o))
            });
        },
        lock() {
            const locked = !store.items.every((o) => o.locked);
            store.commit({
                objects: log.value.objects.map((o, i) =>
                    store.selection.has(i) ? { ...o, locked } : o
                )
            });
        },
        remove() {
            const gone = new Set(sel.movable(log.value.objects, store.selection));
            if (!gone.size) return;
            store.selection = new Set();
            store.commit({ objects: log.value.objects.filter((_, i) => !gone.has(i)) });
        },
        align(axis, edge) {
            const { objects, width, depth } = log.value;
            const room = store.selection.size > 1 ? null : { width, depth };
            store.commit({ objects: sel.align(objects, store.selection, axis, edge, room) });
        },
        distribute(axis) {
            store.commit({
                objects: sel.distribute(log.value.objects, store.selection, axis)
            });
        },
        copy() {
            if (!store.selection.size) return;
            clipboard = structuredClone(store.items);
            pastes = 0;
        },
        paste() {
            insert(clipboard, 10 * ++pastes);
        },
        duplicate() {
            insert(store.items, 10);
        }
    };
    const full = () =>
        showToast({ title: `Máximo de ${sel.LIMIT} objetos por plano`, type: "warning" });
    function insert(items, offset) {
        const { objects } = log.value;
        if (!items.length) return;
        if (objects.length + items.length > sel.LIMIT) return full();
        store.selection = new Set(items.map((_, i) => objects.length + i));
        store.commit({ objects: [...objects, ...sel.copies(items, log.value, offset)] });
    }
    function travel(method) {
        if (!log[method + "able"]) return;
        log[method]();
        const { length } = log.value.objects;
        store.selection = new Set([...store.selection].filter((i) => i < length));
        persist();
    }
    async function persist() {
        store.changed();
        const id = ++revision;
        store.saved("saving");
        try {
            await save(store.project);
            if (id === revision) store.saved("saved");
        } catch {
            if (id === revision) store.saved("error");
        }
    }
    return store;
}
