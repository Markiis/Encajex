// Vista 3D orbitable. No modifica el documento.
import { scene } from "../core/scene.js";

const HOME = { azimuth: 45, elevation: 35, zoom: 1 };

export function mount3d(node, getProject) {
    const abort = new AbortController(),
        { signal } = abort;
    const view = { ...HOME, labels: false };
    node.innerHTML = `<div class="ed-stage" tabindex="0" role="group" aria-label="Vista 3D. Flechas para girar, más y menos para acercar."></div>
<div class="ed-float" role="toolbar" aria-label="Cámara">
<button type="button" class="ed-button">Esquina anterior</button><button type="button" class="ed-button">Esquina siguiente</button><button type="button" class="ed-button">Restablecer</button>
<label class="ed-check"><input type="checkbox" /> Nombres</label></div>`;
    const stage = node.firstElementChild;
    const [previous, next, reset] = node.querySelectorAll("button");
    let pending = 0;
    const refresh = () =>
        (pending ||= requestAnimationFrame(() => {
            pending = 0;
            stage.innerHTML = scene(getProject(), view);
        }));
    function orbit(azimuth, elevation = 0) {
        view.azimuth = (view.azimuth + azimuth + 360) % 360;
        view.elevation = Math.max(15, Math.min(80, view.elevation + elevation));
        refresh();
    }
    function zoom(factor) {
        view.zoom = Math.max(0.5, Math.min(8, view.zoom * factor));
        refresh();
    }
    const corner = (step) => {
        view.azimuth = ((Math.round((view.azimuth - 45) / 90) + step) * 90 + 405) % 360;
        refresh();
    };
    previous.onclick = () => corner(-1);
    next.onclick = () => corner(1);
    reset.onclick = () => {
        Object.assign(view, HOME);
        refresh();
    };
    node.querySelector("input").onchange = (e) => {
        view.labels = e.target.checked;
        refresh();
    };
    const pointers = new Map();
    const spread = () => {
        const [a, b] = [...pointers.values()];
        return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1;
    };
    const on = (type, fn, options) => stage.addEventListener(type, fn, { signal, ...options });
    on("pointerdown", (e) => {
        stage.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, e);
    });
    on("pointermove", (e) => {
        const last = pointers.get(e.pointerId);
        if (!last) return;
        const before = pointers.size > 1 && spread();
        pointers.set(e.pointerId, e);
        if (before) zoom(spread() / before);
        else orbit((e.clientX - last.clientX) * -0.4, (e.clientY - last.clientY) * 0.3);
    });
    const release = (e) => pointers.delete(e.pointerId);
    on("pointerup", release);
    on("pointercancel", release);
    on(
        "wheel",
        (e) => {
            e.preventDefault();
            zoom(Math.exp(-e.deltaY * (e.deltaMode === 1 ? 16 : 1) * 0.0015));
        },
        { passive: false }
    );
    on("keydown", (e) => {
        const action = {
            ArrowLeft: () => orbit(-10),
            ArrowRight: () => orbit(10),
            ArrowUp: () => orbit(0, 5),
            ArrowDown: () => orbit(0, -5),
            "+": () => zoom(1.25),
            "-": () => zoom(0.8),
            0: () => reset.click()
        }[e.key];
        if (!action || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        action();
    });
    refresh();
    return {
        refresh,
        destroy() {
            abort.abort();
            cancelAnimationFrame(pending);
            node.replaceChildren();
        }
    };
}
