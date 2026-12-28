// Panel derecho: propiedades de la selección o resumen del espacio.
import { KINDS, kindOf, heightOf } from "../core/furniture.js";
import { inspect } from "../editor/collisions.js";
import { area, cm, escapeText, warningsFor } from "../editor/renderer.js";

const COLORS = {
    violeta: "#7c3aed",
    azul: "#3b82f6",
    turquesa: "#0d9488",
    verde: "#16a34a",
    naranja: "#e8790d",
    rojo: "#dc2626",
    rosa: "#db2777",
    gris: "#64748b"
};
const NUMBERS = ["width", "depth", "height", "x", "y"];

// Escribe un valor sin pisar el campo que se está editando.
export const fill = (field, value) => {
    if (field !== document.activeElement) field.value = value;
};

export function properties({ get, store }) {
    const kind = get("o-kind");
    for (const [key, { label }] of Object.entries(KINDS)) kind.add(new Option(label, key));
    const colors = get("colors");
    for (const [label, color] of Object.entries(COLORS)) {
        const button = document.createElement("button");
        button.type = "button";
        button.style.background = color;
        button.dataset.color = color;
        button.setAttribute("aria-label", "Color " + label);
        button.onclick = () => store.patch({ color });
        get("o-color").before(button);
    }
    function valid(field) {
        if (field.reportValidity() && field.value.trim() !== "") return true;
        // El valor rechazado se retira al salir del campo.
        field.addEventListener("blur", store.changed, { once: true });
        return false;
    }
    get("o-name").onchange = ({ target }) =>
        valid(target) ? store.patch({ name: target.value.trim() }) : store.changed();
    // El tipo trae su alto habitual.
    kind.onchange = () => store.patch({ kind: kind.value, height: KINDS[kind.value].height });
    get("o-color").onchange = ({ target }) => store.patch({ color: target.value });
    for (const key of NUMBERS)
        get("o-" + key).onchange = ({ target }) =>
            valid(target)
                ? store.patch({ [key]: Math.round(target.valueAsNumber * 10) / 10 })
                : store.changed();
    for (const id of ["rotate", "lock", "delete"])
        get(id).onclick = () => store[id === "delete" ? "remove" : id]();
    get("copy").onclick = () => store.duplicate();
    for (const button of colors.closest(".ed").querySelectorAll("[data-align]"))
        button.onclick = () => store.align(button.dataset.align, +button.dataset.edge);
    for (const button of colors.closest(".ed").querySelectorAll("[data-distribute]"))
        button.onclick = () => store.distribute(button.dataset.distribute);
    get("warnings").onclick = (e) => {
        const button = e.target.closest("button");
        if (button) store.select(button.dataset.indexes.split(",").map(Number));
    };

    return (bad) => {
        const items = store.items,
            count = items.length,
            one = count === 1 ? items[0] : null;
        get("summary").hidden = count > 0;
        get("props").hidden = count === 0;
        get("single").hidden = !one;
        get("props-title").textContent = one
            ? "Objeto"
            : count
              ? count + " seleccionados"
              : "Resumen";
        if (!count) return summary(warningsFor(store.doc, bad));
        if (one) {
            fill(get("o-name"), one.name);
            fill(kind, kindOf(one));
            fill(get("o-color"), one.color);
            for (const key of NUMBERS)
                fill(get("o-" + key), key === "height" ? heightOf(one) : one[key]);
            for (const button of colors.querySelectorAll("button"))
                button.setAttribute("aria-pressed", button.dataset.color === one.color);
            for (const field of get("single").querySelectorAll("input,select,button"))
                field.disabled = one.locked;
        }
        const locked = items.every((o) => o.locked);
        get("lock").querySelector("span:last-child").textContent = locked
            ? "Desbloquear"
            : "Bloquear";
        for (const button of get("props").querySelectorAll(
            "#ed-rotate,#ed-delete,[data-align],[data-distribute]"
        ))
            button.disabled = locked;
        get("align-title").textContent = count > 1 ? "Alinear entre ellos" : "Alinear a la sala";
        get("distribute").hidden = count < 3;
    };

    function summary(warnings) {
        const { width, depth, objects } = store.doc;
        const { used, free } = inspect(store.doc);
        const facts = {
            Espacio: `${cm(width)} × ${cm(depth)} cm`,
            Superficie: area(width * depth),
            Ocupado: `${area(used)} · ${cm((used / (width * depth)) * 100)} %`,
            Libre: area(free),
            Objetos: objects.length
        };
        get("facts").innerHTML = Object.entries(facts)
            .map(([term, value]) => `<dt>${term}</dt><dd>${value}</dd>`)
            .join("");
        get("warnings").innerHTML = warnings.length
            ? warnings
                  .map(
                      (w) =>
                          `<li class="${w.type === "passage" ? "" : "is-error"}"><button type="button" class="ed-item" data-indexes="${w.indexes}"><span class="icon-mask icon-sm icon-warning" aria-hidden="true"></span><span>${escapeText(w.text)}</span></button></li>`
                  )
                  .join("")
            : '<li class="ed-empty">Sin avisos. Todo encaja.</li>';
    }
}
