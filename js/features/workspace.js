// Monta el editor a pantalla completa y reparte el trabajo entre sus paneles.
import { autosaver } from "../core/database.js";
import { inspect } from "../editor/collisions.js";
import { createEditor } from "../editor/controller.js";
import { createBoard } from "../editor/canvas.js";
import { keyboard } from "../editor/keyboard.js";
import { area, cm } from "../editor/renderer.js";
import { catalog } from "./catalog.js";
import { objectList } from "./objects.js";
import { properties } from "./properties.js";
import { spacePanel } from "./space.js";
import { mount3d } from "./view3d.js";
import { openAutoFit } from "./auto-fit.js";
import { openShare } from "./share-dialog.js";
import { exportAs } from "./export.js";

let abort = null;

export function closeWorkspace() {
    abort?.abort();
    abort = null;
}

export function openWorkspace(root, project) {
    closeWorkspace();
    abort = new AbortController();
    const { signal } = abort;
    root.replaceChildren(document.querySelector("#editor-controls").content.cloneNode(true));
    const ed = root.firstElementChild;
    const get = (id) => ed.querySelector("#ed-" + id);
    const set = (node, value) => node.textContent !== value && (node.textContent = value);
    const store = createEditor(project, autosaver(project));
    const heading = root.closest("#editor-view")?.querySelector("h1");
    let scene3d = null;

    const board = createBoard(get("board"), store, {
        signal,
        painted({ bad, warnings }) {
            const { width, depth } = store.doc;
            const { used } = inspect(store.doc);
            const { length } = warnings;
            set(
                get("status"),
                bad.size
                    ? `${bad.size} con conflicto`
                    : length
                      ? `Cabe, con ${length === 1 ? "1 aviso" : length + " avisos"}`
                      : "Distribución válida"
            );
            get("status").classList.toggle("invalid", !!bad.size);
            get("status").classList.toggle("warned", !bad.size && !!length);
            set(get("occupancy"), `${cm((used / (width * depth)) * 100)} % · ${area(used)}`);
            set(get("percent"), Math.round(store.view.zoom * 100) + " %");
        },
        cursor(point) {
            set(
                get("cursor"),
                point ? `X ${Math.round(point.x)} · Y ${Math.round(point.y)} cm` : ""
            );
        }
    });
    board.space = keyboard(store, board, signal);
    const context = { get, store, board, signal };

    // Paneles y hoja inferior (móvil).
    const titles = {
        catalog: "Catálogo",
        objects: "Objetos",
        props: "Propiedades",
        space: "Espacio"
    };
    const tabs = [...ed.querySelectorAll("[role=tab]")];
    function showTab(key) {
        for (const tab of tabs) {
            const active = tab.dataset.tab === key;
            tab.setAttribute("aria-selected", active);
            tab.tabIndex = active ? 0 : -1;
            get("panel-" + tab.dataset.tab).hidden = !active;
        }
    }
    function sheet(key) {
        ed.dataset.sheet = key;
        for (const button of ed.querySelectorAll("[data-sheet]:not(.ed)"))
            button.setAttribute("aria-expanded", button.dataset.sheet === key);
        get("sheet-title").textContent = titles[key] || "";
        if (key && key !== "props") showTab(key);
    }
    sheet("");
    for (const [i, tab] of tabs.entries()) {
        tab.onclick = () => showTab(tab.dataset.tab);
        tab.onkeydown = (e) => {
            const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!step) return;
            e.preventDefault();
            const next = tabs[(i + step + tabs.length) % tabs.length];
            next.click();
            next.focus();
        };
    }
    for (const button of ed.querySelectorAll(".ed-dock button"))
        button.onclick = () =>
            sheet(ed.dataset.sheet === button.dataset.sheet ? "" : button.dataset.sheet);
    get("sheet-close").onclick = () => {
        const opener = ed.querySelector(`.ed-dock [data-sheet="${ed.dataset.sheet}"]`);
        sheet("");
        opener?.focus();
    };
    const grip = get("grip");
    grip.onpointerdown = (e) => grip.setPointerCapture(e.pointerId);
    grip.onpointermove = (e) => {
        if (!grip.hasPointerCapture(e.pointerId)) return;
        const dock = ed.querySelector(".ed-dock").getBoundingClientRect().top;
        const height = Math.max(140, Math.min(dock - e.clientY, ed.clientHeight - 280));
        ed.style.setProperty("--sheet", height + "px");
    };

    catalog({
        ...context,
        // En móvil, se cierra la hoja para ver dónde ha quedado.
        added: () => ed.dataset.sheet && sheet("")
    });
    const renderList = objectList(context);
    const renderProps = properties(context);
    const renderSpace = spacePanel(context);

    // Menús desplegables.
    const menus = [
        ["export", "export-menu"],
        ["viewmenu", "grid-menu"],
        ["overflow", "actions"]
    ].map(([button, menu]) => ({ button: get(button), menu: get(menu) }));
    function toggleMenu({ button, menu }, open) {
        if (menu.id === "ed-actions") menu.classList.toggle("is-open", open);
        else menu.hidden = !open;
        button.setAttribute("aria-expanded", open);
    }
    for (const item of menus)
        item.button.onclick = () =>
            toggleMenu(item, item.button.getAttribute("aria-expanded") !== "true");
    const closeMenus = (except) => {
        for (const item of menus)
            if (!item.menu.contains(except) && !item.button.contains(except))
                toggleMenu(item, false);
    };
    addEventListener("pointerdown", (e) => closeMenus(e.target), { signal, capture: true });
    addEventListener(
        "keydown",
        (e) => {
            if (e.key !== "Escape") return;
            const open = menus.findLast((m) => m.button.getAttribute("aria-expanded") === "true");
            if (!open) return;
            // Antes que los atajos: Escape solo cierra el menú.
            e.preventDefault();
            e.stopPropagation();
            toggleMenu(open, false);
            open.button.focus();
        },
        { signal, capture: true }
    );

    // Barra superior.
    const nameButton = get("name"),
        rename = get("rename");
    function endRename(keep) {
        if (rename.hidden) return;
        rename.hidden = true;
        nameButton.hidden = false;
        if (keep) store.rename(rename.value);
    }
    nameButton.onclick = () => {
        rename.value = store.project.name;
        nameButton.hidden = true;
        rename.hidden = false;
        rename.select();
    };
    rename.onkeydown = (e) => {
        if (e.key !== "Enter" && e.key !== "Escape") return;
        e.preventDefault();
        endRename(e.key === "Enter");
        nameButton.focus();
    };
    rename.onblur = () => endRename(true);
    get("undo").onclick = store.undo;
    get("redo").onclick = store.redo;

    function show3d(on) {
        ed.classList.toggle("is-3d", on);
        get("board").hidden = on;
        get("scene").hidden = !on;
        get("view-2d").setAttribute("aria-pressed", !on);
        get("view-3d").setAttribute("aria-pressed", on);
        if (on) scene3d ||= mount3d(get("scene"), () => store.project);
        else {
            scene3d?.destroy();
            scene3d = null;
            board.paint();
        }
        closeMenus();
    }
    board.toggle3d = () => show3d(get("scene").hidden);
    get("view-2d").onclick = () => show3d(false);
    get("view-3d").onclick = () => show3d(true);
    get("auto").onclick = () => {
        closeMenus();
        openAutoFit(store);
    };
    get("share").onclick = () => {
        closeMenus();
        openShare(store.project, () => exportAs("json", store.project));
    };
    get("export-menu").onclick = (e) => {
        const kind = e.target.closest("[data-export]")?.dataset.export;
        if (!kind) return;
        closeMenus();
        exportAs(kind, store.project);
    };

    // Zoom y rejilla.
    get("less").onclick = () => board.zoomBy(0.8);
    get("more").onclick = () => board.zoomBy(1.25);
    get("fit").onclick = get("percent").onclick = board.fit;
    get("grid-on").onchange = (e) => {
        store.view.grid = e.target.checked;
        board.paint();
    };
    get("snap").onchange = (e) => (store.view.snap = e.target.checked);
    get("step").onchange = ({ target }) => {
        if (target.checkValidity() && target.value) store.view.step = target.valueAsNumber;
        target.value = store.view.step;
        board.paint();
    };

    function render() {
        const { bad } = inspect(store.doc);
        const { name } = store.project;
        set(nameButton.firstElementChild, name);
        if (heading) set(heading, name);
        get("undo").disabled = !store.undoable;
        get("redo").disabled = !store.redoable;
        renderList(bad);
        renderProps(bad);
        renderSpace();
        const o = store.items.length === 1 ? store.items[0] : null;
        set(
            get("selection"),
            o
                ? `${o.name}, ${o.locked ? "bloqueado" : "seleccionado"}, ${bad.has([...store.selection][0]) ? "con solape o fuera de los límites" : "sin conflictos"}, ancho ${o.width}, fondo ${o.depth}, X ${o.x}, Y ${o.y}, centímetros`
                : store.selection.size
                  ? `${store.selection.size} objetos seleccionados`
                  : store.doc.objects.length
                    ? "Ningún objeto seleccionado"
                    : "Sin objetos"
        );
        board.paint();
        scene3d?.refresh();
    }
    store.changed = render;
    store.saved = (state) => {
        const indicator = get("saved");
        if (state === "error") indicator.setAttribute("role", "alert");
        else indicator.removeAttribute("role");
        indicator.textContent = {
            saving: "Guardando…",
            saved: "Guardado local",
            error: "Sin guardar · Exporta JSON y recarga para comprobar cambios en otra pestaña"
        }[state];
    };
    render();
    addEventListener(
        "hashchange",
        () => location.hash.split("?")[0] !== "#editor" && closeWorkspace(),
        { signal }
    );
    signal.addEventListener("abort", () => {
        scene3d?.destroy();
        document.querySelectorAll("dialog.ed-dialog").forEach((d) => d.close());
    });
}
