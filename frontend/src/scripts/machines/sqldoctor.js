/**
 * @file sqldoctor.js
 * @description SQL Doctor as a comparator bench. One yoke raises the same row (two identical
 * pegs) under two sets of trip rods. A rod trips when the row's age reaches it, which drops a
 * weight on that query's pan. Equal results keep the balance level; a wrong rewrite tips it.
 * @module frontend/scripts/machines
 */

import * as k from './kit/iso-kit.mjs';
import * as G from './kit/lathe.mjs';
import { HEIGHT, WIDTH, figureSvg } from './common.js';

const AGE = [9, 27];

const CASES = {
  bad: {
    original: 'SELECT id FROM users WHERE age > 21',
    rewrite: 'SELECT id FROM users WHERE age >= 21',
    trips: { leftA: 22, leftB: null, right: 21 },
    left: (age) => age > 21,
    right: (age) => age >= 21,
    probes: [20, 22, 21],
    note: 'Simplified to a table with one row. In the real run on this pair, SQL Doctor tried 246 test tables and shrank the failure to this same row, age 21.'
  },
  good: {
    original: 'SELECT id FROM users WHERE age > 18 AND age > 10',
    rewrite: 'SELECT id FROM users WHERE age > 18',
    trips: { leftA: 19, leftB: 11, right: 19 },
    left: (age) => age > 18 && age > 10,
    right: (age) => age > 18,
    probes: [9, 10, 11, 17, 18, 19],
    note: "Simplified to a table with one row. SQL Doctor's own verdict on this pair is TESTED_EQUIVALENT."
  }
};

const PLATE = { x: -134, y: -62, w: 268, d: 132, r: 9 };
const PLATE_H = 12;
const FOOT_H = 9;
const TOWER_Y = -32;
const POST_X = 112;
const STATION = 54;
const UNIT = 4.2;
const YOKE_H = 7;
const PEG_H = 24;
const HEAD_Z = 136;
const HEAD_H = 9;
const HEAD_TOP = HEAD_Z + HEAD_H;
const ROD_L = 58;
const PAN_Y = 40;
const PIVOT_Z = 34;
const PAN_Z = 52;
const PAN_X = 54;
const PAN_R = 18;
const TUBE_Z = 121;
const TUBE_H = 15;
const WEIGHT_H = 8;
const RULER = { x: 88, y: TOWER_Y + 9, w: 13, d: 3, r: 0.6 };

const yokeZ = (age) => 14 + (age - AGE[0]) * UNIT;
const pegTop = (age) => yokeZ(age) + YOKE_H + PEG_H;
const RODS = { leftA: [-STATION - 7, TOWER_Y], leftB: [-STATION + 7, TOWER_Y], right: [STATION - 7, TOWER_Y] };
const PARKED = HEAD_Z - 13;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), [-POST_X, TOWER_Y, HEAD_TOP + 22], [POST_X, TOWER_Y, HEAD_TOP + 22]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 60 }
);

const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const move = (z) => k.translateAlong(P, [0, 0, z]);

function coilZ(x, y, z0, z1, r, turns) {
  const per = 14;
  const n = turns * per;
  let back = '';
  let front = '';
  let run = [];
  let near = null;
  const flush = () => { if (run.length > 1) near ? (front += k.pathOf(run)) : (back += k.pathOf(run)); };
  for (let i = 0; i <= n; i++) {
    const a = (i / per) * Math.PI * 2;
    const point = at([x + r * Math.cos(a), y + r * Math.sin(a), z0 + ((z1 - z0) * i) / n]);
    const [vx, vy] = k.towardViewer(P);
    const isNear = Math.cos(a) * vx + Math.sin(a) * vy > 0;
    if (near !== null && isNear !== near) { run.push(point); flush(); run = []; }
    near = isNear;
    run.push(point);
  }
  flush();
  return { back, front };
}

// ─── Still parts ────────────────────────────────────────────────────

function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 15))) {
    out.push(S(k.cylinder(x, y, 9, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: 'lo' }));
    out.push(S(k.cylinder(x, y, 6, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: 'mid' }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: 'mid', inner: L(k.sideSeam(PLATE, -8, P, 8), { tone: 'faint' }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: 'lo' }));
  const screws = k.corners(PLATE, 11);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(''), { tone: 'lo' }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.6 }));
  // maker's plate
  const label = { x: 66, y: 45, w: 50, d: 15, r: 1.5 };
  out.push(S(k.slabOf(label, 0, 0.9, P, 4), { tone: 'lo' }));
  out.push(L(k.planOutline(k.insetPlan(label, 1.6), 0.9, P), { tone: 'faint' }));
  out.push(k.faceTextSvg(k.topMatrix([label.x + label.w / 2, label.y + 9.6], 0.9, P, 'x'), 'SQLD 001', { size: 6, tone: 'mid', anchor: 'middle' }));
  return out.join('');
}

function towerBack() {
  const out = [];
  for (const x of [-POST_X, POST_X]) {
    const foot = { x: x - 11, y: TOWER_Y - 11, w: 22, d: 22, r: 3 };
    out.push(S(k.slabOf(foot, 0, 5, P, 5, 0.6), { tone: 'mid' }));
    out.push(D(k.corners(foot, 3.6).map(([a, b]) => at([a, b, 5])), { size: 0.55 }));
    out.push(S(k.cylinder(x, TOWER_Y, 6.4, 5, 4, P, 28), { tone: 'mid' }));
    out.push(S(k.cylinder(x, TOWER_Y, 4.2, 9, HEAD_Z - 9, P, 28), { tone: 'mid', crease: 'none', inner: L([20, HEAD_Z - 8].map((z) => k.sideArc(x, TOWER_Y, 4.2, z, P, 16)).join(''), { tone: 'faint' }) }));
  }
  return out.join('');
}

// Age scale on its own upright, just in front of the yoke's pointer.
function ruler() {
  const z0 = 8;
  const z1 = yokeZ(AGE[1]) + 14;
  const face = RULER.y + RULER.d;
  const out = [S(k.slabOf({ x: RULER.x - 3, y: RULER.y - 3, w: RULER.w + 6, d: 9, r: 1.4 }, 0, z0, P, 4, 0.5), { tone: 'mid' })];
  out.push(S(k.slabOf(RULER, z0, z1 - z0, P, 3, 0.3), { tone: 'mid' }));
  let minor = '';
  let major = '';
  for (let age = AGE[0]; age <= AGE[1]; age++) {
    const z = yokeZ(age) + YOKE_H / 2;
    const long = age % 5 === 0;
    const d = k.segment([RULER.x, face, z], [RULER.x + (long ? 5 : 2.6), face, z], P);
    if (long) major += d; else minor += d;
    if (long) out.push(k.faceTextSvg(k.sideMatrix([RULER.x + 6, face], z - 1.7, P, 'left'), String(age), { size: 5, tone: 'hi' }));
  }
  out.push(L(minor, { tone: 'lo' }), L(major, { tone: 'hi' }));
  return out.join('');
}

function yoke() {
  const bar = { x: -POST_X - 2, y: TOWER_Y - 5, w: POST_X * 2 + 4, d: 10, r: 2 };
  const out = [];
  out.push(S(k.slabOf(bar, 0, YOKE_H, P, 4, 0.6), { tone: 'mid', inner: L(k.sideSeam(bar, 2, P, 4), { tone: 'faint' }) }));
  out.push(D([-88, -30, 0, 30, 76].map((x) => at([x, TOWER_Y, YOKE_H])), { size: 0.55 }));
  for (const x of [-POST_X, POST_X]) {
    out.push(S(k.cylinder(x, TOWER_Y, 8, YOKE_H, 4, P, 32, 0.5), { tone: 'mid' }));
    out.push(L(k.knurl(x, TOWER_Y, 8, YOKE_H, YOKE_H + 4, 30, P), { tone: 'lo' }));
    out.push(S(k.cylinder(x, TOWER_Y, 4.2, YOKE_H + 4, 5, P, 28), { tone: 'mid', crease: 'none' }));
  }
  for (const x of [-STATION, STATION]) {
    out.push(S(k.cylinder(x, TOWER_Y, 6.6, YOKE_H, 3, P, 28, 0.4), { tone: 'mid' }));
    out.push(S(k.cylinder(x, TOWER_Y, 3.6, YOKE_H + 3, PEG_H - 7, P, 24), { tone: 'hi', crease: 'none', inner: L([8, 12].map((z) => k.sideArc(x, TOWER_Y, 3.6, YOKE_H + z, P, 12)).join(''), { tone: 'lo' }) }));
    const pad = { x: x - 15, y: TOWER_Y - 6, w: 30, d: 12, r: 2.4 };
    out.push(S(k.slabOf(pad, YOKE_H + PEG_H - 4, 4, P, 5, 0.5), { tone: 'hi', lit: true, crease: 'lo' }));
  }
  return out.join('');
}

function pointerTab() {
  const tab = { x: RULER.x - 7, y: TOWER_Y + 5, w: 6, d: 8, r: 0.6 };
  return S(k.slabOf(tab, 1.6, 3.8, P, 2, 0.3), { tone: 'hi', lit: true }) + L(k.segment([tab.x, tab.y + tab.d, YOKE_H / 2], [tab.x + tab.w, tab.y + tab.d, YOKE_H / 2], P), { tone: 'lit' });
}

function crosshead() {
  const head = { x: -POST_X - 12, y: TOWER_Y - 10, w: POST_X * 2 + 24, d: 20, r: 3 };
  const out = [S(k.slabOf(head, HEAD_Z, HEAD_H, P, 5, 0.8), { tone: 'mid', inner: L(k.sideSeam(head, HEAD_Z + 2.4, P, 5), { tone: 'faint' }) })];
  out.push(L(k.planOutline(k.insetPlan(head, 3.4), HEAD_TOP, P, 5), { tone: 'faint' }));
  for (const x of [-POST_X, POST_X]) {
    out.push(S(k.cylinder(x, TOWER_Y, 6, HEAD_TOP, 4, P, 6), { tone: 'mid' }));
    out.push(S(k.cylinder(x, TOWER_Y, 3, HEAD_TOP + 4, 3, P, 20), { tone: 'mid' }));
  }
  for (const [x, y] of [...Object.values(RODS), [STATION + 7, TOWER_Y]]) {
    out.push(S(k.cylinder(x, y, 4.4, HEAD_TOP, 3, P, 24, 0.4), { tone: 'mid' }));
  }
  out.push(S(k.cylinder(STATION + 7, TOWER_Y, 2.4, HEAD_TOP + 3, 1.6, P, 6), { tone: 'mid' }));
  for (const x of [-STATION, STATION]) {
    const arm = { x: x - 4, y: TOWER_Y + 10, w: 8, d: PAN_Y - TOWER_Y - 10, r: 1.4 };
    out.push(S(k.slabOf(arm, HEAD_Z + 2, 5, P, 3, 0.5), { tone: 'mid' }));
    out.push(L(k.planOutline(k.insetPlan(arm, 2.2), HEAD_Z + 7, P, 3), { tone: 'faint' }));
    out.push(D([TOWER_Y + 14, TOWER_Y + 20].map((y) => at([x, y, HEAD_Z + 7])), { size: 0.5 }));
  }
  return out.join('');
}

function balanceBase() {
  const out = [];
  const base = { x: -30, y: PAN_Y - 15, w: 60, d: 28, r: 4 };
  out.push(S(k.slabOf(base, 0, 6, P, 6, 0.8), { tone: 'mid' }));
  out.push(L(k.planOutline(k.insetPlan(base, 3), 6, P, 6), { tone: 'faint' }));
  out.push(D(k.corners(base, 6).map(([x, y]) => at([x, y, 6])), { size: 0.55 }));
  for (const x of [-PAN_X, PAN_X]) {
    out.push(S(k.cylinder(x, PAN_Y, 8, 0, 3, P, 30, 0.4), { tone: 'mid' }));
    out.push(S(k.cylinder(x, PAN_Y, 5, 3, 7, P, 24), { tone: 'mid' }));
    out.push(L(k.knurl(x, PAN_Y, 5, 3, 10, 20, P), { tone: 'lo' }));
    out.push(S(k.cylinder(x, PAN_Y, 3.4, 10, 2, P, 20), { tone: 'lo' }));
  }
  const column = { x: -8, y: PAN_Y - 11, w: 16, d: 9, r: 1.6 };
  out.push(S(k.slabOf(column, 6, PIVOT_Z + 2, P, 4, 0.6), { tone: 'mid' }));
  const dial = { x: -21, y: PAN_Y - 9, w: 42, d: 4, r: 0.8 };
  out.push(S(k.slabOf(dial, PIVOT_Z + 8, 34, P, 3, 0.4), { tone: 'hi', crease: 'lo' }));
  const y = dial.y + dial.d;
  const tick = (deg, r0, r1) => {
    const a = (deg * Math.PI) / 180;
    return k.segment([Math.sin(a) * r0, y, PIVOT_Z + Math.cos(a) * r0], [Math.sin(a) * r1, y, PIVOT_Z + Math.cos(a) * r1], P);
  };
  let minor = '';
  for (let deg = -24; deg <= 24; deg += 4) if (deg) minor += tick(deg, 34, deg % 12 ? 36.6 : 38.6);
  const arc = [];
  for (let deg = -24; deg <= 24; deg += 2) arc.push(at([Math.sin((deg * Math.PI) / 180) * 34, y, PIVOT_Z + Math.cos((deg * Math.PI) / 180) * 34]));
  out.push(L(minor + k.pathOf(arc), { tone: 'mid' }), L(tick(0, 34, 39.6), { tone: 'hi' }));
  return out.join('');
}

function pan(side) {
  const x = side * PAN_X;
  const out = [];
  out.push(S(k.cylinder(x, PAN_Y, 5, PAN_Z - 4, 4, P, 24, 0.3), { tone: 'mid' }));
  out.push(S(k.cylinder(x, PAN_Y, PAN_R, PAN_Z, 3.4, P, 60, 0.7), { tone: 'hi', crease: 'lo' }));
  out.push(L(k.ring(x, PAN_Y, PAN_R - 3, PAN_Z + 3.4, P, 56), { tone: 'lo' }));
  out.push(L(k.ring(x, PAN_Y, 10, PAN_Z + 3.4, P, 40), { tone: 'faint' }));
  return out.join('');
}

function weight(side) {
  const x = side * PAN_X;
  const out = [S(k.cylinder(x, PAN_Y, 8.4, 0, WEIGHT_H, P, 36, 0.6), { tone: 'hi', lit: true })];
  out.push(L(k.knurl(x, PAN_Y, 8.4, 1.6, WEIGHT_H - 1.6, 34, P, 0.2), { tone: 'mid' }));
  out.push(L(k.ring(x, PAN_Y, 5.4, WEIGHT_H, P, 28), { tone: 'mid' }));
  out.push(S(k.cylinder(x, PAN_Y, 2, WEIGHT_H, 2.4, P, 16), { tone: 'hi', lit: true }));
  return out.join('');
}

function tube(side) {
  const x = side * PAN_X;
  const out = [S(k.cylinder(x, PAN_Y, 11, TUBE_Z, TUBE_H, P, 44, 0.7), { tone: 'mid', inner: L([TUBE_Z + 3, TUBE_Z + TUBE_H - 3].map((z) => k.sideArc(x, PAN_Y, 11, z, P, 32)).join(''), { tone: 'lo' }) })];
  out.push(S(k.cylinder(x, PAN_Y, 7, TUBE_Z + TUBE_H, 3, P, 6), { tone: 'mid' }));
  out.push(D([at([x, PAN_Y, TUBE_Z + TUBE_H + 3])], { size: 0.7 }));
  return out.join('');
}

// ─── Parts that change every frame ──────────────────────────────────

const rodTip = (trip, age) => (trip === null ? PARKED : Math.max(pegTop(trip), pegTop(age)));

function rodLower(name, tip, tripped = false) {
  const [x, y] = RODS[name];
  const spring = coilZ(x, y, tip + 4, HEAD_Z, 4, 6);
  return S(k.cylinder(x, y, 5, tip, 3, P, 26, 0.4), { tone: 'hi', lit: tripped })
    + S(k.cylinder(x, y, 6, tip + 3, 1, P, 26), { tone: 'mid' })
    + L(spring.back, { tone: 'lo' })
    + S(k.cylinder(x, y, 1.7, tip + 4, HEAD_Z - tip - 4, P, 14), { tone: 'mid', crease: 'none' })
    + L(spring.front, { tone: 'mid' });
}

function rodUpper(name, tip, tripped) {
  const [x, y] = RODS[name];
  const from = HEAD_TOP + 3;
  const top = Math.max(from + 2, tip + ROD_L - 6);
  return S(k.cylinder(x, y, 1.7, from, top - from, P, 14), { tone: 'mid', crease: 'none' })
    + S(k.cylinder(x, y, 4, top, 3.4, P, 24, 0.4), { tone: 'hi', lit: tripped })
    + L(k.knurl(x, y, 4, top, top + 3.4, 18, P), { tone: 'lo' });
}

function beam(tilt) {
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  const F = G.frameOf([0, PAN_Y - 2.4, PIVOT_Z], [0, 1, 0], [c, 0, -s], [s, 0, c]);
  const reach = PAN_X + 5;
  const pt = (u, w) => at(G.pointOf(F, 4.8, Math.hypot(u, w), Math.atan2(w, u)));
  const body = G.prismOf(F, [[-reach, -1.8], [0, -5.6], [reach, -1.8], [reach, 1.8], [0, 4.4], [-reach, 1.8]], 0, 4.8, P);
  return S(body, { tone: 'hi', lit: true })
    + D([-34, -18, 18, 34].map((u) => pt(u, -0.4)), { size: 1, tone: 'mid' })
    + L(k.sideRing([0, PAN_Y + 2.4, PIVOT_Z], 4, 'y', P, 28), { tone: 'hi' }) + D([pt(0, 0)], { size: 0.9, tone: 'hi' });
}

function stem(side, tilt) {
  const lift = panLift(side, tilt);
  const from = PIVOT_Z + lift + 1.5;
  return S(k.cylinder(side * PAN_X, PAN_Y, 1.8, from, PAN_Z - 4 + lift - from, P, 14), { tone: 'mid', crease: 'none' });
}

function needle(tilt) {
  const y = PAN_Y + 3;
  const deg = tilt * 2.2;
  const tip = [Math.sin(deg) * 33, y - 7.6, PIVOT_Z + Math.cos(deg) * 33];
  return k.segment([Math.sin(deg) * 8, y - 7.6, PIVOT_Z + Math.cos(deg) * 8 + 1], tip, P);
}

// Positive tilt lowers the right pan.
const panLift = (side, tilt) => -side * Math.sin(tilt) * PAN_X;
const MAX_TILT = 0.15;

const weightZ = (side, drop, tilt) => {
  const stowed = TUBE_Z + 3;
  const landed = PAN_Z + 3.4 + panLift(side, tilt);
  return stowed + (landed - stowed) * drop;
};
const cord = (side, z) => k.rise([side * PAN_X, PAN_Y], z + WEIGHT_H + 2.4, Math.max(TUBE_Z + 2, z + WEIGHT_H + 2.4), P);
const yokeMove = (age) => move(yokeZ(age));
const panMove = (side, tilt) => move(panLift(side, tilt));
const weightMove = (z) => move(z);
export { rodTip };

// ─── The figure, at rest ────────────────────────────────────────────

const part = (name, body, extra = '') => `<g data-part="${name}"${name === 'weight-right' ? ' class="alarm"' : ''}${extra}>${body}</g>`;

function figure({ age = 24, trips = CASES.bad.trips } = {}) {
  const tips = Object.fromEntries(Object.entries(trips).map(([name, trip]) => [name, rodTip(trip, age)]));
  const names = ['leftA', 'leftB', 'right'];
  const body = [
    plate(),
    towerBack(),
    part('yoke', yoke(), ` transform="${yokeMove(age)}"`),
    ruler(),
    part('tab', pointerTab(), ` transform="${yokeMove(age)}"`),
    ...names.map((n) => part(`low-${n}`, rodLower(n, tips[n]))),
    crosshead(),
    ...names.map((n) => part(`up-${n}`, rodUpper(n, tips[n], false))),
    balanceBase(),
    `<path data-part="needle" class="iso-line alarm thick" data-tone="lit" d="${needle(0)}"/>`,
    part('beam', beam(0)),
    ...[-1, 1].flatMap((side) => {
      const id = side < 0 ? 'left' : 'right';
      const z = weightZ(side, 1, 0);
      return [
        part(`stem-${id}`, stem(side, 0)),
        part(`pan-${id}`, pan(side)),
        part(`weight-${id}`, weight(side), ` transform="${weightMove(z)}"`),
        `<path data-part="cord-${id}" class="iso-line" data-tone="mid" d="${cord(side, z)}"/>`,
        tube(side)
      ];
    })
  ];
  return figureSvg('A comparator bench. A yoke raises the same test row under two sets of trip rods, one for the original query and one for the rewrite. Each rod that trips drops a weight on its side of a balance. The balance tips when the two queries disagree.', body);
}

// ─── How it behaves ─────────────────────────────────────────────────

const ROD_NAMES = ['leftA', 'leftB', 'right'];
const OFF = 32;
const rows = (hit) => (hit ? '1 row' : '0 rows');

export default {
  id: 'sqldoctor',
  figure,
  slider: { label: 'Test row: age', min: AGE[0], max: AGE[1], step: 1, value: 24, format: (v) => String(Math.round(v)) },
  auto: 'Let SQL Doctor look',
  cases: {
    bad: { label: 'Wrong rewrite', rows: [['Original', CASES.bad.original, 'left'], ['Rewrite', CASES.bad.rewrite, 'right']], note: CASES.bad.note, hint: 'Can you find the one age that tips the balance?' },
    good: { label: 'Correct rewrite', rows: [['Original', CASES.good.original, 'left'], ['Rewrite', CASES.good.rewrite, 'right']], note: CASES.good.note, hint: 'Try any age. The extra condition never changes the result.' }
  },
  read(value, caseId) {
    const c = CASES[caseId];
    const left = c.left(Math.round(value));
    const right = c.right(Math.round(value));
    return { values: { left: rows(left), right: rows(right) }, state: left === right ? 'Same result' : 'Different result', alert: left !== right };
  },
  probes: (caseId) => CASES[caseId].probes,
  busy: (value) => `Trying age ${value}`,
  judge(value, caseId, last) {
    const c = CASES[caseId];
    if (c.left(value) !== c.right(value)) return { state: 'rejected', text: `Rejected. Age ${value} returns 0 rows from the original and 1 from the rewrite.` };
    return last ? { state: 'accepted', text: 'Accepted. Both queries agree on every boundary value.' } : null;
  },
  create({ part: get, ease, still }) {
    let age = 24;
    const trips = { leftA: 22, leftB: OFF, right: 21 };
    const drop = { left: 1, right: 1 };
    const tilt = { at: 0, rate: 0 };
    return {
      get value() { return age; },
      step(dt, target, caseId) {
        const c = CASES[caseId];
        age = ease(age, target, dt, 0.12);
        for (const n of ROD_NAMES) trips[n] = ease(trips[n], c.trips[n] ?? OFF, dt, 0.16);
        drop.left = ease(drop.left, c.left(Math.round(age)) ? 1 : 0, dt, 0.13);
        drop.right = ease(drop.right, c.right(Math.round(age)) ? 1 : 0, dt, 0.13);
        const want = ((drop.right > 0.96 ? 1 : 0) - (drop.left > 0.96 ? 1 : 0)) * MAX_TILT;
        if (still()) { tilt.at = want; tilt.rate = 0; }
        else for (let i = 0; i < 4; i++) {
          tilt.rate += ((want - tilt.at) * 90 - tilt.rate * 9) * (dt / 4);
          tilt.at += tilt.rate * (dt / 4);
        }
        const resting = Math.abs(want - tilt.at) < 0.0006 && Math.abs(tilt.rate) < 0.002;
        if (resting) { tilt.at = want; tilt.rate = 0; }

        get('yoke').setAttribute('transform', yokeMove(age));
        get('tab').setAttribute('transform', yokeMove(age));
        for (const n of ROD_NAMES) {
          const parked = c.trips[n] === null;
          const tip = parked && trips[n] > 29 ? rodTip(null, age) : rodTip(trips[n], age);
          const tripped = !parked && age >= trips[n] - 0.02;
          get(`low-${n}`).innerHTML = rodLower(n, tip, tripped);
          get(`up-${n}`).innerHTML = rodUpper(n, tip, tripped);
        }
        get('beam').innerHTML = beam(tilt.at);
        get('needle').setAttribute('d', needle(tilt.at));
        for (const [id, side] of [['left', -1], ['right', 1]]) {
          const z = weightZ(side, drop[id], tilt.at);
          get(`pan-${id}`).setAttribute('transform', panMove(side, tilt.at));
          get(`stem-${id}`).innerHTML = stem(side, tilt.at);
          get(`weight-${id}`).setAttribute('transform', weightMove(z));
          get(`cord-${id}`).setAttribute('d', cord(side, z));
        }
        return resting && age === target && [0, 1].includes(drop.left) && [0, 1].includes(drop.right)
          && ROD_NAMES.every((n) => trips[n] === (c.trips[n] ?? OFF));
      }
    };
  }
};
