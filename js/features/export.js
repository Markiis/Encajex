import { draw } from "../editor/renderer.js";
import { showToast } from "../ui/toast.js";
import { printReport } from "./report.js";

export function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

export const fileName = (name, extension) =>
    (name
        .replace(/[\p{Cc}<>:"/\\|?*]+/gu, "-")
        .replace(/^[-. ]+|[-. ]+$/g, "")
        .slice(0, 60) || "Encajex") +
    "." +
    extension;

async function png(svg) {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
        const img = new Image();
        img.src = url;
        await img.decode();
        const scale = 2200 / Math.max(img.naturalWidth, img.naturalHeight);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((resolve) => canvas.toBlob(resolve));
        if (!blob) throw Error("PNG");
        return blob;
    } finally {
        URL.revokeObjectURL(url);
    }
}

export async function exportAs(kind, project) {
    if (kind === "report") return printReport(project);
    const save = (blob) => download(blob, fileName(project.name, kind));
    if (kind === "json")
        return save(
            new Blob([JSON.stringify({ encajex: 1, projects: [project] })], {
                type: "application/json"
            })
        );
    const { svg } = draw(project);
    if (kind === "svg") return save(new Blob([svg], { type: "image/svg+xml" }));
    try {
        save(await png(svg));
    } catch {
        showToast({
            title: "No se pudo generar el PNG",
            description: "Prueba SVG.",
            type: "error"
        });
    }
}
