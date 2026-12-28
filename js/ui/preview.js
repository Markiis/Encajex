const n = (value) => value.toLocaleString("es-ES", { maximumFractionDigits: 1 });

// Espacio w × d y objeto a × b en su esquina superior izquierda, todo en cm.
export function preview(node, w, d, a, b, ok) {
    const scale = 240 / Math.max(w, d, a, b);
    const [sw, sd, sa, sb] = [w, d, a, b].map((v) => v * scale);
    const color = ok ? "var(--color-success)" : "var(--color-error)";
    const width = Math.max(sw, sa) + 68;
    const height = Math.max(sd, sb) + 52;
    node.innerHTML = `<svg viewBox="-34 -26 ${width} ${height}" role="img" aria-label="Objeto de ${a} por ${b} en un espacio de ${w} por ${d} centímetros">
<rect width="${sw}" height="${sd}" fill="var(--color-space)" stroke="var(--color-space-border)" stroke-width="2"/>
<rect width="${sa}" height="${sb}" fill="${color}" fill-opacity=".18" stroke="${color}" stroke-width="1.5"/>
<path d="M0 -10H${sw}M0 -14v8M${sw} -14v8M-14 0V${sd}M-18 0h8M-18 ${sd}h8" fill="none" stroke="var(--color-measurement)"/>
<g fill="var(--color-measurement)" text-anchor="middle" font-family="var(--font-family-mono)" font-size="10">
<text x="${sw / 2}" y="-16">${n(w)}</text><text transform="translate(-20 ${sd / 2}) rotate(-90)">${n(d)}</text>
<text x="${sa / 2}" y="${sb / 2 + 4}" fill="var(--color-text)">${n(a)} × ${n(b)}</text></g></svg>`;
}
