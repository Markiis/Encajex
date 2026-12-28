import { draw } from "../editor/renderer.js";
import { scene } from "../core/scene.js";
import { decodeShare } from "../core/share.js";
import { insert } from "../core/database.js";
import { getViewParams } from "../ui/navigation.js";
import { showToast } from "../ui/toast.js";

const byId = (id) => document.getElementById(id);

async function render() {
    const route = location.hash;
    if (route.split("?")[0] !== "#compartido") return;
    const content = byId("shared-content"),
        error = byId("shared-error"),
        button = byId("shared-save"),
        summary = byId("shared-summary"),
        title = byId("shared-title");
    content.hidden = error.hidden = button.hidden = true;
    title.textContent = "Plano compartido";
    summary.textContent = "Abriendo el plano…";
    try {
        const p = await decodeShare(getViewParams().get("plano") ?? "");
        const volume = scene(p, { azimuth: 35, elevation: 35 });
        if (route !== location.hash) return;
        title.textContent = p.name;
        const count = p.objects.length === 1 ? "1 objeto" : `${p.objects.length} objetos`;
        summary.textContent = `${p.width} × ${p.depth} cm · ${count}. Solo lectura.`;
        byId("shared-3d").innerHTML = volume;
        byId("shared-list").replaceChildren(
            ...p.objects.map((object) => {
                const item = document.createElement("li");
                const name = document.createElement("span");
                name.textContent = object.name;
                const size = document.createElement("span");
                size.textContent = `${object.width} × ${object.depth} cm`;
                item.append(name, size);
                return item;
            })
        );
        content.hidden = button.hidden = false;
        const plan = byId("shared-plan");
        const px = Math.min(plan.clientWidth, 400) - 130;
        plan.innerHTML = draw(p, { theme: "app", px }).svg;
        button.disabled = false;
        button.onclick = async () => {
            button.disabled = true;
            const now = Date.now();
            const copy = { ...p, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
            try {
                await insert([copy]);
                location.hash = "editor?proyecto=" + copy.id;
            } catch (e) {
                console.error(e);
                button.disabled = false;
                showToast({ title: "No se pudo guardar el plano", type: "error" });
            }
        };
    } catch (e) {
        if (route !== location.hash) return;
        console.warn("Enlace compartido no válido", e);
        summary.textContent = "";
        error.hidden = false;
    }
}

// Se llama después de abrir la base local para que «Guardar» funcione.
export function initShared() {
    window.addEventListener("hashchange", render);
    return render();
}
