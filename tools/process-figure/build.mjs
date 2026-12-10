// Builds the isometric "fact-check machine" for Tentang Kami › Bagaimana kami menyemak fakta.
// One bench, one U-shaped conveyor, six stations in the order a report travels:
//   1 inbox tray → 2 AI scanner gantry → 3 agency filing cabinet → 4 verification stamp press →
//   5 portal monitor → 6 broadcast mast with phones.
// The report card rides the belt from station to station; the active station is lit and its
// mechanism loops (see PROCESS_CSS). Run: node tools/process-figure/build.mjs
// Writes components/process-figure/figure.js (static SVG string + generated CSS).
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as k from '../iso/iso-kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '../../components/process-figure/figure.js');

const WIDTH = 640;
const HEIGHT = 420;

// ── World ───────────────────────────────────────────────────────────────────────────────────
const PLATE = { x: -172, y: -142, w: 336, d: 276, r: 12 };
const PLATE_H = 10;
const FOOT_H = 5;
const BELT_Z = 0;
const BELT_H = 3;
const BELT_TOP = BELT_Z + BELT_H;
const CARD = { w: 26, d: 18, h: 1.4 };
const CARD_Z = BELT_TOP + 0.6; // on the rollers

// Station centres = where the card rests (on the belt)
const S = {
  1: [-100, -66],
  2: [4, -66],
  3: [112, -66],
  4: [112, 66],
  5: [4, 66],
  6: [-100, 66],
};

// Belts: back row along x, right side along y, front row along x
const BELTS = [
  { x: -128, y: -80, w: 254, d: 28, r: 3, along: 'x' },
  { x: 98, y: -52, w: 28, d: 104, r: 3, along: 'y' },
  { x: -128, y: 52, w: 254, d: 28, r: 3, along: 'x' },
];

const extremes = [
  ...k.boxCorners(PLATE, -24, 0),
  [PLATE.x - 6, PLATE.y + PLATE.d + 6, -24], [PLATE.x + PLATE.w + 6, PLATE.y + PLATE.d + 6, -24], [PLATE.x + PLATE.w + 6, PLATE.y - 6, -24],
  [S[3][0] - 22, S[3][1] - 66, 74], // cabinet top
  [-130, 32, 112], // mast tip
  [0, 26, 68], // monitor top
];
const P = k.fitProjection(extremes, WIDTH, HEIGHT, { pad: 8, azimuth: 45 });

const at = (p) => k.iso(p, P);
const SOL = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const vec = (d) => {
  const a = at([0, 0, 0]);
  const b = at(d);
  return [+(b[0] - a[0]).toFixed(2), +(b[1] - a[1]).toFixed(2)];
};

// Painter's list: every item has a depth key (larger = nearer = later) and an optional station
const items = [];
const add = (key, svg, st = 0, extra = '') => items.push({ key, svg: st || extra ? `<g${st ? ` data-st="${st}"` : ''}${extra}>${svg}</g>` : svg });

// ── Platform ────────────────────────────────────────────────────────────────────────────────
// A thick white slab in layers (a recessed foot, the body, a cap with a lip) standing on
// the floor, with thin circuit traces running out from under it to square pads.
const BODY_H = 16;
const CAP_H = 3;
const PLINTH_H = 5;
const FLOOR_Z = -(BODY_H + CAP_H + PLINTH_H); // top of the cap is z 0
const PLINTH = k.insetPlan(PLATE, 6); // recessed foot: casts a shadow line under the body

// Circuit traces on the floor: [start under the plinth, ...turn points, end] + what sits on the end
const TRACES = [
  // front-left side (+y)
  { pts: [[-132, 128], [-132, 158], [-142, 168]], end: 'pad' },
  { pts: [[-84, 128], [-84, 172]], end: 'dot' },
  { pts: [[-36, 128], [-36, 158], [-22, 172], [-22, 204]], end: 'chip' },
  { pts: [[30, 128], [30, 166], [44, 180]], end: 'pad' },
  { pts: [[92, 128], [92, 156], [108, 172], [108, 186]], end: 'pad' },
  // front-right side (+x)
  { pts: [[158, -118], [190, -118], [202, -130]], end: 'pad' },
  { pts: [[158, -64], [204, -64]], end: 'dot' },
  { pts: [[158, -12], [184, -12], [196, 0]], end: 'chip' },
  { pts: [[158, 48], [196, 48], [210, 62]], end: 'pad' },
  { pts: [[158, 104], [184, 104], [198, 118], [198, 132]], end: 'pad' },
];

function floor() {
  const out = [];
  for (const t of TRACES) {
    out.push(L(k.onTop(t.pts, FLOOR_Z, P), { tone: 'faint' }));
    // a via at every turn
    out.push(D(t.pts.slice(1, -1).map(([x, y]) => at([x, y, FLOOR_Z])), { size: 0.45, tone: 'lo' }));
  }
  const ends = TRACES.map((t) => ({ ...t, p: t.pts[t.pts.length - 1] })).sort((a, b) => depth(...a.p) - depth(...b.p));
  for (const { p: [x, y], end } of ends) {
    if (end === 'dot') {
      out.push(L(k.ring(x, y, 2.6, FLOOR_Z, P, 20), { tone: 'lo' }) + D([at([x, y, FLOOR_Z])], { size: 0.6, tone: 'mid' }));
    } else if (end === 'pad') {
      const pad = { x: x - 4, y: y - 4, w: 8, d: 8, r: 1 };
      out.push(SOL(k.slabOf(pad, FLOOR_Z, 1.2, P, 2, 0.3), { tone: 'lo', crease: 'none' }) + D([at([x, y, FLOOR_Z + 1.2])], { size: 0.5, tone: 'mid' }));
    } else {
      // a small chip with pins on two sides
      const c = { x: x - 8, y: y - 6, w: 16, d: 12, r: 1.2 };
      const pins = [];
      for (let n = 0; n < 4; n++) pins.push(at([c.x + 2.5 + n * 3.6, c.y - 1, FLOOR_Z]), at([c.x + 2.5 + n * 3.6, c.y + c.d + 1, FLOOR_Z]));
      out.push(D(pins, { size: 0.45, tone: 'lo' }));
      out.push(SOL(k.slabOf(c, FLOOR_Z, 2.4, P, 2, 0.4), { tone: 'mid' }) + L(k.ring(c.x + 3.4, c.y + 3.4, 1.2, FLOOR_Z + 2.4, P, 12), { tone: 'lo' }));
    }
  }
  return out.join('');
}

function bench() {
  const z0 = FLOOR_Z;
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(PLATE, -4), z0, 2, P)}"/>`];
  // plinth: the darker, recessed foot the body sits on
  out.push(SOL(k.slabOf(PLINTH, z0, PLINTH_H, P, 12, 1), { tone: 'lo' }));
  // body: the thick white slab, a seam a third of the way up
  out.push(SOL(k.slabOf(PLATE, z0 + PLINTH_H, BODY_H, P, 10, 1.6), { tone: 'mid', inner: L(k.sideSeam(PLATE, z0 + PLINTH_H + 6, P, 10), { tone: 'faint' }) }));
  // cap: a thin lip that steps in, so the edge reads in layers
  const cap = k.insetPlan(PLATE, 3);
  out.push(SOL(k.slabOf(cap, -CAP_H, CAP_H, P, 10, 0.8), { tone: 'mid' }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 9), 0, P, 10), { tone: 'lo' }));
  const screws = k.corners(PLATE, 15);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(''), { tone: 'lo' }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: 'mid' }));
  // Ruler strip along the right edge (x), ticks hanging off its inner edge
  const strip = { x: PLATE.x + PLATE.w - 19, y: PLATE.y + 24, w: 8, d: PLATE.d - 48, r: 1 };
  out.push(SOL(k.slabOf(strip, 0, 0.6, P, 3), { tone: 'lo', crease: 'none' }));
  const t = k.topTicks(strip.y + 4, strip.y + strip.d - 4, 5, 5, strip.x + 0.8, 0.6, [2.2, 4], P, 'y');
  out.push(L(t.minor, { tone: 'lo' }), L(t.major, { tone: 'mid' }));
  out.push(D([at([strip.x + 4, strip.y + 2, 0.6]), at([strip.x + 4, strip.y + strip.d - 2, 0.6])], { size: 0.45 }));
  // Label plate, back-left, three rule lines (printed text)
  const label = { x: PLATE.x + 16, y: PLATE.y + 16, w: 36, d: 20, r: 1.5 };
  out.push(SOL(k.slabOf(label, 0, 0.8, P, 3, 0.3), { tone: 'lo', crease: 'none' }));
  out.push(L([0, 1, 2].map((i) => k.lineOnTop([label.x + 6, label.y + 5 + i * 5], [label.x + (i === 2 ? 20 : 30), label.y + 5 + i * 5], 0.8, P)).join(''), { tone: 'mid', free: true }));
  out.push(D(k.corners(label, 2.4).map(([x, y]) => at([x, y, 0.8])), { size: 0.4 }));
  return out.join('');
}

// ── Conveyor ────────────────────────────────────────────────────────────────────────────────
function belt(b) {
  const out = [];
  const isX = b.along === 'x';
  // two side rails
  const rails = isX
    ? [{ x: b.x, y: b.y, w: b.w, d: 3, r: 1 }, { x: b.x, y: b.y + b.d - 3, w: b.w, d: 3, r: 1 }]
    : [{ x: b.x, y: b.y, w: 3, d: b.d, r: 1 }, { x: b.x + b.w - 3, y: b.y, w: 3, d: b.d, r: 1 }];
  const bed = isX ? { x: b.x, y: b.y + 3, w: b.w, d: b.d - 6, r: 1 } : { x: b.x + 3, y: b.y, w: b.w - 6, d: b.d, r: 1 };
  out.push(SOL(k.slabOf(bed, BELT_Z, BELT_H - 0.6, P, 3), { tone: 'lo', crease: 'none' }));
  // rollers: cross lines on the bed every 8
  const lines = [];
  if (isX) for (let x = bed.x + 4; x < bed.x + bed.w - 2; x += 8) lines.push(k.lineOnTop([x, bed.y], [x, bed.y + bed.d], BELT_H - 0.6, P));
  else for (let y = bed.y + 4; y < bed.y + bed.d - 2; y += 8) lines.push(k.lineOnTop([bed.x, y], [bed.x + bed.w, y], BELT_H - 0.6, P));
  out.push(L(lines.join(''), { tone: 'faint' }));
  for (const r of rails) {
    out.push(SOL(k.slabOf(r, BELT_Z, BELT_H + 1.6, P, 2, 0.3), { tone: 'mid' }));
    const ends = isX ? [[r.x + 3, r.y + 1.5], [r.x + r.w - 3, r.y + 1.5]] : [[r.x + 1.5, r.y + 3], [r.x + 1.5, r.y + r.d - 3]];
    out.push(D(ends.map(([x, y]) => at([x, y, BELT_H + 1.6])), { size: 0.4, tone: 'lo' }));
  }
  return out.join('');
}

// ── The report card (one per station slot; only the active one shows) ──────────────────────
function cardAt([cx, cy], i) {
  const plan = { x: cx - CARD.w / 2, y: cy - CARD.d / 2, w: CARD.w, d: CARD.d, r: 1.2 };
  const out = [`<path class="iso-halo" style="filter:blur(3px)" d="${k.haloOf(k.insetPlan(plan, 2), CARD_Z, 0.1, P)}"/>`];
  out.push(SOL(k.slabOf(plan, CARD_Z, CARD.h, P, 3, 0.3), { tone: 'hi', lit: true }));
  const z = CARD_Z + CARD.h;
  // screenshot thumbnail (a phone screen) on the left, rule lines (the claim) on the right
  const shot = { x: plan.x + 3, y: plan.y + 3, w: 8, d: 12, r: 1 };
  out.push(L(k.planOutline(shot, z, P, 3), { tone: 'mid' }));
  out.push(L([0, 1, 2].map((n) => k.lineOnTop([shot.x + 2, shot.y + 3 + n * 3], [shot.x + 6, shot.y + 3 + n * 3], z, P)).join(''), { tone: 'lo', free: true }));
  out.push(L([0, 1, 2, 3].map((n) => k.lineOnTop([plan.x + 14, plan.y + 4 + n * 3.2], [plan.x + (n === 3 ? 18 : 23), plan.y + 4 + n * 3.2], z, P)).join(''), { tone: 'mid', free: true }));
  // from station 4 on, the card carries the agency's check mark
  if (i >= 4) {
    const c = [plan.x + 20, plan.y + 15.4];
    out.push(L(k.onTop([[c[0] - 3, c[1] - 0.6], [c[0] - 1, c[1] + 1.2], [c[0] + 3, c[1] - 2]], z + 0.05, P), { tone: 'lit', className: 'pf-check', free: true }));
  }
  return out.join('');
}

// ── Station 1: inbox tray with a stack of incoming reports ──────────────────────────────────
function station1() {
  const [cx, cy] = S[1];
  const tray = { x: cx - 26, y: cy - 64, w: 52, d: 36, r: 3 };
  add(depth(cx, cy - 46), [
    `<path class="iso-halo" d="${k.haloOf(tray, 0, 14, P)}"/>`,
    SOL(k.slabOf(tray, 0, 4, P, 4, 0.5), { tone: 'mid' }),
    SOL(k.slabOf(k.insetPlan(tray, 2), 4, 10, P, 4, 0.5), { tone: 'mid', inner: L(k.sideSeam(k.insetPlan(tray, 2), 9, P, 4), { tone: 'faint' }) }),
    L(k.planOutline(k.insetPlan(tray, 6), 14, P, 3), { tone: 'lo' }),
  ].join(''), 1);
  // stacked reports in the tray; the top one lifts while the station is active
  const stack = [0, 1, 2].map((n) => {
    const plan = { x: cx - 13 + n * 1.2, y: cy - 55 + n * 0.8, w: CARD.w, d: CARD.d, r: 1.2 };
    const z = 14 + n * 1.6;
    return SOL(k.slabOf(plan, z, 1.4, P, 3, 0.3), { tone: n === 2 ? 'hi' : 'mid' })
      + L([0, 1, 2].map((m) => k.lineOnTop([plan.x + 13, plan.y + 4 + m * 3.2], [plan.x + 22, plan.y + 4 + m * 3.2], z + 1.4, P)).join(''), { tone: 'lo', free: true });
  });
  add(depth(cx, cy - 46) + 0.1, stack.slice(0, 2).join(''), 1);
  const lift = vec([0, 0, 6]);
  add(depth(cx, cy - 46) + 0.2, stack[2], 1, ` class="pf-lift" style="--lx:${lift[0]}px;--ly:${lift[1]}px"`);
  // feeder lever on the side with a knurled knob
  const kx = cx + 30, ky = cy - 50;
  add(depth(kx, ky), [
    SOL(k.slabOf({ x: kx - 2, y: ky - 4, w: 4, d: 8, r: 1 }, 0, 12, P, 2, 0.3), { tone: 'mid' }),
    SOL(k.cylinder(kx, ky, 4, 12, 4, P, 24), { tone: 'mid' }),
    L(k.knurl(kx, ky, 4, 12, 16, 24, P), { tone: 'lo' }),
    D([at([kx, ky, 16])], { size: 0.5, tone: 'hi' }),
  ].join(''), 1);
  // where reports come from: a member of the public's phone on a dock, a chat open on screen
  const [px, py] = [-150, -30];
  const body = { x: px - 7, y: py - 1.5, w: 14, d: 3, r: 1 };
  const scr = [[px - 5.6, py + 1.5, 4.4], [px + 5.6, py + 1.5, 4.4], [px + 5.6, py + 1.5, 24.6], [px - 5.6, py + 1.5, 24.6]].map(at);
  const bubble = (x0, x1, z0, z1) => k.pathOf([[x0, py + 1.5, z0], [x1, py + 1.5, z0], [x1, py + 1.5, z1], [x0, py + 1.5, z1]].map(at), true);
  add(depth(px, py), [
    `<path class="iso-halo" d="${k.haloOf({ x: px - 10, y: py - 5, w: 20, d: 10, r: 2 }, 0, 3, P)}"/>`,
    SOL(k.slabOf({ x: px - 10, y: py - 5, w: 20, d: 10, r: 2 }, 0, 3, P, 3, 0.4), { tone: 'mid' }),
    SOL(k.slabOf(body, 3, 24, P, 2, 0.3), { tone: 'mid' }),
    `<path class="pf-glass" d="M${scr.map((q) => q.join(' ')).join('L')}Z"/>`,
    L(k.pathOf(scr, true), { tone: 'lo' }),
    L(bubble(px - 4.2, px + 1.6, 18, 22.4), { tone: 'mid' }),
    L(bubble(px - 1.6, px + 4.2, 12, 16.4), { tone: 'hi' }),
    L(k.segment([px - 3.4, py + 1.5, 7.4], [px + 3.4, py + 1.5, 7.4], P), { tone: 'lo', free: true }),
    D([at([px, py + 1.5, 26])], { size: 0.45, tone: 'mid' }),
  ].join(''), 1);
  plateNo(1, [cx - 30, cy + 20]);
}

// ── Station 2: AI scanner gantry over the belt, compute box behind ──────────────────────────
function station2() {
  const [cx, cy] = S[2];
  const postH = 50;
  const box = { x: cx - 22, y: cy - 66, w: 44, d: 22, r: 2 };
  add(depth(cx, cy - 55), [
    `<path class="iso-halo" d="${k.haloOf(box, 0, 22, P)}"/>`,
    SOL(k.slabOf(box, 0, 22, P, 3, 0.6), { tone: 'mid', inner: L(k.sideSeam(box, 6, P, 3), { tone: 'faint' }) }),
    // vent slots on top, closed
    L([0, 1, 2, 3, 4].map((n) => k.planOutline({ x: box.x + 6 + n * 6.4, y: box.y + 5, w: 3, d: 12, r: 1.2 }, 22, P, 3)).join(''), { tone: 'lo' }),
    D([at([box.x + box.w - 5, box.y + 4, 22]), at([box.x + box.w - 9, box.y + 4, 22])], { size: 0.7, tone: 'hi' }),
  ].join(''), 2);
  // cable from box to the back post (terminal dots on both ends)
  add(depth(cx, cy - 40), k.wireSvg(at([cx + 4, box.y + box.d, 8]), at([cx, cy - 22, 4]), { via: [at([cx + 6, cy - 32, 2])], tone: 'lo' }), 2);
  const post = (y) => SOL(k.cylinder(cx, y, 3, 0, postH, P, 24), { tone: 'mid' }) + L(k.sideArc(cx, y, 3, 8, P, 12), { tone: 'faint' });
  const footing = (y) => SOL(k.cylinder(cx, y, 5.5, 0, 2.4, P, 24), { tone: 'lo' });
  add(depth(cx, cy - 20), footing(cy - 20) + post(cy - 20), 2);
  add(depth(cx, cy + 20) + 0.5, footing(cy + 20) + post(cy + 20), 2);
  // beam across the top
  const beam = { x: cx - 5, y: cy - 25, w: 10, d: 50, r: 1.5 };
  add(depth(cx, cy + 20) + 1, SOL(k.slabOf(beam, postH, 6, P, 3, 0.5), { tone: 'mid' }) + D([at([cx, beam.y + 3, postH + 6]), at([cx, beam.y + beam.d - 3, postH + 6])], { size: 0.45 }), 2);
  // carriage + lens + scan line, sweeping along the beam while active
  const car = { x: cx - 8, y: cy - 6, w: 16, d: 12, r: 2 };
  const sweep = vec([0, 14, 0]);
  add(depth(cx, cy + 20) + 0.8, [
    SOL(k.slabOf(car, postH - 9, 9, P, 3, 0.5), { tone: 'hi' }),
    SOL(k.cylinder(cx, cy, 4.2, postH - 15, 6, P, 28), { tone: 'hi', crease: 'lo' }),
    L(k.ring(cx, cy, 2.4, postH - 15, P, 20), { tone: 'mid' }),
    `<g class="pf-beam">${D([at([cx, cy, postH - 15])], { size: 0.7, tone: 'hi' })}${L(k.segment([cx, cy, postH - 15], [cx, cy, CARD_Z + CARD.h + 0.2], P), { tone: 'lit' })}${L(k.lineOnTop([cx - 12, cy], [cx + 12, cy], CARD_Z + CARD.h + 0.3, P), { tone: 'lit' })}</g>`,
  ].join(''), 2, ` class="pf-sweep" style="--sx:${sweep[0]}px;--sy:${sweep[1]}px"`);
  plateNo(2, [cx - 30, cy + 20]);
}

// ── Station 3: the agency's filing cabinet, fed by a pneumatic tube from the scanner ───────
function station3() {
  const [cx, cy] = S[3];
  const cab = { x: cx - 22, y: cy - 66, w: 44, d: 34, r: 2 };
  const H = 66;
  const front = cab.y + cab.d;
  add(depth(cx, cy - 50), [
    `<path class="iso-halo" d="${k.haloOf(cab, 0, H, P)}"/>`,
    SOL(k.slabOf(cab, 0, H, P, 3, 0.8), { tone: 'mid' }),
    L(k.planOutline(k.insetPlan(cab, 4), H, P, 3), { tone: 'faint' }),
    // round agency seal on top
    L(k.ring(cx - 6, cab.y + 12, 7, H, P, 40) + k.ring(cx - 6, cab.y + 12, 4.4, H, P, 32), { tone: 'lo' }),
    D([at([cx - 6, cab.y + 12, H])], { size: 0.6, tone: 'mid' }),
  ].join(''), 3);
  // inlet cap where the tube lands
  const inlet = [cx + 10, cab.y + 12];
  add(depth(cx, cy - 50) + 0.1, SOL(k.cylinder(inlet[0], inlet[1], 4.2, H, 4, P, 24), { tone: 'mid' }) + L(k.ring(inlet[0], inlet[1], 2.4, H + 4, P, 20), { tone: 'lo' }), 3);
  // three drawers on the front face; the middle one slides out while active
  const drawer = (z, cls) => {
    const plan = { x: cab.x + 4, y: front, w: cab.w - 8, d: 2.4, r: 0.6 };
    const handle = { x: cx - 6, y: front + 2.4, w: 12, d: 2, r: 0.8 };
    return `<g${cls}>${SOL(k.slabOf(plan, z, 17, P, 2, 0.3), { tone: 'hi' })}${SOL(k.slabOf(handle, z + 10, 2.4, P, 2), { tone: 'mid' })}${L(k.segment([cab.x + 8, front + 2.4, z + 5], [cab.x + 18, front + 2.4, z + 5], P), { tone: 'lo', free: true })}</g>`;
  };
  const slide = vec([0, 9, 0]);
  add(depth(cx, front), drawer(46, ''), 3);
  add(depth(cx, front) + 0.1, drawer(25, ` class="pf-drawer" style="--dx:${slide[0]}px;--dy:${slide[1]}px"`), 3);
  add(depth(cx, front) + 0.2, drawer(4, ''), 3);
  // pneumatic tube from the scanner beam to the cabinet inlet (a wire with terminal dots)
  const [sx, sy] = S[2];
  add(depth(cx, cy - 50) + 0.2, k.wireSvg(at([sx + 22, sy - 55, 18]), at([inlet[0], inlet[1], H + 4]), { via: [at([sx + 40, sy - 56, 30]), at([inlet[0] - 22, inlet[1], H + 22]), at([inlet[0] - 6, inlet[1], H + 22])], tone: 'mid', size: 1.4 }), 3);
  plateNo(3, [cx - 34, cy + 18]);
}

// ── Station 4: verification stamp press over the belt ──────────────────────────────────────
function station4() {
  const [cx, cy] = S[4];
  const col = [cx - 30, cy - 28];
  const top = 60;
  add(depth(...col), [
    `<path class="iso-halo" d="${k.haloOf({ x: col[0] - 9, y: col[1] - 9, w: 18, d: 18, r: 3 }, 0, 4, P)}"/>`,
    SOL(k.slabOf({ x: col[0] - 9, y: col[1] - 9, w: 18, d: 18, r: 3 }, 0, 4, P, 3, 0.5), { tone: 'mid' }),
    D(k.corners({ x: col[0] - 9, y: col[1] - 9, w: 18, d: 18 }, 3).map(([x, y]) => at([x, y, 4])), { size: 0.45 }),
    SOL(k.cylinder(col[0], col[1], 4, 4, top - 4, P, 28), { tone: 'mid' }),
    L(k.sideArc(col[0], col[1], 4, 20, P, 14) + k.sideArc(col[0], col[1], 4, 40, P, 14), { tone: 'faint' }),
  ].join(''), 4);
  // arm from the column to above the belt (a diagonal bar)
  const a0 = [col[0], col[1]];
  const ux = (cx - col[0]) / Math.hypot(cx - col[0], cy - col[1]);
  const uy = (cy - col[1]) / Math.hypot(cx - col[0], cy - col[1]);
  const nx = -uy * 4, ny = ux * 4;
  const arm = [[a0[0] + nx - ux * 5, a0[1] + ny - uy * 5], [cx + nx + ux * 7, cy + ny + uy * 7], [cx - nx + ux * 7, cy - ny + uy * 7], [a0[0] - nx - ux * 5, a0[1] - ny - uy * 5]];
  add(depth(cx, cy) + 1.2, SOL(k.extrude(arm, top, 7, P, { bevel: 0.4 }), { tone: 'mid' }) + D([at([a0[0], a0[1], top + 7]), at([cx, cy, top + 7])], { size: 0.5 }), 4);
  // stamp: rod + head + rubber, pressing down onto the card while active
  const headZ = 30;
  const press = vec([0, 0, -(headZ - (CARD_Z + CARD.h + 2.4))]);
  add(depth(cx, cy) + 1, [
    SOL(k.cylinder(cx, cy, 1.8, headZ + 10, top - headZ - 10, P, 16), { tone: 'hi', crease: 'none' }),
    SOL(k.cylinder(cx, cy, 9, headZ + 2.4, 7.6, P, 36, 0.5), { tone: 'hi', crease: 'lo' }),
    L(k.knurl(cx, cy, 9, headZ + 5, headZ + 9, 36, P), { tone: 'lo' }),
    SOL(k.cylinder(cx, cy, 8, headZ, 2.4, P, 36), { tone: 'mid' }),
  ].join(''), 4, ` class="pf-press" style="--px:${press[0]}px;--py:${press[1]}px"`);
  // ink pad beside the belt
  const pad = { x: cx + 18, y: cy - 34, w: 16, d: 12, r: 2 };
  add(depth(pad.x + 8, pad.y + 6), SOL(k.slabOf(pad, 0, 4, P, 3, 0.4), { tone: 'mid' }) + L(k.planOutline(k.insetPlan(pad, 2), 4, P, 3), { tone: 'lo' }), 4);
  plateNo(4, [cx + 28, cy - 2], 'y');
}

// ── Station 5: the portal monitor ──────────────────────────────────────────────────────────
function station5() {
  const [cx] = S[5];
  const fy = 30; // screen front plane (y)
  const scr = { x: cx - 38, y: fy - 4, w: 76, d: 4, r: 1 };
  const z0 = 20, z1 = 68;
  add(depth(cx, 20), [
    `<path class="iso-halo" d="${k.haloOf({ x: cx - 16, y: 12, w: 32, d: 14, r: 3 }, 0, 3, P)}"/>`,
    SOL(k.slabOf({ x: cx - 16, y: 12, w: 32, d: 14, r: 3 }, 0, 3, P, 3, 0.5), { tone: 'mid' }),
    SOL(k.slabOf({ x: cx - 4, y: 16, w: 8, d: 4, r: 1 }, 3, z0 - 3, P, 2), { tone: 'mid' }),
    SOL(k.slabOf(scr, z0, z1 - z0, P, 2, 0.4), { tone: 'mid' }),
  ].join(''), 5);
  // screen glass inset on the front face, with the published page drawn on it
  const glass = [[scr.x + 3, fy, z0 + 3], [scr.x + scr.w - 3, fy, z0 + 3], [scr.x + scr.w - 3, fy, z1 - 3], [scr.x + 3, fy, z1 - 3]];
  const g = glass.map(at);
  const xL = scr.x + 7, xR = scr.x + scr.w - 7;
  const line = (x0, x1, z) => k.segment([x0, fy, z], [x1, fy, z], P);
  add(depth(cx, fy) + 0.1, [
    `<path class="pf-glass" d="M${g.map((p) => p.join(' ')).join('L')}Z"/>`,
    L(k.pathOf(g, true), { tone: 'lo' }),
    // browser bar
    L(line(scr.x + 3, scr.x + scr.w - 3, z1 - 9), { tone: 'faint' }),
    D([at([xL, fy, z1 - 6]), at([xL + 3, fy, z1 - 6]), at([xL + 6, fy, z1 - 6])], { size: 0.6, tone: 'mid' }),
    // the published fact-check appears line by line
    `<g class="pf-type">`,
    `<g style="--i:0">${L(line(xL, xL + 30, z1 - 15), { tone: 'hi', free: true })}</g>`,
    `<g style="--i:1">${L(line(xL, xL + 44, z1 - 20), { tone: 'mid', free: true })}</g>`,
    `<g style="--i:2">${L(line(xL, xL + 40, z1 - 24), { tone: 'mid', free: true })}</g>`,
    `<g style="--i:3">${L(line(xL, xL + 26, z1 - 28), { tone: 'mid', free: true })}</g>`,
    `<g style="--i:4">${L(k.pathOf([at([xL, fy, z0 + 12]), at([xL + 14, fy, z0 + 12]), at([xL + 14, fy, z0 + 7]), at([xL, fy, z0 + 7])], true), { tone: 'lit' })}</g>`,
    `</g>`,
    // photo block on the right of the page
    L(k.pathOf([at([xR - 18, fy, z1 - 14]), at([xR, fy, z1 - 14]), at([xR, fy, z0 + 7]), at([xR - 18, fy, z0 + 7])], true), { tone: 'lo' }),
  ].join(''), 5);
  plateNo(5, [cx - 30, 98]);
}

// ── Station 6: broadcast mast sending the result to phones ─────────────────────────────────
function station6() {
  const [cx, cy] = S[6];
  const m = [cx - 30, cy - 34];
  const base = { x: m[0] - 12, y: m[1] - 12, w: 24, d: 24, r: 3 };
  add(depth(...m), [
    `<path class="iso-halo" d="${k.haloOf(base, 0, 4, P)}"/>`,
    SOL(k.slabOf(base, 0, 4, P, 3, 0.5), { tone: 'mid' }),
    D(k.corners(base, 3).map(([x, y]) => at([x, y, 4])), { size: 0.45 }),
    SOL(k.cylinder(m[0], m[1], 5, 4, 30, P, 28), { tone: 'mid' }),
    SOL(k.cylinder(m[0], m[1], 3.6, 34, 34, P, 24), { tone: 'mid' }),
    SOL(k.cylinder(m[0], m[1], 2.2, 68, 30, P, 20), { tone: 'mid' }),
    L([20, 50, 84].map((z, n) => k.sideArc(m[0], m[1], [5, 3.6, 2.2][n], z, P, 12)).join(''), { tone: 'faint' }),
    SOL(k.cylinder(m[0], m[1], 7, 96, 2, P, 32), { tone: 'hi' }),
    SOL(k.cylinder(m[0], m[1], 1, 98, 14, P, 12), { tone: 'hi', crease: 'none' }),
    D([at([m[0], m[1], 112])], { size: 0.9, tone: 'hi' }),
  ].join(''), 6);
  // signal rings around the mast head, pulsing outwards while active
  add(depth(...m) + 0.5, `<g class="pf-rings">${[10, 16, 22].map((r, n) => `<g style="--i:${n}">${L(k.ring(m[0], m[1], r, 104, P, 48), { tone: 'lit' })}</g>`).join('')}</g>`, 6);
  // three phones standing in front, their screens light up while active
  const phones = [[-150, 108], [-100, 112], [-50, 108]];
  for (const [n, [px, py]] of phones.entries()) {
    const body = { x: px - 7, y: py - 1.5, w: 14, d: 3, r: 1 };
    const screen = [[px - 5.6, py + 1.5, 3.4], [px + 5.6, py + 1.5, 3.4], [px + 5.6, py + 1.5, 23.6], [px - 5.6, py + 1.5, 23.6]].map(at);
    add(depth(px, py), [
      SOL(k.slabOf({ x: px - 9, y: py - 4, w: 18, d: 8, r: 2 }, 0, 2, P, 3), { tone: 'lo' }),
      SOL(k.slabOf(body, 2, 24, P, 2, 0.3), { tone: 'mid' }),
      `<path class="pf-phone" style="--i:${n}" d="M${screen.map((p) => p.join(' ')).join('L')}Z"/>`,
      L(k.pathOf(screen, true), { tone: 'lo' }),
      L(k.segment([px - 3, py + 1.5, 19], [px + 3, py + 1.5, 19], P) + k.segment([px - 3, py + 1.5, 16], [px + 1, py + 1.5, 16], P), { tone: 'mid', free: true }),
    ].join(''), 6);
  }
  plateNo(6, [cx + 30, cy + 22]);
}

// Small engraved number plate at each station (01–06), lying on the bench
function plateNo(n, [x, y], along = 'x') {
  const plan = along === 'x' ? { x: x - 7, y: y - 4, w: 14, d: 8, r: 1 } : { x: x - 4, y: y - 7, w: 8, d: 14, r: 1 };
  add(depth(x, y) - 0.2, SOL(k.slabOf(plan, 0, 0.8, P, 2, 0.3), { tone: 'lo', crease: 'none' })
    + k.faceTextSvg(k.topMatrix([x, y + (along === 'x' ? 1.8 : 0)], 0.8, P, along === 'x' ? 'x' : 'y'), String(n).padStart(2, '0'), { size: 5, tone: 'hi', anchor: 'middle' }), n);
}


// ── Extra detail: the parts that hold the parts ───────────────────────────────────────────
function details() {
  const seal = (x, y, z, r = 2.2) => L(k.ring(x, y, r, z, P, 16), { tone: 'lo' }) + D([at([x, y, z])], { size: 0.45, tone: 'mid' });

  // Belt drive: a motor housing at the start of the back belt, pulley with knurl, power cable
  const motor = { x: -160, y: -84, w: 26, d: 22, r: 2.5 };
  add(depth(-147, -73) - 2, [
    `<path class="iso-halo" d="${k.haloOf(motor, 0, 16, P)}"/>`,
    SOL(k.slabOf(motor, 0, 16, P, 3, 0.6), { tone: 'mid', inner: L(k.sideSeam(motor, 5, P, 3), { tone: 'faint' }) }),
    L([0, 1, 2, 3].map((n) => k.planOutline({ x: motor.x + 4 + n * 5, y: motor.y + 4, w: 2.4, d: 14, r: 1.1 }, 16, P, 3)).join(''), { tone: 'lo' }),
    D(k.corners(motor, 2.6).map(([x, y]) => at([x, y, 16])), { size: 0.4 }),
  ].join(''));
  add(depth(-147, -73) - 1.9, SOL(k.cylinder(-134, -66, 6, 4, 6, P, 28), { tone: 'mid' }) + L(k.knurl(-134, -66, 6, 4, 10, 30, P), { tone: 'lo' }) + seal(-134, -66, 10, 2));
  add(depth(-150, -100), k.wireSvg(at([-150, -84, 6]), at([PLATE.x + 30, PLATE.y + 40, 0]), { via: [at([-152, -104, 1]), at([PLATE.x + 30, -104, 0.6])], tone: 'lo' }));
  // emergency stop: a round mushroom button on a small pedestal by the motor
  add(depth(-158, -112), SOL(k.slabOf({ x: -164, y: -118, w: 12, d: 12, r: 2 }, 0, 6, P, 3, 0.4), { tone: 'mid' }) + SOL(k.cylinder(-158, -112, 4.2, 6, 3, P, 24), { tone: 'hi', crease: 'lo' }) + L(k.ring(-158, -112, 2.4, 9, P, 16), { tone: 'mid' }));

  // Corner guards where the belts turn, with two screws each
  for (const [x, y] of [[98, -80], [98, 52]]) {
    const g = { x, y, w: 28, d: 28, r: 4 };
    add(depth(x + 14, y + 14) - 0.5, SOL(k.slabOf(g, 0, 2, P, 4, 0.4), { tone: 'lo', crease: 'none' }) + D([at([x + 5, y + 5, 2]), at([x + 23, y + 23, 2])], { size: 0.45, tone: 'mid' }));
  }
  // Rail feet along the belts (small blocks under the outer rails)
  const feet = [];
  for (let x = -116; x <= 112; x += 38) feet.push([x, -84], [x, 82]);
  for (let y = -40; y <= 40; y += 38) feet.push([129, y]);
  for (const [x, y] of feet) add(depth(x, y) - 0.4, SOL(k.slabOf({ x: x - 3, y: y - 3, w: 6, d: 6, r: 1 }, 0, 1.6, P, 2), { tone: 'lo', crease: 'none' }) + D([at([x, y, 1.6])], { size: 0.35, tone: 'mid' }));

  // S1: a guide fence beside the tray and an "incoming" counter with three digits
  const [x1, y1] = S[1];
  add(depth(x1 - 34, y1 - 46), SOL(k.slabOf({ x: x1 - 36, y: y1 - 62, w: 4, d: 32, r: 1 }, 0, 12, P, 2, 0.3), { tone: 'mid' }) + D([at([x1 - 34, y1 - 58, 12]), at([x1 - 34, y1 - 34, 12])], { size: 0.4 }));
  const ctr = { x: x1 + 24, y: y1 - 74, w: 20, d: 12, r: 1.5 };
  add(depth(x1 + 34, y1 - 68), SOL(k.slabOf(ctr, 0, 8, P, 3, 0.4), { tone: 'mid' }) + [0, 1, 2].map((n) => L(k.planOutline({ x: ctr.x + 3 + n * 5, y: ctr.y + 3, w: 4, d: 6, r: 0.6 }, 8, P, 2), { tone: 'lo' })).join('') + D([at([ctr.x + 5, ctr.y + 6, 8])], { size: 0.5, tone: 'hi' }), 1);

  // S2: cable chain along the beam, status LEDs on the carriage side, a knob on the compute box
  const [x2, y2] = S[2];
  add(depth(x2, y2 + 20) + 1.1, L(k.onTop([[x2 + 6, y2 - 22], [x2 + 9, y2 - 16], [x2 + 6, y2 - 10], [x2 + 9, y2 - 4], [x2 + 6, y2 + 2]], 56, P), { tone: 'lo' }) + D([at([x2 + 6, y2 - 22, 56]), at([x2 + 6, y2 + 2, 56])], { size: 0.5 }), 2);
  add(depth(x2 - 18, y2 - 50), SOL(k.cylinder(x2 - 14, y2 - 52, 3.2, 22, 3, P, 20), { tone: 'mid' }) + L(k.knurl(x2 - 14, y2 - 52, 3.2, 22, 25, 18, P), { tone: 'lo' }), 2);

  // S3: cabinet feet, keyholes on each drawer, tube clamps on the pneumatic line
  const [x3, y3] = S[3];
  const front = y3 - 66 + 34;
  add(depth(x3, front) + 0.3, D([4 + 12, 25 + 12, 46 + 12].map((z) => at([x3 + 14, front + 2.4, z])), { size: 0.6, tone: 'hi' }), 3);
  for (const [x, y] of [[x3 - 18, y3 - 62], [x3 + 18, y3 - 62], [x3 - 18, y3 - 36], [x3 + 18, y3 - 36]]) add(depth(x, y) - 0.6, SOL(k.cylinder(x, y, 2.2, -0.01, 0.8, P, 12), { tone: 'lo' }), 3);
  add(depth(76, -126), seal(...[S[2][0] + 40, S[2][1] - 56], 30, 2.4), 3);

  // S4: a return spring around the stamp rod and a clamp collar on the column
  const [x4, y4] = S[4];
  // return spring: a coil sleeve around the rod, its turns drawn on the sleeve so each ends on its outline
  const turns = [];
  for (let z = 44.6; z <= 57; z += 2.6) turns.push(k.sideArc(x4, y4, 3.4, z, P, 16));
  add(depth(x4, y4) + 1.05, SOL(k.cylinder(x4, y4, 3.4, 42, 18, P, 20), { tone: 'mid', crease: 'none', inner: L(turns.join(''), { tone: 'lo' }) }), 4);
  add(depth(x4 - 30, y4 - 28) + 0.1, SOL(k.cylinder(x4 - 30, y4 - 28, 5.6, 46, 5, P, 28), { tone: 'mid' }) + SOL(k.cylinder(x4 - 30 + 6.6, y4 - 28, 1.6, 47, 3, P, 12), { tone: 'mid' }), 4);

  // S5: keyboard in front of the monitor (key grid), a webcam on top
  const [x5] = S[5];
  const kb = { x: x5 - 26, y: 36, w: 52, d: 12, r: 1.5 };
  add(depth(x5, 42), SOL(k.slabOf(kb, 0, 2.4, P, 3, 0.4), { tone: 'mid' }) + D(k.dotGrid(kb.x + 4, kb.y + 3, 12, 3, 4, 2.4, P), { tone: 'lo' }), 5);
  add(depth(x5, 26) + 0.2, SOL(k.slabOf({ x: x5 - 4, y: 26.5, w: 8, d: 3, r: 1 }, 68, 2.4, P, 2), { tone: 'mid' }) + D([at([x5, 29.5, 69.2])], { size: 0.5, tone: 'hi' }), 5);

  // S6: guy wires from the mast to anchors on the bench, a control box at its foot
  const m = [S[6][0] - 30, S[6][1] - 34];
  for (const [ax, ay] of [[m[0] - 26, m[1] - 18], [m[0] + 24, m[1] - 22], [m[0] - 14, m[1] + 26]]) {
    add(depth(ax, ay) - 0.3, SOL(k.cylinder(ax, ay, 2.6, 0, 2, P, 16), { tone: 'mid' }) + k.wireSvg(at([ax, ay, 2]), at([m[0], m[1], 66]), { tone: 'faint', size: 0.9 }), 6);
  }
  const box6 = { x: m[0] + 14, y: m[1] + 6, w: 16, d: 12, r: 1.5 };
  add(depth(m[0] + 22, m[1] + 12), SOL(k.slabOf(box6, 0, 10, P, 3, 0.4), { tone: 'mid' }) + D([at([box6.x + 4, box6.y + 4, 10]), at([box6.x + 8, box6.y + 4, 10]), at([box6.x + 12, box6.y + 4, 10])], { size: 0.55, tone: 'hi' }) + k.wireSvg(at([box6.x, box6.y + 6, 4]), at([m[0], m[1], 10]), { tone: 'lo' }), 6);
}

// ── Assemble ───────────────────────────────────────────────────────────────────────────────
add(-2e6, floor());
add(-1e6, bench());
BELTS.forEach((b) => add(-1e5 + depth(b.x + b.w / 2, b.y + b.d / 2), belt(b)));
station1();
station2();
station3();
station4();
station5();
station6();
details();

// Card slots: drawn just after everything behind its station, before what stands in front or above
const order = [1, 2, 3, 4, 5, 6];
for (const i of order) {
  const [cx, cy] = S[i];
  const prev = S[Math.max(1, i - 1)];
  const next = S[Math.min(6, i + 1)];
  const from = vec([(prev[0] - cx) * 0.55, (prev[1] - cy) * 0.55, 0]);
  const to = vec([(next[0] - cx) * 0.55, (next[1] - cy) * 0.55, 0]);
  add(depth(cx, cy) + 0.3, cardAt(S[i], i), 0, ` class="pf-card" data-card="${i}" style="--fx:${from[0]}px;--fy:${from[1]}px;--tx:${to[0]}px;--ty:${to[1]}px"`);
}

items.sort((a, b) => a.key - b.key);

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    'Mesin semakan fakta: sebuah laporan bergerak di atas tali sawat melalui enam stesen: dulang penerimaan, pengimbas AI, kabinet agensi, cop pengesahan, monitor portal dan menara penyiar ke telefon.',
  body: items.map((it) => it.svg),
  className: 'pf-svg',
});

// Generated CSS: which card shows at each step, and where the others wait (before/after)
const cardRules = [];
for (let s = 1; s <= 6; s++) {
  for (let i = 1; i <= 6; i++) {
    if (i === s) continue;
    cardRules.push(`.pf[data-step="${s}"] .pf-card[data-card="${i}"]{transform:translate(var(--${i < s ? 'tx' : 'fx'}),var(--${i < s ? 'ty' : 'fy'}))}`);
  }
  cardRules.push(`.pf[data-step="${s}"] [data-st="${s}"]{opacity:1}`);
  cardRules.push(`.pf[data-step="${s}"] .pf-card[data-card="${s}"]{opacity:1;transform:none}`);
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(
  OUT,
  `// Generated by tools/process-figure/build.mjs — do not edit by hand.\n` +
    `export const PROCESS_SVG = ${JSON.stringify(svg)};\n` +
    `export const PROCESS_STEP_CSS = ${JSON.stringify(cardRules.join('\n'))};\n`,
);
console.log('wrote', OUT, `(${(svg.length / 1024).toFixed(0)} KB, ${items.length} items)`);
