// Plano interactivo: dibujo (una vez por fotograma), zoom y gestos.
import { draw, frame } from "./renderer.js";
import { bounds, mm } from "./collisions.js";
import * as sel from "./selection.js";
import { snap, clearances } from "../core/guides.js";

const DRAG_PX = 4;

export function createBoard(node, store, { signal, painted, cursor }) {
    const holder = document.createElement("div");
    node.replaceChildren(holder);
    const pointers = new Map();
    let gesture = null,
        draft = null,
        guides = [],
        distances = [],
        pending = 0;
    const size = () => ({ width: node.clientWidth || 600, height: node.clientHeight || 400 });
    const current = () => frame(store.doc, { size: size(), ...store.view });

    function render() {
        pending = 0;
        if (!node.clientWidth) return;
        const { view } = store;
        const result = draw(draft ? { ...store.project, objects: draft } : store.project, {
            ...view,
            size: size(),
            step: view.grid ? view.step : 0,
            theme: "app",
            selected: store.selection,
            guides,
            distances
        });
        holder.innerHTML = result.svg;
        painted(result);
    }
    const paint = () => (pending ||= requestAnimationFrame(render));

    function world(clientX, clientY, f = current()) {
        const rect = node.getBoundingClientRect();
        return { x: f.left + (clientX - rect.left) * f.u, y: f.top + (clientY - rect.top) * f.u };
    }
    function zoomTo(value, point) {
        const { view, doc } = store;
        const fitScale = 1 / (current().u * view.zoom);
        // Hasta 8 px por cm como mínimo, aunque el espacio sea enorme.
        const next = Math.max(0.25, Math.min(Math.max(12, 8 / fitScale), value));
        const center = { x: doc.width / 2 + view.x, y: doc.depth / 2 + view.y };
        const q = point || center,
            factor = next / view.zoom;
        view.x = q.x + (center.x - q.x) / factor - doc.width / 2;
        view.y = q.y + (center.y - q.y) / factor - doc.depth / 2;
        view.zoom = next;
        paint();
    }

    function startMove(origin) {
        const { objects } = store.doc;
        const moving = sel.movable(objects, store.selection);
        if (!moving.length) return null;
        const set = new Set(moving);
        return {
            mode: "move",
            origin,
            box: sel.box(moving.map((i) => objects[i])),
            others: objects.filter((_, i) => !set.has(i)).map(bounds)
        };
    }
    function dragObjects(e, dx, dy) {
        const { view, doc } = store,
            { box, others } = gesture;
        const u = gesture.frame.u;
        let x = box.x + dx * u,
            y = box.y + dy * u;
        if (view.snap) {
            x = Math.round(x / view.step) * view.step;
            y = Math.round(y / view.step) * view.step;
        }
        const room = [mm(doc.width), mm(doc.depth)];
        guides = [];
        if (!e.altKey) {
            const rect = bounds({ ...box, x: sel.round(x), y: sel.round(y) });
            const found = snap(rect, others, room, mm(6 * u));
            x += found.dx / 10;
            y += found.dy / 10;
            guides = found.lines.map(toCm);
        }
        x = sel.clamp(x);
        y = sel.clamp(y);
        draft = sel.move(doc.objects, store.selection, x - box.x, y - box.y);
        distances = clearances(bounds({ ...box, x, y }), others, room).map(toCm);
    }
    const toCm = (l) => ({ ...l, x1: l.x1 / 10, y1: l.y1 / 10, x2: l.x2 / 10, y2: l.y2 / 10 });

    function marquee(e) {
        const rect = node.getBoundingClientRect();
        const box = gesture.marquee;
        const x = Math.min(e.clientX, gesture.origin.x),
            y = Math.min(e.clientY, gesture.origin.y);
        box.style.left = x - rect.left + "px";
        box.style.top = y - rect.top + "px";
        box.style.width = Math.abs(e.clientX - gesture.origin.x) + "px";
        box.style.height = Math.abs(e.clientY - gesture.origin.y) + "px";
        const a = world(x, y),
            b = world(Math.max(e.clientX, gesture.origin.x), Math.max(e.clientY, gesture.origin.y));
        const inside = [...store.doc.objects.keys()].filter((i) => {
            const o = store.doc.objects[i];
            return o.x < b.x && o.x + o.width > a.x && o.y < b.y && o.y + o.depth > a.y;
        });
        store.selection = new Set([...gesture.base, ...inside]);
        paint();
    }

    function cancel() {
        gesture?.marquee?.remove();
        gesture = draft = null;
        guides = [];
        distances = [];
        node.classList.remove("is-panning");
        paint();
    }
    const pinchState = () => {
        const [a, b] = [...pointers.values()];
        return {
            distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
            x: (a.x + b.x) / 2,
            y: (a.y + b.y) / 2
        };
    };

    function down(e) {
        if (e.button > 1) return;
        e.preventDefault();
        node.focus({ preventScroll: true, focusVisible: false });
        node.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size > 1) {
            cancel();
            if (pointers.size === 2) gesture = { mode: "pinch", last: pinchState() };
            return;
        }
        const origin = { x: e.clientX, y: e.clientY };
        const index = Number(e.target.closest("[data-index]")?.dataset.index ?? -1);
        const additive = e.shiftKey || e.ctrlKey || e.metaKey || store.multi;
        const pan = { mode: "pan", origin, view: { ...store.view } };
        if (e.button === 1 || board.space.down) gesture = pan;
        else if (index >= 0) {
            const selected = store.selection.has(index);
            if (additive) store.toggle(index);
            else if (!selected) store.select([index]);
            gesture = store.selection.has(index) ? startMove(origin) : null;
            if (gesture && !additive && selected) gesture.only = index;
        } else if (e.shiftKey) {
            const box = document.createElement("div");
            box.className = "ed-marquee";
            node.append(box);
            gesture = { mode: "marquee", origin, marquee: box, base: [...store.selection] };
        } else gesture = { ...pan, deselect: !store.multi };
        if (gesture) gesture.frame = current();
    }
    function moveTo(e) {
        if (e.pointerType === "mouse" || pointers.size) cursor(world(e.clientX, e.clientY));
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (!gesture) return;
        if (gesture.mode === "pinch") {
            const next = pinchState(),
                { last } = gesture;
            const u = current().u;
            store.view.x -= (next.x - last.x) * u;
            store.view.y -= (next.y - last.y) * u;
            zoomTo((store.view.zoom * next.distance) / last.distance, world(next.x, next.y));
            gesture.last = next;
            return;
        }
        const dx = e.clientX - gesture.origin.x,
            dy = e.clientY - gesture.origin.y;
        if (!gesture.moved && Math.hypot(dx, dy) < DRAG_PX) return;
        gesture.moved = true;
        if (gesture.mode === "marquee") return marquee(e);
        if (gesture.mode === "pan") {
            node.classList.add("is-panning");
            store.view.x = gesture.view.x - dx * gesture.frame.u;
            store.view.y = gesture.view.y - dy * gesture.frame.u;
        } else dragObjects(e, dx, dy);
        paint();
    }
    function up(e) {
        if (!pointers.delete(e.pointerId)) return;
        const done = gesture;
        if (!done || pointers.size) {
            if (!pointers.size) cancel();
            return;
        }
        const objects = draft;
        cancel();
        if (e.type === "pointercancel") return;
        if (done.mode === "move" && objects) store.commit({ objects });
        else if (done.mode === "marquee") store.changed();
        else if (!done.moved && done.only !== undefined) store.select([done.only]);
        else if (!done.moved && done.deselect && store.selection.size) store.select([]);
    }
    const on = (type, fn, options) => node.addEventListener(type, fn, { signal, ...options });
    on("pointerdown", down);
    on("pointermove", moveTo);
    on("pointerup", up);
    on("pointercancel", up);
    on("lostpointercapture", up);
    on("pointerleave", () => cursor(null));
    on(
        "wheel",
        (e) => {
            e.preventDefault();
            const lines = e.deltaMode === 1 ? 16 : 1;
            const speed = e.ctrlKey ? 0.01 : 0.0015;
            zoomTo(
                store.view.zoom * Math.exp(-e.deltaY * lines * speed),
                world(e.clientX, e.clientY)
            );
        },
        { passive: false }
    );
    const resize = new ResizeObserver(paint);
    resize.observe(node);
    signal.addEventListener("abort", () => {
        resize.disconnect();
        cancelAnimationFrame(pending);
    });

    const board = {
        node,
        space: { down: false },
        paint,
        world,
        current,
        zoomBy: (factor) => zoomTo(store.view.zoom * factor),
        fit() {
            Object.assign(store.view, { zoom: 1, x: 0, y: 0 });
            paint();
        },
        // Ctrl + flechas: desplaza la vista una décima.
        nudge(x, y) {
            const step = Math.max(store.doc.width, store.doc.depth) / (10 * store.view.zoom);
            store.view.x += x * step;
            store.view.y += y * step;
            paint();
        }
    };
    return board;
}
