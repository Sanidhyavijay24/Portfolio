/**
 * @file aeroml.js
 * @description AeroML as a wind tunnel. The wing section changes shape; the gauges show what the
 * three trained models predict for it (exported from the ONNX ensemble at Re 1,000,000, Mach 0).
 * @module frontend/scripts/machines
 */

import { D, L, S, camera, figureSvg, k, part } from './common.js';
import data from './data/aero.json';

const PLATE = { x: -134, y: -62, w: 268, d: 132, r: 9 };
const FLOOR_Z = 44;
const TOP_Z = 146;
const WING_Z = 98;
const CHORD = 116;
const NOSE = -60;
const BACK = -40;
const FRONT = 16;
const SMOKE_Y = 20;
const { P, at, poly, base, frontText, gauge } = camera(PLATE, [[-128, -48, TOP_Z], [128, -48, TOP_Z]]);

const PANEL = { x: -8, y: 46, w: 126, d: 7, r: 1.6 };
const FACE = PANEL.y + PANEL.d;
const lift = gauge(24, FACE, 33, 25, { from: 60, to: 180, step: 10, every: 3 });
const clmax = gauge(86, FACE, 33, 25, { from: 1, to: 2, step: 0.1, every: 5 });

const table = (id, value) => {
  const list = data[id];
  const at0 = list.findIndex((r) => r[0] >= value - 1e-6);
  const b = list[at0 < 0 ? list.length - 1 : at0];
  const a = list[Math.max(0, (at0 < 0 ? list.length : at0) - 1)];
  const t = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (value - a[0]) / (b[0] - a[0])));
  const mix = (p, q) => p.map((v, i) => v + (q[i] - v) * t);
  const ld = mix(a[1], b[1]);
  const cl = mix(a[2], b[2]);
  const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
  return { ld, mean: mean(ld), spread: Math.max(...ld) - Math.min(...ld), cl: mean(cl) };
};
const shape = (id, value) => (id === 'camber' ? { m: value / 100, t: 0.12 } : { m: 0.02, t: value / 100 });

// NACA four-digit section, max camber at 40% chord.
function section({ m, t }, n = 34) {
  const p = 0.4;
  const upper = [];
  const lower = [];
  for (let i = 0; i <= n; i++) {
    const x = 0.5 * (1 - Math.cos((Math.PI * i) / n));
    const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x ** 2 + 0.2843 * x ** 3 - 0.1015 * x ** 4);
    const yc = x < p ? (m / p ** 2) * (2 * p * x - x * x) : (m / (1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x);
    const th = Math.atan(x < p ? ((2 * m) / p ** 2) * (p - x) : ((2 * m) / (1 - p) ** 2) * (p - x));
    upper.push([x - yt * Math.sin(th), yc + yt * Math.cos(th)]);
    lower.push([x + yt * Math.sin(th), yc - yt * Math.cos(th)]);
  }
  return { upper, lower };
}
const place = ([x, z], y) => [NOSE + x * CHORD, y, WING_Z + z * CHORD];

function wing(form) {
  const { upper, lower } = section(form);
  const ring = [...upper, ...lower.slice(1, -1).reverse()];
  const front = poly(ring.map((q) => place(q, FRONT)), true);
  const skin = (from, to) => {
    let d = '';
    for (let i = from; i < to; i++) d += poly([place(upper[i], FRONT), place(upper[i + 1], FRONT), place(upper[i + 1], BACK), place(upper[i], BACK)], true);
    return d;
  };
  const crest = upper.findIndex((q, i) => i > 0 && upper[i + 1] && upper[i + 1][1] < q[1]);
  const all = skin(0, upper.length - 1);
  const back = poly(upper.map((q) => place(q, BACK)));
  const tail = poly([place(upper.at(-1), FRONT), place(upper.at(-1), BACK)]);
  // The leading edge's own silhouette: the generator that sits furthest left on screen.
  const left = ring.reduce((best, q) => (at(place(q, 0))[0] < at(place(best, 0))[0] ? q : best), ring[0]);
  const ribs = [-26, -12, 2].map((y) => poly(upper.map((q) => place(q, y)))).join('');
  return `<g class="iso-solid" data-lit><path class="iso-fill" d="${all}${front}"/><path class="iso-top" d="${skin(0, Math.max(1, crest))}"/><path class="iso-shade" data-shade="3" d="${skin(Math.max(1, crest), upper.length - 1)}"/><path class="iso-shade" data-shade="1" d="${front}"/></g>`
    + L(ribs, { tone: 'lo' })
    + L(back + tail + poly([place(left, FRONT), place(left, BACK)]) + front, { tone: 'lit' })
    + D([0.3, 0.62].map((x) => at(place([x, form.m * 0.8], FRONT))), { size: 1.2, tone: 'hi' });
}

function smoke(form) {
  const { upper, lower } = section(form, 40);
  const edge = (side, x) => {
    if (x <= 0 || x >= 1) return 0;
    const i = side.findIndex((q) => q[0] >= x);
    return side[Math.max(0, i)][1] * CHORD;
  };
  const soft = (side, x) => {
    let sum = 0;
    let weight = 0;
    for (let j = -4; j <= 4; j++) { const w = Math.exp(-(j * j) / 7); sum += w * edge(side, x + j * 0.035); weight += w; }
    return sum / weight;
  };
  let d = '';
  for (const h of [40, 30, 21, 13, 6.5, -6.5, -13, -21, -30]) {
    const side = h > 0 ? upper : lower;
    const line = [];
    for (let i = 0; i <= 60; i++) {
      const x = -104 + i * 3.6;
      const u = (x - NOSE) / CHORD;
      const wash = form.m * 90 / (1 + Math.exp(-(u - 0.95) * 9));
      line.push([x, SMOKE_Y, WING_Z + h + soft(side, u) * Math.exp(-Math.abs(h) / 26) - wash * Math.exp(-Math.abs(h) / 40)]);
    }
    d += poly(line);
  }
  return L(d, { tone: 'hi' });
}

function tunnel() {
  const out = [];
  for (const [x, y] of [[-96, -40], [96, -40], [-96, 14], [96, 14]]) {
    out.push(S(k.cylinder(x, y, 7, 0, 3, P, 28, 0.4), { tone: 'mid' }));
    out.push(S(k.cylinder(x, y, 4, 3, FLOOR_Z - 9, P, 24), { tone: 'mid', crease: 'none' }));
  }
  const floor = { x: -108, y: -50, w: 216, d: 74, r: 2 };
  out.push(S(k.slabOf(floor, FLOOR_Z - 6, 6, P, 4, 0.8), { tone: 'mid', inner: L(k.sideSeam(floor, FLOOR_Z - 3, P, 4), { tone: 'faint' }) }));
  out.push(L(k.planOutline(k.insetPlan(floor, 4), FLOOR_Z, P), { tone: 'faint' }));
  // back rails of the open test section
  for (const z of [FLOOR_Z + 30, TOP_Z - 8]) out.push(S(k.slabOf({ x: -104, y: -48, w: 208, d: 4, r: 0.6 }, z, 4, P, 2), { tone: 'lo' }));
  // sting: turntable, strut and yaw collar under the wing
  out.push(S(k.cylinder(-6, -12, 20, FLOOR_Z, 3, P, 52, 0.5), { tone: 'mid' }));
  const ticks = k.radialTicks(-6, -12, 18.6, 36, 3, FLOOR_Z + 3, [1.8, 3.4], P);
  out.push(L(ticks.minor, { tone: 'lo' }), L(ticks.major, { tone: 'mid' }));
  out.push(S(k.cylinder(-6, -12, 7, FLOOR_Z + 3, 4, P, 30, 0.4), { tone: 'mid' }));
  out.push(S(k.cylinder(-6, -12, 3.2, FLOOR_Z + 7, WING_Z - FLOOR_Z - 8, P, 22), { tone: 'mid', crease: 'none' }));
  return out.join('');
}

// Inlet and outlet are the same housing; only the outlet's open end faces the viewer.
function housing(x, fan) {
  const box = { x, y: -52, w: 26, d: 78, r: 3 };
  const h = TOP_Z - FLOOR_Z + 8;
  const out = [S(k.slabOf(box, FLOOR_Z - 8, h, P, 5, 1), { tone: 'mid', inner: L([FLOOR_Z, TOP_Z - 10].map((z) => k.sideSeam(box, z, P, 5)).join(''), { tone: 'faint' }) })];
  out.push(D(k.corners(box, 5).map(([a, b]) => at([a, b, FLOOR_Z - 8 + h])), { size: 0.6 }));
  for (const z of [FLOOR_Z + 12, FLOOR_Z + 48, FLOOR_Z + 80]) out.push(D([at([x + 5, 26, z]), at([x + 21, 26, z])], { size: 0.6 }));
  const c = [x + 26, -13, WING_Z - 4];
  const ring = (r) => k.sideRing(c, r, 'x', P, 60);
  if (fan) {
    out.push(`<path class="iso-fill" d="${ring(35)}"/>`, L(ring(35), { tone: 'hi' }), L(ring(32), { tone: 'lo' }));
    let blades = '';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const q = (r, b) => [c[0], c[1] + Math.cos(b) * r, c[2] + Math.sin(b) * r];
      blades += poly([q(7, a), q(20, a + 0.12), q(32, a + 0.34), q(32, a + 0.62), q(20, a + 0.44), q(7, a + 0.4)], true);
    }
    out.push(`<path class="iso-shade" data-shade="3" d="${blades}"/>`, L(blades, { tone: 'mid' }));
    out.push(`<path class="iso-fill" d="${ring(7)}"/>`, L(ring(7) + ring(3), { tone: 'hi' }));
  } else {
    // honeycomb straightener
    out.push(`<path class="iso-fill" d="${ring(35)}"/>`, L(ring(35), { tone: 'mid' }));
    const cells = [];
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const y = i * 7.6 + (j % 2 ? 3.8 : 0);
      const z = j * 6.6;
      if (Math.hypot(y, z) < 30) cells.push(k.sideRing([c[0], c[1] + y, c[2] + z], 3, 'x', P, 6));
    }
    out.push(L(cells.join(''), { tone: 'lo' }));
  }
  return out.join('');
}

function panel() {
  const out = [];
  for (const x of [PANEL.x + 14, PANEL.x + PANEL.w - 14]) out.push(S(k.slabOf({ x: x - 7, y: PANEL.y - 4, w: 14, d: 16, r: 2 }, 0, 4, P, 4, 0.4), { tone: 'mid' }));
  out.push(S(k.slabOf(PANEL, 4, 62, P, 4, 0.7), { tone: 'hi', crease: 'lo' }));
  out.push(D([[PANEL.x + 4, 8], [PANEL.x + PANEL.w - 4, 8], [PANEL.x + 4, 62], [PANEL.x + PANEL.w - 4, 62]].map(([x, z]) => at([x, FACE, z])), { size: 0.7 }));
  out.push(lift.art, clmax.art);
  out.push(frontText(24, FACE, 20, 'L/D', 5.6, 'hi'), frontText(86, FACE, 20, 'CL', 5.6, 'hi'));
  return out.join('');
}

const needles = (r) => r.ld.map((v) => lift.needle(v)).join('');

function figure() {
  const form = shape('camber', 2);
  const r = table('camber', 2);
  return figureSvg(
    'A small wind tunnel. A wing section sits in the smoke stream on a strut. Two gauges in front read the predicted lift-to-drag ratio, with one needle for each of three trained models, and the predicted maximum lift coefficient.',
    [
      base('AEROML 002', { x: -122, y: 40, w: 62, d: 15, r: 1.5 }),
      tunnel(), housing(-130, false),
      part('wing', wing(form)), part('smoke', smoke(form)),
      housing(104, true), panel(),
      `<path data-part="aim" class="iso-line thick aim" data-tone="lit" d="${lift.needle(GOAL.camber, -27)}"/>`,
      `<path data-part="ld" class="iso-line thick" data-tone="lit" d="${needles(r)}"/>`,
      `<path data-part="cl" class="iso-line thick" data-tone="lit" d="${clmax.needle(r.cl)}"/>`
    ]
  );
}

const GOAL = { camber: 120, thickness: 90 };
const NOTE = 'Gauge readings are real predictions from the three trained models at Re 1,000,000, one needle each. Where the needles spread apart, the models disagree. The smoke lines are only a drawing.';
const caseOf = (id, label, slider, hint) => ({ label, slider, hint, note: NOTE, rows: [['Lift/drag', 'Mean of the three models', 'mean'], ['Max lift', 'Lift coefficient before stall', 'cl'], ['Spread', 'Gap between the three models', 'spread']] });

export default {
  id: 'aeroml',
  figure,
  auto: 'Design it backwards',
  cases: {
    camber: caseOf('camber', 'Change the curve', { label: 'Camber', min: 0, max: 8, step: 0.25, value: 2, format: (v) => `${v.toFixed(2)}%` }, 'Bend the wing until lift/drag reaches 120, the mark on the left gauge.'),
    thickness: caseOf('thickness', 'Change the thickness', { label: 'Thickness', min: 6, max: 24, step: 1, value: 12, format: (v) => `${v.toFixed(0)}%` }, 'Find the thickness where lift/drag comes down to 90.')
  },
  read(value, id) {
    const r = table(id, value);
    return { values: { mean: r.mean.toFixed(0), cl: r.cl.toFixed(2), spread: r.spread.toFixed(1) }, state: r.spread > 10 ? 'Models disagree' : 'Models agree', alert: false };
  },
  // Bracketing search towards the target, the one-dimensional version of the reverse designer.
  probes(id) {
    const list = data[id].map((r) => r[0]);
    const f = (v) => table(id, v).mean - GOAL[id];
    let lo = 0;
    let hi = list.length - 1;
    const seen = [list[lo], list[hi]];
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      seen.push(list[mid]);
      if (f(list[mid]) * f(list[lo]) > 0) lo = mid; else hi = mid;
    }
    const best = Math.abs(f(list[lo])) < Math.abs(f(list[hi])) ? list[lo] : list[hi];
    if (seen.at(-1) !== best) seen.push(best);
    return seen;
  },
  busy: (v, id) => `Trying ${v}% ${id}`,
  judge(v, id, last) {
    return last ? { state: 'accepted', text: `Found it. ${v}% ${id} gives a predicted lift/drag of ${table(id, v).mean.toFixed(0)}, the closest step to ${GOAL[id]}.` } : null;
  },
  create({ part: get, ease }) {
    let v = 2;
    return {
      get value() { return v; },
      reset(next) { v = next; },
      step(dt, target, id) {
        v = ease(v, target, dt, 0.16);
        const r = table(id, v);
        const form = shape(id, v);
        get('wing').innerHTML = wing(form);
        get('smoke').innerHTML = smoke(form);
        get('ld').setAttribute('d', needles(r));
        get('cl').setAttribute('d', clmax.needle(r.cl));
        get('aim').setAttribute('d', lift.needle(GOAL[id], -27));
        return v === target;
      }
    };
  }
};
