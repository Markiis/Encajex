// Comparte el plano dentro del propio enlace; no hay servidor.
import { encodeShare } from "../core/share.js";
import { showToast } from "../ui/toast.js";

const LONG = 8000;

export async function openShare(project, saveJson) {
    let url;
    try {
        url =
            location.origin +
            location.pathname +
            "#compartido?plano=" +
            (await encodeShare(project));
    } catch {
        return showToast({ title: "No se pudo crear el enlace", type: "error" });
    }
    const dialog = document.createElement("dialog");
    dialog.className = "modal ed-dialog";
    dialog.setAttribute("aria-labelledby", "share-title");
    dialog.setAttribute("aria-describedby", "share-text");
    dialog.innerHTML = `<header class="modal-header"><h2 class="modal-title" id="share-title">Compartir plano</h2></header>
<div class="modal-body">
<p id="share-text">El plano viaja dentro del enlace, sin subirse a ningún servidor. Quien tenga el enlace puede verlo.</p>
<label>Enlace<input class="form-control" readonly /></label>
<p class="form-hint" hidden>El enlace es muy largo y algunas aplicaciones pueden cortarlo. Es más seguro enviar la copia JSON.</p>
</div>
<footer class="modal-footer"><button type="button" class="btn btn-ghost">Cerrar</button><button type="button" class="btn btn-secondary">Descargar JSON</button><button type="button" class="btn btn-secondary">Enviar…</button><button type="button" class="btn btn-primary">Copiar enlace</button></footer>`;
    const field = dialog.querySelector("input"),
        [close, json, share, copy] = dialog.querySelectorAll("button");
    field.value = url;
    dialog.querySelector(".form-hint").hidden = url.length <= LONG;
    json.hidden = url.length <= LONG;
    share.hidden = !navigator.share;
    close.onclick = () => dialog.close();
    json.onclick = saveJson;
    share.onclick = () => navigator.share({ title: project.name, url }).catch(() => {});
    copy.onclick = async () => {
        try {
            await navigator.clipboard.writeText(url);
        } catch {
            field.select();
            if (!document.execCommand("copy"))
                return showToast({ title: "Selecciona el enlace y cópialo", type: "warning" });
        }
        copy.textContent = "Copiado";
    };
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    copy.focus();
}
