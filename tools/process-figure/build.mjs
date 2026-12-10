// Builds the isometric process scene for Tentang Kami › Bagaimana kami menyemak fakta.
// Six objects on a light floor, joined by one circuit trace in the order a report travels:
//   1 a phone: the public sends a claim, a link and a screenshot
//   2 a monitor and an AI chip: the report is scanned and scored
//   3 a government building: the report goes to the agency, a lens inspects it
//   4 a desk with a stamp: the agency stamps the finding and the check is drawn
//   5 a browser window: the result is published on the portal, line by line
//   6 a phone lying flat: the result rises and goes out to social media
// The active step is lit (ink black, accent red), the rest recede; each step's motion plays once
// as it becomes active (see the .pf rules in app/global.css). Run: node tools/process-figure/build.mjs
// Writes components/process-figure/figure.js (static SVG string + generated CSS).
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as k from '../iso/iso-kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '../../components/process-figure/figure.js');

const WIDTH = 640;
const HEIGHT = 420;

// ── World: floor at z 0, stations in reading order (back row, then front row) ──────────────
const S = {
  1: [-130, -60],
  2: [-10, -60],
  3: [110, -60],
  4: [110, 80],
  5: [-10, 80],
  6: [-130, 80],
};

// The trace a report follows: a U, one hop per step
const HOPS = [
  [S[1], S[2]],
  [S[2], S[3]],
  [S[3], S[4]],
  [S[4], S[5]],
  [S[5], S[6]],
];

// Fit the objects, not the floor decoration (which may run to the edges)
const extremes = [
  [-168, 98, 0], [-168, -64, 0], [-146, -64, 82], [146, -86, 60], [182, -48, 0], [144, 104, 0], [-10, -62, 64], [-10, 84, 76], [-50, 84, 0],
];
const P = k.fitProjection(extremes, WIDTH, HEIGHT, { pad: 14, azimuth: 45 });

const at = (p) => k.iso(p, P);
const SOL = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const r2 = (n) => +n.toFixed(2);
const vec = (d) => {
  const a = at([0, 0, 0]);
  const b = at(d);
  return [r2(b[0] - a[0]), r2(b[1] - a[1])];
};
// CSS custom properties for a screen-space move of a world vector: --<name>x, --<name>y
const tv = (name, d) => { const [x, y] = vec(d); return { [`${name}x`]: `${x}px`, [`${name}y`]: `${y}px` }; };
const styleOf = (o) => Object.entries(o).map(([key, v]) => `--${key}:${v}`).join(';');

// Faces drawn by hand (pediment): a filled polygon with a shade and an outline
const poly = (pts, { shade = 'top', tone = 'hi' } = {}) => {
  const d = k.pathOf(pts.map(at), true);
  const fill = shade === 'top' ? `<path class="iso-top" d="${d}"/>` : `<path class="iso-shade" data-shade="${shade}" d="${d}"/>`;
  return `<g class="iso-solid"><path class="iso-fill" d="${d}"/>${fill}<path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/></g>`;
};
const area = (pts, cls) => `<path class="${cls}" d="${k.pathOf(pts.map(at), true)}"/>`;
// A rectangle on a wall facing +y (y fixed), x0..x1 across, z0..z1 up
const qy = (y, x0, x1, z0, z1) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
// A rectangle on the floor or a top face (z fixed)
const qz = (z, x0, y0, x1, y1) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
// A stroke on a +y wall
const ly = (y, x0, x1, z, cls = 'pf-ink-s') => `<path class="iso-line ${cls}" data-free d="${k.segment([x0, y, z], [x1, y, z], P)}"/>`;
// A circle on a +y wall
const circleY = (cx, y, cz, r, n = 28) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
});

// Convex hull of screen points (monotone chain), for round bodies seen from an angle
const hullOf = (pts) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [], upper = [];
  for (const q of p) { while (lower.length > 1 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
  for (const q of p.reverse()) { while (upper.length > 1 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
};

// Painter's list: every item has a depth key (larger = nearer = later) and an optional station
const items = [];
const add = (key, svg, st = 0) => items.push({ key, svg: st ? `<g data-st="${st}">${svg}</g>` : svg });
// Shadows like a soft key light from the back left: a tight contact shadow under the footprint,
// and a cast shadow stretched toward +x (down-right on screen), longer the taller the object
const halo = (plan, z = 0, h = 2, tall = 0) => {
  const contact = `<path class="iso-halo pf-contact" d="${k.haloOf(k.insetPlan(plan, Math.min(2, plan.w / 6)), z, 0.1, P)}"/>`;
  if (!tall) return contact;
  const cast = { x: plan.x + 2, y: plan.y + 1, w: plan.w + tall * 0.42, d: plan.d + tall * 0.12, r: Math.max(plan.r, 4) };
  return `<path class="iso-halo pf-cast" d="${k.haloOf(cast, z, 0.1, P)}"/>${contact}`;
};

// ── Floor: decorative traces, pads and big outline squares, then the report's path ─────────
function floor() {
  const out = [];
  const deco = [
    [[-130, -90], [-130, -108], [-142, -120]],
    [[-10, -92], [-10, -114]],
    [[110, -100], [110, -112], [122, -124]],
    [[152, -60], [178, -60]],
    [[-170, 80], [-186, 80]],
    [[-10, 112], [-10, 126], [4, 140]],
    [[144, 80], [166, 80]],
    [[-130, 104], [-130, 124]],
  ];
  for (const t of deco) out.push(L(k.onTop(t, 0, P), { tone: 'faint' }));
  out.push(D(deco.flatMap((t) => t.slice(1, -1)).map(([x, y]) => at([x, y, 0])), { size: 0.45, tone: 'lo' }));
  // ends: small square pads and ring nodes
  deco.map((t) => t[t.length - 1]).forEach(([x, y], n) => {
    if (n % 2) out.push(L(k.ring(x, y, 3, 0, P, 20), { tone: 'lo' }) + D([at([x, y, 0])], { size: 0.7, tone: 'mid' }));
    else out.push(SOL(k.slabOf({ x: x - 5, y: y - 5, w: 10, d: 10, r: 1.5 }, 0, 1.2, P, 2, 0.3), { tone: 'lo', crease: 'none' }));
  });
  // big rounded squares lying on the floor, like tiles of a larger system
  for (const sq of [{ x: -84, y: -128, w: 34, d: 34, r: 4 }, { x: 150, y: -18, w: 32, d: 32, r: 4 }, { x: 36, y: 116, w: 34, d: 26, r: 4 }]) {
    out.push(L(k.planOutline(sq, 0, P, 6), { tone: 'faint' }));
  }
  // the report's path: a quiet base trace, and over it one ink segment per hop that draws in
  HOPS.forEach((hop, n) => {
    const d = k.onTop(hop, 0, P);
    out.push(L(d, { tone: 'lo' }));
    out.push(`<path class="iso-line pf-seg" data-seg="${n + 1}" pathLength="1" d="${d}"/>`);
  });
  out.push(D(HOPS.flatMap((h) => h.slice(1, -1)).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: 'mid' }));
  return out.join('');
}

// ── 1 Penerimaan Laporan: a phone on a stand, three pieces of evidence rise from it ────────
function station1() {
  const [cx, cy] = S[1];
  const out = [halo({ x: cx - 18, y: cy - 10, w: 36, d: 20, r: 4 }, 0, 2, 60)];
  out.push(SOL(k.slabOf({ x: cx - 15, y: cy - 9, w: 30, d: 18, r: 4 }, 0, 3, P, 4, 0.5), { tone: 'mid' }));
  out.push(SOL(k.slabOf({ x: cx - 16, y: cy - 5, w: 32, d: 8, r: 3 }, 3, 60, P, 4, 0.8), { tone: 'hi' }));
  const fy = cy + 3;
  const scr = qy(fy, cx - 13, cx + 13, 7, 59);
  out.push(area(scr, 'pf-glass'), L(k.pathOf(scr.map(at), true), { tone: 'mid' }));
  // chat: a header, three bubbles (theirs grey, the forwarded claim in ink), an input bar
  out.push(ly(fy, cx - 10, cx - 2, 55, 'pf-soft-s pf-w2'));
  out.push(area(qy(fy, cx - 11, cx + 3, 44, 50), 'pf-soft'));
  out.push(area(qy(fy, cx - 3, cx + 11, 35, 41), 'pf-ink'));
  out.push(area(qy(fy, cx - 11, cx + 5, 26, 32), 'pf-soft'));
  out.push(L(k.pathOf(qy(fy, cx - 11, cx + 11, 10, 15).map(at), true), { tone: 'lo' }));
  out.push(area(qy(fy, cx + 6, cx + 10, 11, 14), 'pf-acc'));
  // evidence cards floating in front: a claim, a link, a screenshot
  const f = cy + 16;
  [-24, 0, 24].forEach((dx, i) => {
    const x0 = cx + dx - 11, x1 = cx + dx + 11, z0 = 60, z1 = 74;
    const plan = { x: x0, y: f - 3, w: 22, d: 3, r: 0.8 };
    let content = '';
    if (i === 0) content = [ly(f, x0 + 4, x1 - 4, 70, 'pf-ink-s pf-w2'), ly(f, x0 + 4, x1 - 6, 66, 'pf-soft-s pf-w2'), ly(f, x0 + 4, x1 - 9, 63, 'pf-soft-s pf-w2')].join('');
    if (i === 1) {
      const a = circleY(cx + dx - 3, f, 67, 3.2, 20), b = circleY(cx + dx + 3, f, 67, 3.2, 20);
      content = `<path class="iso-line pf-ink-s pf-w2" data-free d="${k.pathOf(a.map(at), true)}"/><path class="iso-line pf-acc-s pf-w2" data-free d="${k.pathOf(b.map(at), true)}"/>`;
    }
    if (i === 2) {
      content = area(qy(f, x0 + 4, x1 - 4, 62.5, 71.5), 'pf-soft')
        + `<path class="iso-line pf-ink-s" data-free d="${k.pathOf([[x0 + 5, f, 63], [x0 + 9, f, 68], [x0 + 12, f, 65], [x0 + 15, f, 69], [x1 - 5, f, 63]].map(at))}"/>`
        + D([at([x1 - 7, f, 70])], { size: 0.6, tone: 'hi' });
    }
    const merge = i === 1 ? {} : tv('m', [-dx, 0, 0]);
    out.push(`<g class="pf-ev${i === 1 ? ' pf-ev--main' : ''}" style="${styleOf({ i, ...tv('r', [0, 0, -16]), ...merge })}">${SOL(k.slabOf(plan, z0, z1 - z0, P, 2, 0.2), { tone: 'hi', className: 'pf-card' })}${content}</g>`);
  });
  add(depth(cx, cy), out.join(''), 1);
}

// ── 2 Analisis Awal: a monitor scans the report and scores it; an AI chip beside it ────────
function station2() {
  const [cx, cy] = S[2];
  const out = [halo({ x: cx - 34, y: cy - 8, w: 68, d: 16, r: 4 }, 0, 2, 58)];
  // AI chip on the floor, front right, wired to the monitor foot (drawn first: it sits behind the screen's edge)
  const [ax, ay] = [cx + 30, cy + 26];
  out.push(L(k.onTop([[cx + 8, cy + 6], [cx + 8, ay], [ax - 11, ay]], 0, P), { tone: 'lo' }));
  out.push(`<g class="pf-pulse">${L(k.ring(ax, ay, 15, 0, P, 40), { tone: 'lit', className: 'pf-acc-s' })}</g>`);
  const pins = [];
  for (let n = 0; n < 4; n++) {
    const o = -6 + n * 4;
    pins.push(at([ax + o, ay - 11, 0]), at([ax + o, ay + 11, 0]), at([ax - 11, ay + o, 0]), at([ax + 11, ay + o, 0]));
  }
  out.push(D(pins, { size: 0.5, tone: 'mid' }));
  out.push(SOL(k.slabOf({ x: ax - 9, y: ay - 9, w: 18, d: 18, r: 2 }, 0, 4, P, 3, 0.6), { tone: 'hi' }));
  out.push(area(qz(4.01, ax - 6.4, ay - 6.4, ax + 6.4, ay + 6.4), 'pf-ink'));
  out.push(`<text class="pf-chip-text" transform="${k.topMatrix([ax - 4.4, ay + 2.4], 4.05, P)}" font-size="6.4">AI</text>`);
  // the monitor
  out.push(SOL(k.slabOf({ x: cx - 13, y: cy - 7, w: 26, d: 14, r: 3 }, 0, 2.4, P, 4, 0.5), { tone: 'mid' }));
  out.push(SOL(k.slabOf({ x: cx - 3, y: cy - 3, w: 6, d: 4, r: 1 }, 2.4, 14, P, 2), { tone: 'mid' }));
  out.push(SOL(k.slabOf({ x: cx - 36, y: cy - 3, w: 72, d: 8, r: 2 }, 16, 46, P, 3, 0.8), { tone: 'hi' }));
  const fy = cy + 5;
  const scr = qy(fy, cx - 33, cx + 33, 19, 59);
  out.push(area(scr, 'pf-glass'), L(k.pathOf(scr.map(at), true), { tone: 'mid' }));
  // the report card on the left of the screen
  const card = qy(fy, cx - 29, cx - 7, 23, 55);
  out.push(area(card, 'pf-soft'), L(k.pathOf(card.map(at), true), { tone: 'lo' }));
  out.push(area(qy(fy, cx - 26, cx - 10, 40, 52), 'pf-white'));
  [36, 32, 28].forEach((z, n) => out.push(ly(fy, cx - 26, cx - (n === 2 ? 15 : 10), z, 'pf-mid-s pf-w2')));
  // scores: one track per verdict (Penjelasan, Waspada, Palsu), each fills in turn; Palsu wins
  [50, 42, 34].forEach((z, n) => {
    out.push(area(qy(fy, cx - 2, cx + 28, z, z + 3.4), 'pf-soft'));
    out.push(`<g class="pf-bar" style="--i:${n}">${area(qy(fy, cx - 2, cx - 2 + [9, 16, 28][n], z, z + 3.4), ['pf-v-green', 'pf-v-amber', 'pf-v-red'][n])}</g>`);
  });
  out.push(ly(fy, cx - 2, cx + 12, 27, 'pf-soft-s pf-w2'), ly(fy, cx - 2, cx + 20, 23, 'pf-soft-s pf-w2'));
  // the scan line, moving down over the card
  out.push(`<g class="pf-scan" style="${styleOf(tv('s', [0, 0, -30]))}">${ly(fy, cx - 31, cx - 5, 54, 'pf-acc-s pf-w2')}${D([at([cx - 31, fy, 54]), at([cx - 5, fy, 54])], { size: 0.7, tone: 'hi' })}</g>`);
  add(depth(cx, cy), out.join(''), 2);
}

// ── 3 Semakan Agensi: a government building takes the report in; a lens inspects it ────────
function station3() {
  const [cx, cy] = S[3];
  const out = [halo({ x: cx - 36, y: cy - 24, w: 72, d: 52, r: 4 }, 0, 2, 52)];
  out.push(SOL(k.slabOf({ x: cx - 36, y: cy - 24, w: 72, d: 52, r: 2 }, 0, 3, P, 3, 0.5), { tone: 'mid' }));
  out.push(SOL(k.slabOf({ x: cx - 33, y: cy - 21, w: 66, d: 46, r: 1.5 }, 3, 3, P, 3, 0.5), { tone: 'mid' }));
  const body = { x: cx - 28, y: cy - 18, w: 56, d: 28, r: 1 };
  out.push(SOL(k.slabOf(body, 6, 36, P, 2, 0.5), { tone: 'hi' }));
  const fy = body.y + body.d;
  // door and two windows on the front
  const door = qy(fy, cx - 7, cx + 7, 6, 26);
  out.push(area(door, 'pf-soft'), L(k.pathOf(door.map(at), true), { tone: 'lo' }));
  out.push(`<path class="iso-line" data-tone="lo" d="${k.segment([cx, fy, 6], [cx, fy, 26], P)}"/>`);
  for (const x of [-22, 13]) out.push(area(qy(fy, cx + x, cx + x + 9, 28, 36), 'pf-soft'));
  // the folder: it arrives at the steps and slides in through the door
  const fold = { x: cx - 6, y: fy + 14, w: 12, d: 9, r: 0.6 };
  out.push(`<g class="pf-folder" style="${styleOf({ ...tv('a', [0, 16, 0]), ...tv('b', [0, -20, 0]) })}">${SOL(k.slabOf(fold, 7, 1.6, P, 2, 0.2), { tone: 'hi', className: 'pf-card' })}${area(qz(8.65, fold.x + 1, fold.y + 1, fold.x + 6, fold.y + 3), 'pf-acc')}${L(k.lineOnTop([fold.x + 3, fold.y + 5.4], [fold.x + 9, fold.y + 5.4], 8.6, P), { tone: 'mid', free: true })}</g>`);
  // columns across the portico
  for (const x of [-24, -12, 0, 12, 24].map((o) => cx + o)) {
    if (x === cx) continue; // the middle bay is the entrance
    out.push(SOL(k.cylinder(x, fy + 6, 2.4, 6, 34, P, 20), { tone: 'hi', crease: 'none' }));
  }
  out.push(SOL(k.slabOf({ x: cx - 31, y: body.y - 2, w: 62, d: body.d + 12, r: 1 }, 40, 5, P, 2, 0.5), { tone: 'hi' }));
  // pediment: a triangular prism along y
  const yb = body.y - 2, yf = fy + 10, z0 = 45, z1 = 58;
  out.push(poly([[cx - 31, yb, z0], [cx, yb, z1], [cx, yf, z1], [cx - 31, yf, z0]], { shade: 'top' }));
  out.push(poly([[cx + 31, yb, z0], [cx, yb, z1], [cx, yf, z1], [cx + 31, yf, z0]], { shade: '1' }));
  out.push(poly([[cx - 31, yf, z0], [cx + 31, yf, z0], [cx, yf, z1]], { shade: '3' }));
  out.push(L(k.pathOf([[cx - 18, yf, 47.6], [cx + 18, yf, 47.6], [cx, yf, 54.4]].map(at), true), { tone: 'lo' }));
  // a document panel to the right, with a lens sweeping across it
  const dx0 = cx + 42, dx1 = cx + 68, dy = cy + 12;
  out.push(halo({ x: dx0, y: dy - 4, w: 26, d: 5, r: 1 }, 0, 1, 40));
  out.push(SOL(k.slabOf({ x: dx0, y: dy - 3, w: dx1 - dx0, d: 3, r: 0.8 }, 14, 34, P, 2, 0.4), { tone: 'hi', className: 'pf-card' }));
  [42, 38, 34, 26, 22].forEach((z, n) => out.push(ly(dy, dx0 + 4, dx1 - (n % 2 ? 7 : 4), z, n === 0 ? 'pf-ink-s pf-w2' : 'pf-soft-s pf-w2')));
  out.push(area(qy(dy, dx0 + 4, dx0 + 12, 16.5, 19.5), 'pf-acc'));
  const lens = circleY(dx0 + 10, dy + 4, 32, 6.4, 32);
  const lensD = k.pathOf(lens.map(at), true);
  out.push(`<g class="pf-lens" style="${styleOf(tv('l', [8, 0, 0]))}"><path class="pf-lens-glass" d="${lensD}"/><path class="iso-line pf-ink-s pf-w2" data-free d="${lensD}"/><path class="iso-line pf-ink-s pf-w3" data-free d="${k.segment([dx0 + 14.6, dy + 4, 27.4], [dx0 + 20, dy + 4, 21], P)}"/></g>`);
  add(depth(cx, cy), out.join(''), 3);
}

// ── 4 Pengesahan Maklumat: a stamp presses the document; its seal and a check appear ───────
function station4() {
  const [cx, cy] = S[4];
  const desk = { x: cx - 30, y: cy - 22, w: 60, d: 44, r: 4 };
  const out = [halo({ x: cx - 30, y: cy - 22, w: 60, d: 44, r: 4 }, 0, 2, 14)];
  out.push(SOL(k.slabOf(desk, 0, 6, P, 4, 0.8), { tone: 'hi', inner: L(k.sideSeam(desk, 3, P, 4), { tone: 'faint' }) }));
  const doc = { x: cx - 20, y: cy - 16, w: 30, d: 34, r: 1 };
  out.push(SOL(k.slabOf(doc, 6, 0.8, P, 2, 0.2), { tone: 'hi', crease: 'none', className: 'pf-card' }));
  const z = 6.8;
  out.push(L(k.lineOnTop([doc.x + 4, doc.y + 5], [doc.x + 20, doc.y + 5], z, P), { tone: 'hi', free: true, className: 'pf-ink-s pf-w2' }));
  [10, 14, 18].forEach((o, n) => out.push(L(k.lineOnTop([doc.x + 4, doc.y + o], [doc.x + (n === 2 ? 16 : 25), doc.y + o], z, P), { tone: 'lo', free: true, className: 'pf-w2' })));
  // the verdicts the agency picks from: four dots down the left margin
  ['pf-v-red', 'pf-v-blue', 'pf-v-green', 'pf-v-amber'].forEach((cls, n) => {
    out.push(area(k.circleRing(doc.x + 5, doc.y + 22.5 + n * 3, 1.1, 14).map(([a, b]) => [a, b, z + 0.01]), cls));
  });
  // the seal: a ring with a check, where the stamp lands
  const [sx, sy] = [doc.x + 19, doc.y + 26];
  out.push(`<g class="pf-seal">${L(k.ring(sx, sy, 6.4, z, P, 36), { tone: 'lit', className: 'pf-vg-s pf-w2' })}${L(k.ring(sx, sy, 5, z, P, 36), { tone: 'lit', className: 'pf-vg-s' })}<path class="iso-line pf-vg-s pf-w2 pf-tick" data-free pathLength="1" d="${k.onTop([[sx - 2.8, sy - 0.4], [sx - 0.8, sy + 2], [sx + 3, sy - 2.4]], z, P)}"/></g>`);
  // pen beside the document
  out.push(SOL(k.slabOf({ x: cx + 16, y: cy - 14, w: 3, d: 26, r: 1.4 }, 6, 2.4, P, 3), { tone: 'mid' }));
  // the stamp: head, grip, neck, knob; it rests above the seal and presses down
  const top = 30;
  out.push(`<g class="pf-stamp" style="${styleOf(tv('p', [0, 0, -(top - z - 0.2)]))}">${SOL(k.cylinder(sx, sy, 8, top, 4, P, 36, 0.5), { tone: 'hi' })}${area(k.circleRing(sx, sy, 8, 36).map(([a, b]) => [a, b, top]), 'pf-vg-ring')}${SOL(k.cylinder(sx, sy, 6.6, top + 4, 4, P, 32), { tone: 'mid' })}${SOL(k.cylinder(sx, sy, 2.4, top + 8, 10, P, 18), { tone: 'hi', crease: 'none' })}${SOL(k.cylinder(sx, sy, 5, top + 18, 6, P, 28, 0.8), { tone: 'hi' })}</g>`);
  add(depth(cx, cy), out.join(''), 4);
}

// ── 5 Penerbitan Hasil Semakan: a browser window on the portal; the article sets line by line
function station5() {
  const [cx, cy] = S[5];
  const out = [halo({ x: cx - 40, y: cy - 8, w: 80, d: 16, r: 6 }, 0, 2, 70)];
  out.push(SOL(k.slabOf({ x: cx - 16, y: cy - 10, w: 32, d: 14, r: 3 }, 0, 2.4, P, 4, 0.5), { tone: 'mid' }));
  out.push(SOL(k.slabOf({ x: cx - 3, y: cy - 6, w: 6, d: 4, r: 1 }, 2.4, 10, P, 2), { tone: 'mid' }));
  out.push(SOL(k.slabOf({ x: cx - 40, y: cy - 6, w: 80, d: 8, r: 2.5 }, 12, 62, P, 3, 0.8), { tone: 'hi' }));
  const fy = cy + 2;
  const page = qy(fy, cx - 37, cx + 37, 15, 71);
  out.push(area(page, 'pf-glass'), L(k.pathOf(page.map(at), true), { tone: 'mid' }));
  // browser bar: three dots and the address
  out.push(L(k.segment([cx - 37, fy, 64], [cx + 37, fy, 64], P), { tone: 'lo' }));
  out.push(D([at([cx - 34, fy, 67.5]), at([cx - 31, fy, 67.5]), at([cx - 28, fy, 67.5])], { size: 0.65, tone: 'mid' }));
  out.push(L(k.pathOf(qy(fy, cx - 22, cx + 20, 66, 69).map(at), true), { tone: 'faint' }));
  // the article: verdict badge, title, lead, a photo and body lines, each sets in turn
  const lines = [];
  lines.push(`${area(qy(fy, cx - 33, cx - 15, 55, 61), 'pf-v-red')}${area(circleY(cx - 30, fy, 58, 1.1, 14), 'pf-white')}<text class="pf-badge-text" transform="${k.sideMatrix([cx - 27.6, fy], 56.7, P, 'left')}" font-size="3.6">PALSU</text>`);
  lines.push(ly(fy, cx - 33, cx + 26, 50, 'pf-ink-s pf-w3'));
  lines.push(ly(fy, cx - 33, cx + 12, 45.4, 'pf-ink-s pf-w3'));
  lines.push(area(qy(fy, cx - 33, cx - 6, 19, 40), 'pf-soft') + `<path class="iso-line" data-tone="lo" data-free d="${k.pathOf([[cx - 31, fy, 20], [cx - 24, fy, 30], [cx - 19, fy, 25], [cx - 14, fy, 31], [cx - 8, fy, 20]].map(at))}"/>` + D([at([cx - 12, fy, 36])], { size: 0.7, tone: 'mid' }));
  [39, 35, 31, 27, 23].forEach((z, n) => lines.push(ly(fy, cx - 2, cx + (n === 4 ? 18 : 33), z, 'pf-soft-s pf-w2')));
  out.push(...lines.map((s, n) => `<g class="pf-line${n === 0 ? ' pf-badge' : ''}" style="--i:${n}">${s}</g>`));
  add(depth(cx, cy), out.join(''), 5);
}

// ── 6 Penyebaran Maklumat: a phone lying flat; the result rises and goes to three networks ──
function station6() {
  const [cx, cy] = S[6];
  const out = [halo({ x: cx - 36, y: cy - 18, w: 72, d: 36, r: 6 }, 0, 2, 8)];
  const phone = { x: cx - 36, y: cy - 18, w: 72, d: 36, r: 6 };
  out.push(SOL(k.slabOf(phone, 0, 4, P, 6, 0.8), { tone: 'hi', inner: L(k.sideSeam(phone, 2, P, 6), { tone: 'faint' }) }));
  out.push(L(k.planOutline({ x: cx - 31, y: cy - 14, w: 62, d: 28, r: 3 }, 4, P, 4), { tone: 'mid' }));
  out.push(D([at([cx + 33, cy, 4])], { size: 0.8, tone: 'mid' }));
  // the result card rising above the screen
  const card = { x: cx - 20, y: cy - 11, w: 34, d: 22, r: 2 };
  const cz = 16;
  const res = [
    `<path class="iso-halo pf-cast" d="${k.haloOf({ x: card.x + 6, y: card.y + 2, w: card.w, d: card.d, r: 2 }, 4, 0.1, P)}"/>`,
    SOL(k.slabOf(card, cz, 3, P, 3, 0.5), { tone: 'hi', className: 'pf-card' }),
    area(qz(cz + 3.01, card.x + 3, card.y + 3, card.x + 11, card.y + 7), 'pf-v-red'), // the verdict chip travels with the result
    L(k.lineOnTop([card.x + 3, card.y + 11], [card.x + 28, card.y + 11], cz + 3, P), { tone: 'mid', free: true, className: 'pf-w2' }),
    L(k.lineOnTop([card.x + 3, card.y + 15], [card.x + 22, card.y + 15], cz + 3, P), { tone: 'lo', free: true, className: 'pf-w2' }),
  ].join('');
  out.push(`<g class="pf-result" style="${styleOf(tv('u', [0, 0, -10]))}">${res}</g>`);
  // three networks floating above, as coins standing face-on: WhatsApp, Instagram, Facebook
  const Y = cy - 8; // the coins' front plane
  const nets = [[cx - 24, 38], [cx + 2, 44], [cx + 28, 38]];
  const from = [card.x + card.w / 2, card.y + card.d / 2, cz + 3];
  const f0 = at(from);
  nets.forEach(([x, z], n) => {
    out.push(`<path class="iso-line" data-tone="faint" d="${k.pathOf([f0, at([x, Y - 1.3, z])])}"/>`);
    const [ux, uy] = vec([x - from[0], Y - 1.3 - from[1], z - from[2]]);
    out.push(`<circle class="pf-spark ${['pf-v-green', 'pf-v-red', 'pf-v-blue'][n]}" style="${styleOf({ i: n, tx: `${ux}px`, ty: `${uy}px` })}" cx="${r2(f0[0])}" cy="${r2(f0[1])}" r="1.8"/>`);
  });
  nets.forEach(([x, z], n) => {
    const on = (u, v) => [x + u, Y + 0.01, z + v]; // a point on the coin face: u right, v up
    const path = (uv, closed = false) => k.pathOf(uv.map(([u, v]) => at(on(u, v))), closed);
    const stroke = (d, w = 'pf-w2') => `<path class="iso-line pf-white-s ${w}" data-free d="${d}"/>`;
    const circ = (cu, cv, r, m = 28) => Array.from({ length: m }, (_, i) => [cu + Math.cos((i / m) * Math.PI * 2) * r, cv + Math.sin((i / m) * Math.PI * 2) * r]);
    // the coin: front and back rims joined by their hull, the ink face inset on the front
    const front = circleY(x, Y, z, 7.5, 36), back = circleY(x, Y - 2.6, z, 7.5, 36);
    const hull = k.pathOf(hullOf([...front, ...back].map(at)), true);
    const coin = `<g class="iso-solid"><path class="iso-fill" d="${hull}"/><path class="iso-shade" data-shade="1" d="${hull}"/><path class="iso-top" d="${k.pathOf(front.map(at), true)}"/><path class="iso-line iso-edge" data-tone="hi" d="${hull}"/><path class="iso-line iso-crease" data-tone="faint" d="${k.pathOf(front.map(at), true)}"/></g>`;
    const face = `<path class="pf-net-face" d="${path(circ(0, 0, 6.2, 36), true)}"/>`;
    const glyph = n === 0
      // WhatsApp: a round speech bubble with its tail at the bottom left, a handset inside
      ? stroke(path(circ(0.3, 0.3, 3.5), true)) + stroke(path([[-2.3, -2.4], [-3.7, -3.9], [-1.1, -3.2]]))
        + stroke(path([[-1.5, 1.5], [-1.3, 0], [0.3, -1.4], [1.8, -1.3]]), 'pf-w15')
      : n === 1
        // Instagram: a rounded square, the lens ring, the flash dot
        ? stroke(path(k.roundedPlan({ x: -3.6, y: -3.6, w: 7.2, d: 7.2, r: 2.2 }, 6), true)) + stroke(path(circ(0, 0, 1.7, 20), true))
          + `<circle class="pf-net-dot" cx="${r2(at(on(2.1, 2.1))[0])}" cy="${r2(at(on(2.1, 2.1))[1])}" r="0.8"/>`
        // Facebook: the f
        : `<text class="pf-net-text" transform="${k.sideMatrix([x - 1.9, Y + 0.01], z - 3.6, P, 'left')}" font-size="9.5">f</text>`;
    out.push(`<g class="pf-net" style="--i:${n}">${coin}${face}${glyph}</g>`);
  });
  add(depth(cx, cy), out.join(''), 6);
}

// ── Assemble ───────────────────────────────────────────────────────────────────────────────
add(-1e6, floor());
station1();
station2();
station3();
station4();
station5();
station6();
items.sort((a, b) => a.key - b.key);

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    'Perjalanan sebuah laporan: telefon orang ramai menghantar dakwaan, AI menyaring dan menilai, agensi kerajaan menyemak, cop pengesahan, hasil diterbitkan di portal, kemudian dikongsi ke media sosial.',
  body: items.map((it) => it.svg),
  className: 'pf-svg',
});

// Generated CSS: the active station is lit; the trace is drawn up to the active station
const rules = [];
for (let s = 1; s <= 6; s++) {
  rules.push(`.pf[data-step="${s}"] [data-st="${s}"]{--pf-on:1}`);
  for (let n = 1; n < s; n++) rules.push(`.pf[data-step="${s}"] .pf-seg[data-seg="${n}"]{stroke-dashoffset:0}`);
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(
  OUT,
  `// Generated by tools/process-figure/build.mjs — do not edit by hand.\n` +
    `export const PROCESS_SVG = ${JSON.stringify(svg)};\n` +
    `export const PROCESS_STEP_CSS = ${JSON.stringify(rules.join('\n'))};\n`,
);
console.log('wrote', OUT, `(${(svg.length / 1024).toFixed(0)} KB, ${items.length} items)`);
