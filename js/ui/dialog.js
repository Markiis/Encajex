// Sustituye a prompt, confirm y alert. Escape y Cancelar resuelven como rechazo.
export function ask({
    title,
    text = "",
    confirm = "Aceptar",
    cancel = "Cancelar",
    danger = false,
    input
}) {
    return new Promise((resolve) => {
        const dialog = document.createElement("dialog");
        dialog.className = "modal";
        dialog.setAttribute("aria-labelledby", "dialog-title");
        dialog.innerHTML = `<form method="dialog">
            <header class="modal-header"><h2 class="modal-title" id="dialog-title"></h2></header>
            <div class="modal-body"></div>
            <footer class="modal-footer"></footer>
        </form>`;
        dialog.querySelector("h2").textContent = title;
        const body = dialog.querySelector(".modal-body");
        if (text) {
            const paragraph = document.createElement("p");
            paragraph.id = "dialog-text";
            paragraph.textContent = text;
            body.append(paragraph);
            dialog.setAttribute("aria-describedby", paragraph.id);
        }
        let field;
        if (input) {
            const label = document.createElement("label");
            label.className = "form-group form-label";
            label.textContent = input.label;
            field = document.createElement("input");
            field.className = "form-control";
            field.required = true;
            field.maxLength = input.maxLength ?? 80;
            field.value = input.value ?? "";
            label.append(field);
            body.append(label);
        }
        body.hidden = !text && !input;
        const button = (label, style, value) => {
            const node = document.createElement("button");
            node.className = "btn " + style;
            node.textContent = label;
            node.value = value;
            dialog.querySelector("footer").append(node);
            return node;
        };
        if (cancel) {
            const node = button(cancel, "btn-secondary", "");
            node.type = "button";
            node.onclick = () => dialog.close("");
        }
        const accept = button(confirm, danger ? "btn-danger" : "btn-primary", "ok");
        dialog.onclose = () => {
            const accepted = dialog.returnValue === "ok";
            dialog.remove();
            if (!input) return resolve(accepted);
            resolve((accepted && field.value.trim()) || null);
        };
        document.body.append(dialog);
        dialog.showModal();
        if (field) field.select();
        else accept.focus();
    });
}
