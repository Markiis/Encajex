import { createProjectPreview } from "../ui/thumbnail.js";
const RECENT_PROJECT_LIMIT = 4;

const dateFormatter = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric"
});

function isPositiveNumber(value) {
    return Number.isFinite(value) && value > 0;
}

function isValidProject(project) {
    return (
        project &&
        typeof project.id === "string" &&
        typeof project.name === "string" &&
        isPositiveNumber(project.width) &&
        isPositiveNumber(project.depth)
    );
}

function isValidObject(object) {
    return (
        object &&
        Number.isFinite(object.x) &&
        Number.isFinite(object.y) &&
        isPositiveNumber(object.width) &&
        isPositiveNumber(object.depth)
    );
}

function getProjectObjects(project) {
    return Array.isArray(project.objects) ? project.objects.filter(isValidObject) : [];
}

function getModifiedTimestamp(project) {
    const timestamp = new Date(project.updatedAt || project.createdAt || 0).getTime();

    return Number.isFinite(timestamp) ? timestamp : 0;
}

function formatDate(project) {
    const timestamp = getModifiedTimestamp(project);

    return timestamp ? dateFormatter.format(timestamp) : "Sin fecha";
}

function createProjectContent(project, heading) {
    const content = document.createElement("div");
    content.className = "recent-card-content";

    const title = document.createElement(heading);
    title.className = "recent-card-title";
    title.textContent = project.name;
    title.title = project.name;

    const dimensions = document.createElement("p");
    dimensions.className = "recent-card-dimensions";
    dimensions.textContent = `${project.width} × ${project.depth} cm`;

    const count = getProjectObjects(project).length;
    const meta = document.createElement("p");
    meta.className = "recent-card-meta";
    meta.textContent = `${count === 1 ? "1 objeto" : count + " objetos"} · ${formatDate(project)}`;

    content.append(title, dimensions, meta);

    return content;
}

export function createProjectCard(project, heading = "h3") {
    const card = document.createElement("a");

    card.className = "recent-card";
    card.href = `#editor?proyecto=${encodeURIComponent(project.id)}`;

    card.append(
        createProjectPreview(project, getProjectObjects(project)),
        createProjectContent(project, heading)
    );

    return card;
}

export function renderRecentProjects(projects = []) {
    const grid = document.getElementById("recent-grid");
    const section = document.getElementById("home-projects");

    if (!grid || !section) {
        return;
    }

    const recent = projects
        .filter(isValidProject)
        .sort((a, b) => getModifiedTimestamp(b) - getModifiedTimestamp(a))
        .slice(0, RECENT_PROJECT_LIMIT);

    section.hidden = recent.length === 0;
    grid.replaceChildren(...recent.map((project) => createProjectCard(project)));
}
