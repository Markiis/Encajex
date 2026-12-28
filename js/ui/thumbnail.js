import { draw } from "../editor/renderer.js";

export function createProjectPreview(project, objects = project.objects ?? []) {
    const preview = document.createElement("div");
    preview.className = "recent-preview";
    preview.setAttribute("aria-hidden", "true");
    preview.innerHTML = draw(
        { ...project, objects },
        { theme: "app", labels: false, passages: false }
    ).svg;
    return preview;
}
