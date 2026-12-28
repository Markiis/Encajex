// Diálogo de encaje automático con vista previa.
import { arrange } from "../core/packing.js";
import { draw } from "../editor/renderer.js";

export function openAutoFit(store) {
    const p = store.project;
    const dialog = document.createElement("dialog");
    dialog.className = "modal ed-dialog";
    dialog.setAttribute("aria-labelledby", "fit-title");
    dialog.innerHTML = `<header class="modal-header"><h2 class="modal-title" id="fit-title">Encaje automático</h2></header>
<div class="modal-body">
<div class="form-row"><label>Separación mínima (cm)<input class="form-control" type="number" value="0" min="0" max="100000" step="0.1" required /></label>
<label class="ed-inline"><input type="checkbox" checked /> Permitir giros</label></div>
<p role="status"></p><div class="ed-preview"></div>
</div>
<footer class="modal-footer"><button type="button" class="btn btn-ghost">Descartar</button><button type="button" class="btn btn-secondary">Otra opción</button><button type="button" class="btn btn-primary">Aplicar</button></footer>`;
    const [distance, rotate] = dialog.querySelectorAll("input"),
        [discard, next, accept] = dialog.querySelectorAll("button"),
        info = dialog.querySelector("[role=status]"),
        preview = dialog.querySelector(".ed-preview");
    let plans = [],
        i = 0;
    function show() {
        const plan = plans[i];
        next.disabled = plans.length < 2;
        accept.disabled = !plan;
        preview.innerHTML = plan
            ? draw(
                  { ...p, objects: plan },
                  { theme: "app", passages: false, px: preview.clientWidth - 90 }
              ).svg
            : "";
        if (plan)
            info.textContent = `Propuesta ${i + 1} de ${plans.length}. Los objetos bloqueados no se mueven.`;
    }
    function search() {
        plans = [];
        i = 0;
        if (!p.objects.length) info.textContent = "Añade algún objeto antes de buscar.";
        else if (distance.checkValidity() && distance.value !== "") {
            const found = arrange(p, +distance.value, rotate.checked, 400);
            plans = found.plans;
            if (!plans.length)
                info.textContent = found.impossible
                    ? "Imposible con estas medidas o bloqueos."
                    : "No encontramos una solución a tiempo. Prueba otra separación.";
        } else info.textContent = "Indica una separación válida.";
        show();
    }
    distance.onchange = rotate.onchange = search;
    next.onclick = () => {
        i = (i + 1) % plans.length;
        show();
    };
    discard.onclick = () => dialog.close();
    accept.onclick = () => {
        store.commit({ objects: plans[i] });
        dialog.close();
    };
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    search();
}
