// Lista de objetos: la vía accesible para seleccionar.
import { cm, escapeText } from "../editor/renderer.js";

export function objectList({ get, store }) {
    const list = get("list");
    get("all").onclick = () => store.select(store.doc.objects.keys());
    get("multi").onclick = () => {
        store.multi = !store.multi;
        get("multi").setAttribute("aria-pressed", store.multi);
    };
    list.onclick = (e) => {
        const button = e.target.closest("button");
        if (!button) return;
        const i = +button.dataset.item;
        if (store.multi || e.shiftKey || e.ctrlKey || e.metaKey) store.toggle(i);
        else store.select([i]);
    };
    return (bad) => {
        const focused = list.contains(document.activeElement)
            ? document.activeElement.dataset.item
            : null;
        const { objects } = store.doc;
        const html = objects.length
            ? objects
                  .map(
                      (o, i) =>
                          `<li><button type="button" class="ed-item" data-item="${i}" aria-pressed="${store.selection.has(i)}"><span class="ed-swatch" style="background:${escapeText(o.color)}"></span><span><strong>${escapeText(o.name)}</strong><small>${cm(o.width)} × ${cm(o.depth)} cm</small></span>${bad.has(i) ? '<span class="icon-mask icon-sm icon-warning" role="img" aria-label="Con conflicto"></span>' : ""}${o.locked ? '<span class="icon-mask icon-sm icon-lock" role="img" aria-label="Bloqueado"></span>' : ""}</button></li>`
                  )
                  .join("")
            : '<li class="ed-empty">Aún no hay objetos. Añádelos desde el catálogo.</li>';
        const next = document.createElement("template");
        next.innerHTML = html;
        // Se conservan los botones: si se sustituyen entre pulsar y soltar, el clic se pierde.
        const old = list.querySelectorAll("button"),
            fresh = next.content.querySelectorAll("button");
        if (old.length && old.length === fresh.length) {
            fresh.forEach((button, i) => {
                old[i].innerHTML = button.innerHTML;
                old[i].setAttribute("aria-pressed", button.getAttribute("aria-pressed"));
            });
            return;
        }
        list.replaceChildren(next.content);
        if (focused !== null) list.querySelector(`[data-item="${focused}"]`)?.focus();
    };
}
