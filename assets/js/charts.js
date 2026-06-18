/* Dependency-free SVG charts. Return HTML strings. */
const NS = 'xmlns="http://www.w3.org/2000/svg"';

// Donut from [{label, value, color}]
export function donut(segments) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  const r = 16, c = 2 * Math.PI * r, cx = 21, cy = 21;
  if (!total) return `<svg ${NS} viewBox="0 0 42 42" class="chart-donut"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="6"/></svg>`;
  let off = 0;
  const arcs = segments.filter((s) => s.value > 0).map((s) => {
    const frac = s.value / total;
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="6" stroke-dasharray="${(frac * c).toFixed(3)} ${(c - frac * c).toFixed(3)}" stroke-dashoffset="${(-off * c).toFixed(3)}" transform="rotate(-90 ${cx} ${cy})"><title>${s.label}</title></circle>`;
    off += frac; return el;
  }).join("");
  return `<svg ${NS} viewBox="0 0 42 42" class="chart-donut">${arcs}</svg>`;
}

// Grouped income/expense bars from [{label, income, expense}]
export function groupedBars(rows, fmt) {
  const w = 320, h = 120, pad = 22;
  const max = Math.max(1, ...rows.flatMap((r) => [r.income, r.expense]));
  const n = rows.length || 1;
  const slot = (w - pad) / n;
  const bw = Math.min(16, slot / 3);
  let bars = "";
  rows.forEach((r, i) => {
    const x = pad + i * slot + slot / 2;
    const ih = (r.income / max) * (h - 28);
    const eh = (r.expense / max) * (h - 28);
    bars += `<rect x="${(x - bw - 1).toFixed(1)}" y="${(h - 16 - ih).toFixed(1)}" width="${bw}" height="${Math.max(ih, 0.5).toFixed(1)}" rx="2" fill="var(--ok)"><title>${r.label} income: ${fmt(r.income)}</title></rect>`;
    bars += `<rect x="${(x + 1).toFixed(1)}" y="${(h - 16 - eh).toFixed(1)}" width="${bw}" height="${Math.max(eh, 0.5).toFixed(1)}" rx="2" fill="var(--danger)"><title>${r.label} expense: ${fmt(r.expense)}</title></rect>`;
    bars += `<text x="${x.toFixed(1)}" y="${h - 3}" text-anchor="middle" font-size="8" fill="var(--muted)">${r.label}</text>`;
  });
  return `<svg ${NS} viewBox="0 0 ${w} ${h}" class="chart-bars" preserveAspectRatio="xMidYMid meet">${bars}</svg>`;
}
