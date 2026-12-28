import { draw } from "../editor/renderer.js";
import { scene } from "../core/scene.js";
import { decode } from "../core/validation.js";
import { showToast } from "../ui/toast.js";

const DEMOS_URL = new URL("../../data/demos.json", import.meta.url);

async function loadDemo() {
    const response = await fetch(DEMOS_URL);
    if (!response.ok) throw Error("No se pudieron cargar los ejemplos");
    return decode(await response.json())[0];
}

function show(project, view) {
    const stage = document.getElementById("hero-stage");
    stage.innerHTML =
        view === "3d"
            ? scene(project, { azimuth: 35, elevation: 35 })
            : draw(project, { theme: "app", px: stage.clientWidth - 100 }).svg;
    for (const button of document.querySelectorAll("[data-hero-view]"))
        button.setAttribute("aria-pressed", String(button.dataset.heroView === view));
}

export async function initHome(makeProject) {
    document.addEventListener("click", async ({ target }) => {
        if (!target.closest("[data-open-demo]")) return;
        try {
            await makeProject(await loadDemo());
        } catch (error) {
            console.error(error);
            showToast({ title: "No se pudo abrir el ejemplo", type: "error" });
        }
    });

    const name = document.getElementById("hero-plan-name");
    try {
        const demo = await loadDemo();
        name.textContent = `${demo.name.replace("Demo · ", "")} · ${demo.width} × ${demo.depth} cm`;
        for (const button of document.querySelectorAll("[data-hero-view]"))
            button.onclick = () => show(demo, button.dataset.heroView);
        show(demo, "plan");
    } catch (error) {
        console.error(error);
        name.textContent = "Ejemplo no disponible";
    }
}
