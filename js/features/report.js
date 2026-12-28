// Informe imprimible: se monta en #print-report y se retira al terminar.
import { heightOf } from "../core/furniture.js";
import { scene } from "../core/scene.js";
import { inspect } from "../editor/collisions.js";
import { area, cm, draw, escapeText } from "../editor/renderer.js";

const WALLS = { top: "Superior", right: "Derecha", bottom: "Inferior", left: "Izquierda" };
const table = (head, rows) =>
    `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

export function reportHtml(p, date) {
    const { used } = inspect(p);
    const { svg, warnings } = draw(p);
    const facts = {
        "Medidas del espacio": `${cm(p.width)} × ${cm(p.depth)} × ${cm(p.height ?? 250)} cm`,
        Superficie: area(p.width * p.depth),
        Ocupado: area(used),
        Ocupación: cm((used / (p.width * p.depth)) * 100) + " %",
        Objetos: p.objects.length
    };
    const objects = table(
        ["N.º", "Nombre", "Ancho × fondo × alto (cm)", "Posición X, Y (cm)", "Bloqueado"],
        p.objects.map((o, i) => [
            i + 1,
            escapeText(o.name),
            `${cm(o.width)} × ${cm(o.depth)} × ${cm(heightOf(o))}`,
            `${cm(o.x)}; ${cm(o.y)}`,
            o.locked ? "Sí" : "No"
        ])
    );
    const openings = p.openings?.length
        ? "<h2>Puertas y ventanas</h2>" +
          table(
              ["N.º", "Tipo", "Pared", "Posición (cm)", "Ancho (cm)"],
              p.openings.map((h, i) => [
                  i + 1,
                  h.type === "door" ? "Puerta" : "Ventana",
                  WALLS[h.wall],
                  cm(h.offset),
                  cm(h.width)
              ])
          )
        : "";
    return `<h1>${escapeText(p.name)}</h1>
<p class="report-meta">Informe de distribución · ${date} · Encajex</p>
<dl>${Object.entries(facts)
        .map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`)
        .join("")}</dl>
<h2>Plano</h2><figure>${svg}</figure>
<h2>Vista 3D</h2><figure>${scene(p, { azimuth: 45, elevation: 35, labels: false })}</figure>
<h2>Objetos</h2>${p.objects.length ? objects : "<p>Sin objetos.</p>"}
${openings}
<h2>Avisos</h2>${warnings.length ? `<ul>${warnings.map((w) => `<li>${escapeText(w.text)}</li>`).join("")}</ul>` : "<p>Sin avisos.</p>"}
<p class="report-note">Las medidas y los avisos son orientativos. Compruébalas sobre el terreno antes de comprar, mover o instalar nada.</p>`;
}

export function printReport(p) {
    document.getElementById("print-report")?.remove();
    const node = document.createElement("div");
    node.id = "print-report";
    node.innerHTML = reportHtml(p, new Date().toLocaleDateString("es-ES", { dateStyle: "long" }));
    document.body.append(node);
    addEventListener("afterprint", () => node.remove(), { once: true });
    print();
}
