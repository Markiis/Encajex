// Catálogo: buscar, añadir con un clic o arrastrar al plano.
import { kindOf, symbol } from "../core/furniture.js";
import { cm, escapeText } from "../editor/renderer.js";

const COLORS = ["#7c3aed", "#3b82f6", "#0d9488", "#e8790d"];
const normalize = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const silhouette = ({ kind, width, depth }) =>
    `<svg viewBox="${-width * 0.04} ${-depth * 0.04} ${width * 1.08} ${depth * 1.08}" aria-hidden="true">${symbol(kindOf({ kind }), width, depth, Math.max(width, depth) / 55)}</svg>`;

export async function catalog({ get, store, board, signal, added }) {
    const search = get("search"),
        category = get("category"),
        tiles = get("tiles");
    get("add").onclick = () => {
        store.add({});
        added();
    };
    let groups;
    try {
        groups = await (await fetch("./data/objects.json")).json();
    } catch {
        tiles.textContent = "Catálogo no disponible. Puedes usar un objeto a medida.";
        return;
    }
    if (signal.aborted) return;
    const all = Object.entries(groups).flatMap(([group, list]) =>
        list.map(([name, width, depth, height, kind], i) => ({
            group,
            item: { name, width, depth, height, kind, color: COLORS[i % COLORS.length] }
        }))
    );
    for (const key of Object.keys(groups)) category.add(new Option(key, key));

    function filter() {
        const query = normalize(search.value.trim());
        const found = all.filter(
            ({ group, item }) =>
                (!category.value || group === category.value) &&
                normalize(item.name).includes(query)
        );
        tiles.replaceChildren(...found.map(({ item }) => tile(item)));
        if (!found.length) tiles.textContent = "Sin resultados.";
    }
    function tile(item) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ed-tile";
        button.innerHTML = `${silhouette(item)}<strong>${escapeText(item.name)}</strong><small>${cm(item.width)} × ${cm(item.depth)}</small>`;
        button.title = `${item.name}, ${cm(item.width)} × ${cm(item.depth)} cm`;
        let ghost,
            start,
            dragged = false;
        const end = () => {
            ghost?.remove();
            ghost = start = null;
        };
        button.onclick = () => {
            if (dragged) return (dragged = false);
            store.add({ ...item });
            added();
        };
        // En táctil solo se pulsa: el dedo desplaza la lista.
        button.onpointerdown = (e) => {
            dragged = false;
            if (e.pointerType !== "touch" && e.button === 0) {
                start = e;
                button.setPointerCapture(e.pointerId);
            }
        };
        button.onpointermove = (e) => {
            if (!start || Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 5)
                return;
            if (!ghost) {
                const scale = 1 / board.current().u;
                ghost = document.createElement("div");
                ghost.className = "ed-ghost";
                ghost.innerHTML = silhouette(item);
                ghost.style.width = item.width * scale + "px";
                ghost.style.height = item.depth * scale + "px";
                document.body.append(ghost);
                dragged = true;
            }
            ghost.style.left = e.clientX + "px";
            ghost.style.top = e.clientY + "px";
        };
        button.onpointerup = (e) => {
            const rect = board.node.getBoundingClientRect();
            const inside =
                e.clientX >= rect.left &&
                e.clientX <= rect.right &&
                e.clientY >= rect.top &&
                e.clientY <= rect.bottom;
            if (ghost && inside) store.add({ ...item }, board.world(e.clientX, e.clientY));
            end();
        };
        button.onpointercancel = button.onlostpointercapture = end;
        return button;
    }
    signal.addEventListener("abort", () => document.querySelector(".ed-ghost")?.remove());
    search.oninput = category.onchange = filter;
    filter();
}
