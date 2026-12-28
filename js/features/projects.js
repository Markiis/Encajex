import { draw } from "../editor/renderer.js";
import { getTemplates, getTemplateById } from "./templates.js";
import { showToast } from "../ui/toast.js";

const DEFAULT_HEIGHT = 250;

const byId = (id) => document.getElementById(id);

function getProjectFields() {
    return {
        form: byId("new-project-form"),
        choices: byId("new-project-templates"),
        name: byId("new-project-name"),
        width: byId("new-project-width"),
        depth: byId("new-project-depth"),
        height: byId("new-project-height")
    };
}

// Los huecos de la plantilla se conservan aunque la pared nueva sea más corta.
export function fitOpenings(openings = [], width, depth) {
    return openings.map((opening) => {
        const wall = opening.wall === "top" || opening.wall === "bottom" ? width : depth;
        const size = Math.min(opening.width, wall);
        const offset = Math.round(Math.max(0, Math.min(opening.offset, wall - size)) * 10) / 10;
        return { ...opening, width: size, offset };
    });
}

let selected = "custom";

function selectedTemplate() {
    return getTemplateById(selected) ?? { id: "custom" };
}

function refresh() {
    const { width, depth } = getProjectFields();
    const node = byId("new-project-preview");
    const w = +width.value,
        d = +depth.value;
    if (!(width.checkValidity() && depth.checkValidity() && w > 0 && d > 0)) {
        node.innerHTML =
            '<p class="space-preview-message">Introduce las medidas para ver tu espacio.</p>';
        return;
    }
    const openings = fitOpenings(selectedTemplate().openings, w, d);
    node.innerHTML = draw(
        { width: w, depth: d, objects: [], openings },
        { theme: "app", px: Math.min(node.clientWidth, 400) - 130 }
    ).svg;
}

function applyTemplate(templateId) {
    const fields = getProjectFields();
    const previous = selectedTemplate();
    const template = getTemplateById(templateId);
    selected = template?.id ?? "custom";

    const radio = fields.choices.querySelector(`input[value="${selected}"]`);
    if (radio) radio.checked = true;

    fields.width.value = template?.width ?? "";
    fields.depth.value = template?.depth ?? "";
    fields.height.value = template?.height ?? "";

    if (!fields.name.value.trim() || fields.name.value === previous.name) {
        fields.name.value = selected === "custom" ? "" : template.name;
    }
    refresh();
}

function createChoice(template) {
    const label = document.createElement("label");
    label.className = "choice";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "template";
    input.value = template.id;
    const name = document.createElement("strong");
    name.textContent = template.name;
    const size = document.createElement("span");
    size.textContent = template.width ? `${template.width} × ${template.depth}` : "A tu medida";
    label.append(input, name, size);
    return label;
}

export function prepareNewProject(templateId = null) {
    const fields = getProjectFields();
    if (!fields.form) return;
    fields.form.reset();
    selected = "custom";
    applyTemplate(templateId);
}

export function initProjectForms(makeProject) {
    const fields = getProjectFields();
    if (!fields.form) return;

    const custom = getTemplateById("custom") ?? { id: "custom", name: "Personalizado" };
    fields.choices.replaceChildren(
        createChoice(custom),
        ...getTemplates()
            .filter((template) => template.id !== "custom")
            .map(createChoice)
    );

    fields.form.addEventListener("input", ({ target }) => {
        if (target.name === "template") applyTemplate(target.value);
        else refresh();
    });

    fields.form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!fields.name.value.trim()) {
            showToast({ title: "Introduce un nombre", type: "warning" });
            fields.name.focus();
            return;
        }

        const template = selectedTemplate();
        const width = +fields.width.value,
            depth = +fields.depth.value;

        makeProject({
            name: fields.name.value.trim(),
            width,
            depth,
            height: +fields.height.value || template.height || DEFAULT_HEIGHT,
            passage: template.passage,
            openings: fitOpenings(template.openings, width, depth)
        });
    });
}
