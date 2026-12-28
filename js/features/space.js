// Panel "Espacio": medidas de la sala, paso mínimo, puertas y ventanas.
import { showToast } from "../ui/toast.js";
import { fill } from "./properties.js";

const WALLS = { top: "Superior", right: "Derecha", bottom: "Inferior", left: "Izquierda" };
const round = (n) => Math.round(n * 10) / 10;
const options = (map) =>
    Object.entries(map)
        .map(([value, label]) => `<option value="${value}">${label}</option>`)
        .join("");
const select = (key, label, map) =>
    `<label class="ed-field"><span>${label}</span><select data-key="${key}">${options(map)}</select></label>`;
const number = (key, label, min) =>
    `<label class="ed-field"><span>${label} (cm)</span><input data-key="${key}" type="number" step="0.1" min="${min}" max="100000" required /></label>`;

export function spacePanel({ get, store }) {
    const dims = { "room-width": "width", "room-depth": "depth", "room-height": "height" };
    for (const [id, key] of Object.entries(dims))
        get(id).onchange = ({ target }) =>
            target.reportValidity() && target.value
                ? store.commit({ [key]: round(target.valueAsNumber) })
                : store.changed();
    get("passage-on").onchange = ({ target }) => store.commit({ passage: target.checked ? 60 : 0 });
    get("passage").onchange = ({ target }) =>
        target.reportValidity() && target.value
            ? store.commit({ passage: round(target.valueAsNumber) })
            : store.changed();

    const openings = () => store.doc.openings || [];
    function add(type) {
        const list = openings();
        if (list.length >= 20)
            return showToast({ title: "Máximo de 20 puertas y ventanas", type: "warning" });
        const door = type === "door";
        const walls = door
            ? ["bottom", "right", "left", "top"]
            : ["top", "left", "right", "bottom"];
        const wall = walls[list.filter((h) => h.type === type).length % 4];
        const length = wall === "top" || wall === "bottom" ? store.doc.width : store.doc.depth;
        const width = Math.min(door ? 80 : 120, length);
        store.commit({
            openings: [
                ...list,
                {
                    type,
                    wall,
                    offset: round((length - width) / 2),
                    width,
                    ...(door && { hinge: "start", swing: "in" })
                }
            ]
        });
    }
    get("door").onclick = () => add("door");
    get("window").onclick = () => add("window");

    const list = get("openings");
    list.onchange = ({ target }) => {
        const i = +target.closest("[data-opening]").dataset.opening,
            { key } = target.dataset;
        if (!target.reportValidity() || target.value === "") return store.changed();
        const value = target.type === "number" ? round(target.valueAsNumber) : target.value;
        store.commit({
            openings: openings().map((h, n) => (n === i ? { ...h, [key]: value } : h))
        });
    };
    list.onclick = (e) => {
        const button = e.target.closest("[data-remove]");
        if (!button) return;
        store.commit({ openings: openings().filter((_, n) => n !== +button.dataset.remove) });
        get("door").focus();
    };
    let shape;
    return () => {
        const { doc } = store;
        for (const [id, key] of Object.entries(dims)) fill(get(id), doc[key] ?? 250);
        get("passage-on").checked = doc.passage > 0;
        get("passage-row").hidden = !doc.passage;
        fill(get("passage"), doc.passage || 60);
        const items = openings();
        const next = items.map((h) => h.type).join();
        // Solo se reconstruye si cambia la lista: así no se pierde el foco.
        if (next !== shape) {
            shape = next;
            const count = { door: 0, window: 0 };
            list.innerHTML = items
                .map((h, i) => {
                    const title = (h.type === "door" ? "Puerta " : "Ventana ") + ++count[h.type];
                    return `<li data-opening="${i}"><fieldset><legend>${title}</legend>${select("wall", "Pared", WALLS)}${number("offset", "Posición", 0)}${number("width", "Ancho", 0.1)}${h.type === "door" ? select("hinge", "Bisagra", { start: "Inicio", end: "Final" }) + select("swing", "Apertura", { in: "Hacia dentro", out: "Hacia fuera" }) : ""}<button type="button" class="ed-button ed-danger" data-remove="${i}">Eliminar ${title.toLowerCase()}</button></fieldset></li>`;
                })
                .join("");
        }
        items.forEach((h, i) => {
            for (const field of list.querySelectorAll(`[data-opening="${i}"] [data-key]`))
                fill(
                    field,
                    h[field.dataset.key] ?? (field.dataset.key === "swing" ? "in" : "start")
                );
        });
    };
}
