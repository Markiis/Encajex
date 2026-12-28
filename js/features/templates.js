import { createIcon } from "../ui/icon.js";
import { createProjectPreview } from "../ui/thumbnail.js";
const TEMPLATE_URL = new URL("../../data/templates.json", import.meta.url);

let templates = [];

async function loadTemplates() {
    const response = await fetch(TEMPLATE_URL);

    if (!response.ok) {
        throw new Error(`No se han podido cargar las plantillas: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
        throw new Error("Formato de plantillas incorrecto.");
    }

    templates = data;
}

function hasDimensions(template) {
    return (
        Number.isFinite(template.width) &&
        Number.isFinite(template.depth) &&
        template.width > 0 &&
        template.depth > 0
    );
}

function createTemplatePreview(template) {
    if (hasDimensions(template)) return createProjectPreview(template, []);

    const preview = document.createElement("div");
    preview.className = "recent-preview template-blank";
    preview.setAttribute("aria-hidden", "true");
    preview.append(createIcon("plus", "icon-lg"));
    return preview;
}

function createTemplateContent(template) {
    const content = document.createElement("div");
    content.className = "template-content";

    const name = document.createElement("h3");
    name.className = "template-name";
    name.textContent = template.name;

    const description = document.createElement("p");
    description.className = "template-description";
    description.textContent = template.description;

    const dimensions = document.createElement("p");
    dimensions.className = "template-dimensions";

    const dimensionText = hasDimensions(template)
        ? `${template.width} × ${template.depth} cm`
        : "Medidas personalizadas";

    dimensions.append(createIcon("ruler", "icon-sm"), document.createTextNode(dimensionText));

    content.append(name, description, dimensions);

    return content;
}

function createTemplateCard(template) {
    const card = document.createElement("a");

    card.className = "template-card";

    card.href = `#nuevo-proyecto?plantilla=${encodeURIComponent(template.id)}`;

    card.append(createTemplatePreview(template), createTemplateContent(template));

    return card;
}

function renderTemplates(container) {
    const fragment = document.createDocumentFragment();

    templates.forEach((template) => {
        fragment.append(createTemplateCard(template));
    });

    container.replaceChildren(fragment);

    if (templates.length === 0) {
        const message = document.createElement("p");

        message.className = "template-loading";
        message.textContent = "No hay plantillas disponibles.";

        container.append(message);
    }
}

export function getTemplates() {
    return templates.map((template) => ({ ...template }));
}

export function getTemplateById(id) {
    const template = templates.find((item) => item.id === id);

    return template ? { ...template } : null;
}

export async function initTemplates() {
    const container = document.getElementById("template-grid");

    if (!container) {
        return;
    }

    try {
        await loadTemplates();
        renderTemplates(container);
    } catch (error) {
        console.error("Error al cargar las plantillas:", error);

        const message = document.createElement("p");
        message.className = "template-loading";
        message.setAttribute("role", "alert");
        message.textContent = "No se han podido cargar las plantillas.";

        container.replaceChildren(message);
    }
}
