import { decode } from "./validation.js";

const LIMIT = 1_000_000;
const damaged = () => Error("El enlace está dañado o no es de Encajex.");
const tooBig = () => Error("El plano compartido es demasiado grande.");

export async function encodeShare(p) {
    const project = { ...p };
    for (const key of ["id", "createdAt", "updatedAt"]) delete project[key];
    const stream = new Blob([JSON.stringify({ encajex: 1, projects: [project] })])
        .stream()
        .pipeThrough(new CompressionStream("deflate-raw"));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export async function decodeShare(text) {
    if (typeof text !== "string" || !/^[\w-]+$/.test(text)) throw damaged();
    if (text.length > LIMIT * 1.4) throw tooBig();
    const chunks = [];
    try {
        const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
        const reader = new Blob([Uint8Array.from(binary, (c) => c.charCodeAt(0))])
            .stream()
            .pipeThrough(new DecompressionStream("deflate-raw"))
            .getReader();
        let size = 0;
        for (let read = await reader.read(); !read.done; read = await reader.read()) {
            size += read.value.length;
            // Se corta mientras se lee: una bomba de compresión no llega a la memoria.
            if (size > LIMIT) {
                await reader.cancel();
                throw tooBig();
            }
            chunks.push(read.value);
        }
        const data = JSON.parse(await new Blob(chunks).text());
        if (data?.projects?.length !== 1) throw damaged();
        return decode(data)[0];
    } catch (error) {
        throw error.message === tooBig().message ? error : damaged();
    }
}
