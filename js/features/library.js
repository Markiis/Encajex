import { backup } from "./backup.js";
import { openWorkspace } from "./workspace.js";
import { openDB, insert, save, create, listProjects, remove } from "../core/database.js";
import { createProjectCard, renderRecentProjects } from "./recent-projects.js";
import { getViewParams } from "../ui/navigation.js";
import { showToast } from "../ui/toast.js";
import { ask } from "../ui/dialog.js";
const byId = (id) => document.getElementById(id);
function fail(error) {
    console.error(error);
    showToast({
        title: "No se pudo acceder al almacenamiento local",
        description:
            "Recarga para comprobar cambios en otras pestañas y revisa el espacio disponible.",
        type: "error"
    });
}
export async function makeProject(data) {
    const p = create(data);
    try {
        await insert([p]);
        location.hash = "editor?proyecto=" + p.id;
    } catch (e) {
        fail(e);
    }
}
function copyOf(p) {
    const now = Date.now();
    const name = "Copia · " + p.name.slice(0, 72);
    return { ...p, id: crypto.randomUUID(), createdAt: now, updatedAt: now, name };
}
// Devuelve false si se cancela, para no recargar ni mover el foco.
const ACTIONS = {
    async Renombrar(p) {
        const name = await ask({
            title: "Renombrar proyecto",
            confirm: "Guardar",
            input: { label: "Nombre del proyecto", value: p.name, maxLength: 80 }
        });
        if (!name) return false;
        await save({ ...p, name });
    },
    Duplicar: (p) => insert([copyOf(p)]),
    async Eliminar(p) {
        const accepted = await ask({
            title: "Eliminar proyecto",
            text: `«${p.name}» se borrará definitivamente.`,
            confirm: "Eliminar",
            danger: true
        });
        if (!accepted) return false;
        await remove(p);
    }
};
function actions(p) {
    const menu = document.createElement("details");
    menu.className = "card-menu";
    const summary = document.createElement("summary");
    summary.className = "icon-btn";
    summary.setAttribute("aria-label", "Acciones de " + p.name);
    summary.innerHTML = '<span class="icon-mask icon-more" aria-hidden="true"></span>';
    const list = document.createElement("div");
    list.className = "card-menu-list";
    const open = document.createElement("a");
    open.href = "#editor?proyecto=" + p.id;
    open.textContent = "Abrir";
    list.append(open);
    for (const [label, run] of Object.entries(ACTIONS)) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        if (label === "Eliminar") button.className = "is-danger";
        button.onclick = async () => {
            menu.open = false;
            summary.focus();
            try {
                if ((await run(p)) === false) return;
                await refresh();
                if (location.hash === "#proyectos") {
                    const link = document.querySelector(
                        `#projects-grid [data-id="${p.id}"] summary`
                    );
                    (link || byId("projects-search")).focus();
                }
            } catch (e) {
                fail(e);
            }
        };
        list.append(button);
    }
    menu.append(summary, list);
    return menu;
}
function closeMenus(event) {
    const escape = event.type === "keydown";
    if (escape && event.key !== "Escape") return;
    for (const menu of document.querySelectorAll(".card-menu[open]")) {
        if (!escape && menu.contains(event.target)) continue;
        menu.open = false;
        if (escape) menu.querySelector("summary").focus();
    }
}
let projects = [];
function display() {
    const search = byId("projects-search").value.trim().toLowerCase(),
        sort = byId("projects-sort").value;
    const filtered = projects
        .filter((p) => p.name.toLowerCase().includes(search))
        .sort((a, b) =>
            sort.startsWith("name")
                ? a.name.localeCompare(b.name, "es") * (sort === "name-asc" ? 1 : -1)
                : (a.updatedAt - b.updatedAt) * (sort === "recent" ? -1 : 1)
        );
    const grid = byId("projects-grid");
    const count = byId("projects-count");
    const summary = filtered.length === 1 ? "1 proyecto" : filtered.length + " proyectos";
    if (count.textContent !== summary) count.textContent = summary;
    byId("projects-empty").hidden = !!projects.length;
    byId("projects-no-results").hidden = !projects.length || !!filtered.length;
    grid.hidden = !filtered.length;
    grid.replaceChildren(
        ...filtered.map((p) => {
            const box = document.createElement("div");
            box.className = "project-item";
            box.dataset.id = p.id;
            box.append(createProjectCard(p, "h2"), actions(p));
            return box;
        })
    );
}
export async function refresh() {
    const route = location.hash;
    const data = await listProjects();
    if (route !== location.hash) return;
    projects = data;
    display();
    renderRecentProjects(projects);
    const root = byId("workspace");
    root.replaceChildren();
    root.onkeydown = null;
    delete document.body.dataset.route;
    if (route.split("?")[0] !== "#editor") return;
    const p = projects.find((item) => item.id === getViewParams().get("proyecto"));
    const title = byId("editor-view").querySelector("h1");
    if (title) title.textContent = p?.name || "Planificador visual";
    if (!p) {
        root.innerHTML = '<a class="btn btn-primary" href="#nuevo-proyecto">Crear un espacio</a>';
        return;
    }
    document.body.dataset.route = "editor";
    try {
        openWorkspace(root, p);
    } catch (e) {
        delete document.body.dataset.route;
        throw e;
    }
}
export async function initLibrary() {
    for (const key of ["search", "sort"]) {
        const field = byId("projects-" + key);
        field.disabled = false;
        field.oninput = display;
    }
    try {
        await openDB();
        backup(refresh);
        document.addEventListener("click", closeMenus);
        document.addEventListener("keydown", closeMenus);
        window.addEventListener("hashchange", () => refresh().catch(fail));
        await refresh();
    } catch (e) {
        fail(e);
    }
}
