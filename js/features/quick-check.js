import { checkFit } from "../core/geometry.js";
import { preview } from "../ui/preview.js";

const n = (value) => value.toLocaleString("es-ES", { maximumFractionDigits: 2 });

function margin(value) {
    return value < 0 ? `Faltan ${n(-value)} cm` : `Sobran ${n(value)} cm`;
}

function element(tag, text, className = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;
    return node;
}

function marginList(r) {
    const list = document.createElement("dl");
    list.className = "margin-list";
    const rows = [
        ["Ancho", margin(r.x), r.x < 0],
        ["Fondo", margin(r.y), r.y < 0],
        ["Alto", r.height === null ? "Sin comprobar" : margin(r.height), r.height < 0],
        ["Superficie", `Ocupa el ${n(r.percent)} %`, false]
    ];
    for (const [label, value, short] of rows) {
        const row = document.createElement("div");
        if (short) row.className = "is-short";
        row.append(element("dt", label), element("dd", value));
        list.append(row);
    }
    return list;
}

export function projectFromCheck([w, d, h, , , c], r) {
    const object = { name: "Objeto", width: r.a, depth: r.b, x: 0, y: 0 };
    Object.assign(object, { color: "#7c3aed", locked: false });
    if (c !== null) object.height = c;
    if (r.turned) object.turn = 1;
    const project = { name: "Comprobación rápida", width: w, depth: d, objects: [object] };
    if (h !== null) project.height = h;
    return project;
}

export function initQuickCheck(makeProject) {
    const form = document.querySelector("#quick-check-form"),
        box = document.querySelector("#quick-check-preview"),
        result = document.querySelector("#quick-check-result");
    result.role = "region";
    result.tabIndex = -1;
    function clear() {
        result.setAttribute("aria-label", "Resultado de la comprobación");
        box.replaceChildren(
            element("p", "Completa las medidas para comprobar el encaje.", "space-preview-message")
        );
        result.className = "verdict";
        result.replaceChildren(element("p", "Aquí aparecerá el resultado de la comprobación."));
    }
    clear();
    form.onreset = form.oninput = clear;
    form.onsubmit = (e) => {
        e.preventDefault();
        const values = Array.from(form.querySelectorAll("input[type=number]"), (i) =>
            i.value ? i.valueAsNumber : null
        );
        try {
            const [w, d] = values,
                r = checkFit(...values, form.querySelector("input[type=checkbox]").checked);
            preview(box, w, d, r.a, r.b, r.ok);
            const title = r.ok ? "Cabe" : "No cabe";
            const note = [
                r.ok ? "" : "No encaja con los giros permitidos.",
                r.turned ? "Gira 90°." : "Orientación original.",
                r.height === null ? "Falta comprobar la altura." : ""
            ]
                .filter(Boolean)
                .join(" ");
            result.className = "verdict " + (r.ok ? "is-ok" : "is-bad");
            result.replaceChildren(
                element("h3", title, "verdict-title"),
                element("p", note),
                marginList(r)
            );
            result.setAttribute("aria-label", `Resultado. ${title}. ${note}`);
            if (r.ok) {
                const button = element("button", "Convertir en proyecto", "btn btn-primary");
                button.type = "button";
                button.onclick = () => makeProject(projectFromCheck(values, r));
                result.append(button);
            }
        } catch (error) {
            result.className = "verdict is-bad";
            result.replaceChildren(element("p", error.message));
            result.setAttribute("aria-label", "Resultado. " + error.message);
        }
        result.focus();
    };
}
