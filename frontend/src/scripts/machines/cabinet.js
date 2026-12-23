/**
 * @file cabinet.js
 * @description The Recognition cabinet: one drawn piece per credential. World units: x right,
 * y toward the viewer, z up. Painted back to front: back wall, shelf, then the front row.
 * @module frontend/scripts/machines
 */

import { D, G, L, S, k } from './common.js';

const WIDTH = 900;
const HEIGHT = 780;

const PLATE = { x: -184, y: -74, w: 368, d: 154, r: 10 };
const WALL = { x: -174, y: -68, w: 348, d: 7, r: 1.4 };
const WALL_FACE = WALL.y + WALL.d;
const WALL_H = 190;
const SHELF = { x: -166, y: -58, w: 334, d: 56, r: 2 };
const SHELF_H = 32;
const FRONT_Y = 36;

const P = k.fitProjection([...k.boxCorners(PLATE, -21, 0), ...k.boxCorners(WALL, 0, WALL_H + 14)], WIDTH, HEIGHT, { pad: 14, azimuth: 60 });
const at = (p) => k.iso(p, P);
const poly = (points, close = false) => k.pathOf(points.map(at), close);
const front = (x, y, z, text, size, tone = 'mid', anchor = 'middle') => k.faceTextSvg(k.sideMatrix([x, y], z, P, 'left'), text, { size, tone, anchor });
const top = (x, y, z, text, size, tone = 'mid') => k.faceTextSvg(k.topMatrix([x, y], z, P, 'x'), text, { size, tone, anchor: 'middle' });
const rect = (x, z, w, h, y) => poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], true);
/** Screen offset of a world move, for the CSS transforms. */
const shift = (by) => { const [x, y] = k.axisVector(P, by); return `${x.toFixed(2)}px, ${y.toFixed(2)}px`; };
const piece = (id, body, attrs = '') => `<g class="piece" data-piece="${id}"${attrs}>${body}</g>`;
const moving = (name, by, body) => `<g class="moves ${name}" style="--to: ${shift(by)}; --nudge: ${shift(by.map((v) => v * 0.3))}">${body}</g>`;
const rod = (a, b, r, style) => S(G.disc(0, G.len3(G.sub3(b, a)), r, G.frameAlong(a, G.unit3(G.sub3(b, a))), P), { tone: 'mid', crease: 'none', ...style });

// ─── Cabinet ────────────────────────────────────────────────────────

function carcass() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -21, 12, P)}"/>`];
  const depth = (p) => k.depthOf([p[0], p[1], 0], P);
  for (const [x, y] of k.corners(PLATE, 16).sort((a, b) => depth(a) - depth(b))) {
    out.push(S(k.cylinder(x, y, 10, -21, 1.6, P, 28), { tone: 'lo' }), S(k.cylinder(x, y, 7, -19.4, 7.4, P, 28), { tone: 'mid' }));
  }
  out.push(S(k.slabOf(PLATE, -12, 12, P, 8, 1.6), { tone: 'mid', inner: L(k.sideSeam(PLATE, -8, P, 8), { tone: 'faint' }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: 'lo' }));
  const screws = k.corners(PLATE, 11);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(''), { tone: 'lo' }), D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.6 }));

  // left side and back wall; the right side is off, so the pieces stay in view
  const side = { x: -181, y: -68, w: 7, d: 68, r: 1.4 };
  out.push(S(k.slabOf(WALL, 0, WALL_H, P, 3, 0.6), { tone: 'mid' }));
  out.push(L(rect(WALL.x + 6, 38, WALL.w - 12, WALL_H - 44, WALL_FACE), { tone: 'faint' }));
  out.push(S(k.slabOf(side, 0, WALL_H, P, 3, 0.6), { tone: 'mid' }));
  const cap = { x: -184, y: -72, w: 361, d: 15, r: 2 };
  out.push(S(k.slabOf(cap, WALL_H, 6, P, 4, 0.7), { tone: 'mid', inner: L(k.sideSeam(cap, WALL_H + 2, P, 4), { tone: 'faint' }) }));
  out.push(D([-150, -50, 50, 150].map((x) => at([x, -64.5, WALL_H + 6])), { size: 0.6 }));

  out.push(S(k.slabOf(SHELF, 0, SHELF_H, P, 4, 0.9), { tone: 'mid', inner: L(k.sideSeam(SHELF, 4, P, 4) + k.sideSeam(SHELF, SHELF_H - 4, P, 4), { tone: 'faint' }) }));
  out.push(L(k.planOutline(k.insetPlan(SHELF, 3.5), SHELF_H, P, 4), { tone: 'faint' }));
  const face = SHELF.y + SHELF.d;
  for (const x of [-162, -51, 60]) {
    out.push(L(rect(x, 7, 104, 18, face), { tone: 'lo' }));
    for (const dx of [44, 60]) out.push(D([at([x + dx, face, 16])], { size: 0.8 }));
    out.push(S(k.slabOf({ x: x + 42, y: face, w: 20, d: 3, r: 1 }, 14.4, 3, P, 3, 0.3), { tone: 'hi' }));
  }
  const label = { x: -78, y: 58, w: 56, d: 14, r: 1.5 };
  out.push(S(k.slabOf(label, 0, 0.9, P, 4), { tone: 'lo' }), L(k.planOutline(k.insetPlan(label, 1.6), 0.9, P), { tone: 'faint' }));
  out.push(top(label.x + label.w / 2, label.y + 9.2, 0.9, 'CABINET 05', 6));
  return out.join('');
}

// ─── Back wall ──────────────────────────────────────────────────────

function certificates() {
  const out = [];
  ['PYTHON', 'DATA', 'SQL', 'CLOUD'].forEach((name, i) => {
    const x = -160 + i * 36;
    const frame = { x, y: WALL_FACE, w: 31, d: 2.6, r: 0.6 };
    const y = frame.y + frame.d;
    out.push(S(k.slabOf(frame, 153, 25, P, 2, 0.3), { tone: 'hi', crease: 'lo' }));
    out.push(L(rect(x + 2.4, 155.4, 26.2, 20.2, y), { tone: 'lo' }));
    out.push(front(x + 15.5, y, 168.6, i < 3 ? 'IBM' : 'AWS', 4.6, 'hi'), front(x + 15.5, y, 162.4, name, 3.6));
    out.push(L(poly([[x + 7, y, 159], [x + 24, y, 159]]), { tone: 'faint', free: true }));
  });
  return piece('certificates', out.join(''));
}

function medals() {
  const out = [];
  const rail = { x: -14, y: WALL_FACE, w: 126, d: 5, r: 1 };
  out.push(S(k.slabOf(rail, 170, 7, P, 3, 0.5), { tone: 'mid' }));
  const y = WALL_FACE + 6;
  for (let i = 0; i < 7; i++) {
    const x = -5 + i * 18;
    const ribbon = [[-3.6, 171], [3.6, 171], [5, 156], [0, 150], [-5, 156]].map(([dx, z]) => [x + dx, y, z]);
    const c = G.frameAlong([x, y, 143], [0, 1, 0]);
    const body = `<path class="iso-fill" d="${poly(ribbon, true)}"/><path class="iso-shade" data-shade="2" d="${poly(ribbon, true)}"/>${L(poly(ribbon, true), { tone: 'mid' })}${L(poly([[x, y, 171], [x, y, 150]]), { tone: 'lo' })}`
      + `<g class="bronze">${S(G.disc(0, 2, 8, c, P), { tone: 'hi' })}${L(G.circleOf(c, 2, 6.2, P), { tone: 'mid' })}${L(poly([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => { const a = (n * Math.PI) / 5; const r = n % 2 ? 1.6 : 3.9; return [x + Math.sin(a) * r, y + 2, 143 + Math.cos(a) * r]; }), true), { tone: 'hi' })}</g>`;
    const [px, py] = at([x, y, 171]);
    out.push(`<g class="swing" style="transform-origin: ${px.toFixed(1)}px ${py.toFixed(1)}px; animation-delay: ${i * 70}ms">${body}</g>`);
    out.push(S(G.disc(0, 4, 1.8, G.frameAlong([x, WALL_FACE + 5, 172.6], [0, 1, 0]), P), { tone: 'hi' }));
  }
  return piece('medals', out.join(''));
}

// ─── Shelf ──────────────────────────────────────────────────────────

function paper() {
  const x = -154;
  const w = 78;
  const y = -34;
  const z = SHELF_H + 9;
  const h = 100;
  const foot = { x: x - 4, y: y - 14, w: w + 8, d: 30, r: 3 };
  const stand = [S(k.slabOf(foot, SHELF_H, 5, P, 4, 0.7), { tone: 'mid', inner: L(k.sideSeam(foot, SHELF_H + 2, P, 4), { tone: 'faint' }) }), D(k.corners(foot, 4).map(([a, b]) => at([a, b, SHELF_H + 5])), { size: 0.6 })];
  const sheet = [];
  for (const [dx, dy] of [[5, -4], [2.5, -2], [0, 0]]) sheet.push(S(k.slabOf({ x: x + dx, y: y + dy, w, d: 1.4, r: 0.4 }, z, h, P, 2), { tone: 'hi', lit: dx === 0, crease: 'lo' }));
  const f = y + 1.4;
  const page = `<path class="page" d="${rect(x, z, w, h, f)}"/>`;
  const cx = x + w / 2;
  const type = [
    ['PRIVACY-PRESERVING', 88, 5.2], ['EDGE-CLOUD FRAMEWORK', 81, 5.2], ['WCCST 2026 / IEEE XPLORE', 73.5, 3.6]
  ].map(([t, dz, size]) => `<g class="print">${front(cx, f, z + dz, t, size, 'hi')}</g>`).join('');
  let lines = '';
  const row = (col, dz, len = 32) => poly([[x + 6 + col * 34, f, z + dz], [x + 6 + col * 34 + len, f, z + dz]]);
  for (let i = 0; i < 16; i++) {
    const dz = 66 - i * 3.9;
    if (!(i > 4 && i < 10)) lines += row(0, dz, i === 4 || i === 15 ? 20 : 32);
    if (!(i > 9 && i < 15)) lines += row(1, dz, i === 9 ? 24 : 32);
  }
  // occupancy forecast on the left, detection boxes on the right
  const chart = rect(x + 6, z + 30, 32, 18, f) + poly([[8, 33], [13, 37], [17, 35], [22, 42], [27, 39], [35, 45]].map(([a, b]) => [x + a, f, z + b]));
  const boxes = rect(x + 40, z + 10.4, 32, 18, f) + [[43, 13, 5, 10], [51, 15, 4, 8], [59, 13, 5, 11], [66, 16, 4, 7]].map(([a, b, c, d]) => rect(x + a, z + b, c, d, f)).join('');
  const ledge = { x: x - 1, y: y - 7, w: w + 4, d: 13, r: 1.2 };
  const clips = [x + 16, x + w - 16].map((cx2) => S(k.slabOf({ x: cx2 - 4, y: y + 1.4, w: 8, d: 2, r: 0.8 }, z - 1, 7, P, 2, 0.3), { tone: 'mid' })).join('');
  const strut = S(k.slabOf({ x: x + w / 2 - 5, y: y - 10, w: 10, d: 5, r: 1 }, SHELF_H + 5, 70, P, 3), { tone: 'mid' });
  return piece('paper', stand.join('') + moving('lift', [0, 0, 12], strut + S(k.slabOf(ledge, SHELF_H + 5, 4, P, 3, 0.5), { tone: 'mid' }) + sheet.join('') + page + type + `<g class="print">${L(lines, { free: true })}${L(chart + boxes, { tone: 'mid' })}</g>` + clips));
}

function trophy() {
  const x = -46;
  const y = -28;
  const z = SHELF_H;
  const F = G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  const block = { x: x - 15, y: y - 13, w: 30, d: 26, r: 2 };
  const body = [S(k.slabOf(block, z, 13, P, 4, 0.8), { tone: 'mid', inner: L(k.sideSeam(block, z + 2.4, P, 4), { tone: 'faint' }) })];
  body.push(L(rect(x - 11, z + 4, 22, 6, y + 13), { tone: 'lo' }), front(x, y + 13, z + 5.4, 'FINALIST', 3.6, 'hi'));
  const handle = (dir) => { const pts = []; for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI; pts.push([x + dir * (13.4 + Math.sin(a) * 9.4 - (i / 18) * 5), y, z + 56 - i * 1.15]); } return poly(pts); };
  const grip = (dir) => `<path class="handle-under" d="${handle(dir)}"/><path class="handle" d="${handle(dir)}"/>`;
  body.push(grip(-1), grip(1));
  // Foot, stem and bowl are separate solids: one hull around all three would read as a bucket
  body.push(S(G.solidOf([[13, 10.5], [15, 10.5], [16.4, 9]], F, P), { tone: 'hi' }));
  body.push(S(G.solidOf([[16.4, 6.4], [19, 3.4], [21, 2.6]], F, P), { tone: 'hi' }), S(G.disc(21, 30, 2.6, F, P), { tone: 'hi', crease: 'none' }), S(G.sphereOf([x, y, z + 25.5], 4, P), { tone: 'hi' }));
  const bowl = (s) => 15.4 * Math.sqrt(1 - ((59 - s) / 30) ** 2.4);
  const cup = [];
  for (let s = 30; s <= 59; s += 1.45) cup.push([s, bowl(s), 1]);
  body.push(S(G.solidOf(cup, F, P), { tone: 'hi', inner: L(G.arcOf(F, 53.5, bowl(53.5), P), { tone: 'lo' }) }));
  body.push(`<path class="well" d="${G.circleOf(F, 59, 13.6, P)}"/>`, L(G.circleOf(F, 59, 13.6, P), { tone: 'mid' }));
  return piece('trilytics', `<g class="metal">${moving('lift', [0, 0, 12], body.join(''))}</g>`);
}

/** Bottom to top. Thickness is upvotes / 4, so the pile is a bar chart lying down. */
const PILE = [['NDR_TRIAL1', 57], ['ARRHENIUS KINETICS', 47], ['ROGII GEOSTAT', 34], ['ADAPTIVE_BLENDING', 24], ['MEDGEMMA 1.5', 23]];
function notebooks() {
  const out = [];
  let z = SHELF_H;
  PILE.forEach(([name, votes], i) => {
    const h = votes / 4;
    const plan = { x: 12 + [0, 3, -2, 4, 1][i], y: -49 + [0, 1, 0, 1, 0][i], w: 96 - i * 3, d: 40, r: 1.6 };
    const f = plan.y + plan.d;
    const size = Math.min(5.4, h * 0.66);
    const pages = [];
    for (let dz = 1.6; dz < h - 1.2; dz += 1.5) pages.push(k.segment([plan.x + plan.w, plan.y + 0.4, z + dz], [plan.x + plan.w, f - 0.4, z + dz], P));
    const body = S(k.slabOf(plan, z, h, P, 3, 0.4), { tone: 'hi', crease: 'lo', inner: L(pages.join(''), { tone: 'faint' }) })
      + front(plan.x + 4, f, z + h / 2 - size * 0.34, name, size, 'hi', 'start') + front(plan.x + plan.w - 4, f, z + h / 2 - size * 0.34, String(votes), size, 'hi', 'end')
      + (i === 4 ? L(k.planOutline(k.insetPlan(plan, 3), z + h, P, 3), { tone: 'faint' }) + top(plan.x + plan.w / 2, plan.y + 23, z + h, 'KAGGLE', 9) : '');
    out.push(moving('spread', [0, 0, i * 4.5], body));
    z += h;
  });
  return piece('notebooks', out.join(''));
}

// Everyone on the board is somewhere on this scale: 0 at the top, 62,000 at the bottom.
const RANK = { x: 143, y: -32, top: 162, bottom: 50, total: 62000, value: 1300 };
const rankZ = (rank) => RANK.top - ((RANK.top - RANK.bottom) * rank) / RANK.total;
function rank() {
  const { x, y } = RANK;
  const foot = { x: x - 18, y: y - 14, w: 40, d: 30, r: 4 };
  const post = { x: x - 7, y: y - 4, w: 18, d: 7, r: 0.8 };
  const f = post.y + post.d;
  const out = [S(k.slabOf(foot, SHELF_H, 7, P, 5, 0.8), { tone: 'mid', inner: L(k.sideSeam(foot, SHELF_H + 2.4, P, 5), { tone: 'faint' }) }), D(k.corners(foot, 5).map(([a, b]) => at([a, b, SHELF_H + 7])), { size: 0.6 })];
  out.push(S(k.slabOf(post, SHELF_H + 7, RANK.top + 6 - SHELF_H - 7, P, 3, 0.5), { tone: 'hi', crease: 'lo' }));
  let minor = '';
  let major = '';
  for (let r = 0; r <= 62000; r += 2000) {
    const big = r % 10000 === 0;
    const d = poly([[post.x, f, rankZ(r)], [post.x + (big ? 5 : 2.8), f, rankZ(r)]]);
    if (big) major += d; else minor += d;
    if (r % 20000 === 0) out.push(front(post.x + 6, f, rankZ(r) - 1.7, r ? `${r / 1000}K` : '0', 4.6, 'hi', 'start'));
  }
  out.push(L(minor, { tone: 'lo' }), L(major, { tone: 'hi' }));
  out.push(S(k.cylinder(post.x + 9, y - 0.5, 5, RANK.top + 6, 3, P, 24, 0.4), { tone: 'mid' }), S(k.cylinder(post.x + 9, y - 0.5, 3, RANK.top + 9, 5, P, 20), { tone: 'mid' }), L(k.knurl(post.x + 9, y - 0.5, 3, RANK.top + 9, RANK.top + 14, 16, P), { tone: 'lo' }));
  const z = rankZ(RANK.value);
  const block = { x: post.x + 1, y: f + 0.6, w: 30, d: 5, r: 1 };
  const carriage = S(k.slabOf(block, z - 11, 11, P, 3, 0.4), { tone: 'hi', lit: true, crease: 'lo' })
    + `<path class="page" d="${rect(block.x + 2, z - 9, 26, 7, block.y + block.d)}"/><g class="print">${front(block.x + 15, block.y + block.d, z - 7.4, '1,300', 5.4, 'hi')}</g>`
    + `<path class="iso-line thick" data-tone="lit" d="${poly([[post.x - 5, f + 0.6, z], [block.x + block.w, f + 0.6, z]])}"/>`;
  const drop = k.axisVector(P, [0, 0, rankZ(56000) - z]);
  out.push(`<g data-carriage data-dx="${drop[0].toFixed(2)}" data-dy="${drop[1].toFixed(2)}">${carriage}</g>`);
  return piece('rank', out.join(''));
}

// ─── Front row ──────────────────────────────────────────────────────

const PLINTH_H = 11;
function plinth(x, name) {
  const plan = { x: x - 38, y: FRONT_Y - 25, w: 76, d: 48, r: 3 };
  const f = plan.y + plan.d;
  return S(k.slabOf(plan, 0, PLINTH_H, P, 5, 0.8), { tone: 'mid', inner: L(k.sideSeam(plan, 2.2, P, 5), { tone: 'faint' }) })
    + L(k.planOutline(k.insetPlan(plan, 4), PLINTH_H, P, 5), { tone: 'faint' }) + front(x, f, 3.9, name, 6.2, 'hi');
}

function pgtime() {
  const x = -122;
  const y = FRONT_Y - 1;
  const r = 19;
  const drum = [];
  for (let i = 0; i < 3; i++) {
    const z = PLINTH_H + i * 13;
    drum.push(S(k.cylinder(x, y, r, z, 11.4, P, 64, 0.7), { tone: 'hi', inner: L(k.sideArc(x, y, r, z + 3, P, 40), { tone: 'faint' }) }));
    drum.push(D([-0.5, 0.05].map((a) => at([x + Math.sin(a) * r, y + Math.cos(a) * r, z + 7])), { size: 0.7 }));
    if (i < 2) drum.push(S(k.cylinder(x, y, r - 3, z + 11.4, 1.6, P, 56), { tone: 'lo' }));
  }
  const z = PLINTH_H + 37.4;
  const ticks = k.radialTicks(x, y, 16.4, 60, 5, z, [1.4, 3.4], P);
  drum.push(L(k.ring(x, y, 17, z, P, 64), { tone: 'mid' }), L(ticks.minor, { tone: 'lo' }), L(ticks.major, { tone: 'hi' }));
  drum.push('<path data-hands class="iso-line thick" data-tone="lit" d=""/>', S(k.cylinder(x, y, 1.8, z, 1.6, P, 18), { tone: 'hi' }));
  return piece('pgtime', plinth(x, 'PGTIME') + moving('lift', [0, 0, 11], drum.join('')));
}
/** What it takes to turn the clock hands: the dial's centre and its two axes on screen. */
export const DIAL = (() => {
  const c = [-122, FRONT_Y - 1, PLINTH_H + 37.4];
  return { c: at(c), x: k.axisVector(P, [1, 0, 0]), y: k.axisVector(P, [0, 1, 0]) };
})();

function xgboost() {
  const x = 22;
  const y = FRONT_Y - 1;
  const z0 = PLINTH_H;
  const out = [];
  const foot = { x: x - 27, y: y - 9, w: 54, d: 18, r: 3 };
  out.push(S(k.slabOf(foot, z0, 4, P, 4, 0.6), { tone: 'mid' }), D(k.corners(foot, 3.4).map(([a, b]) => at([a, b, z0 + 4])), { size: 0.55 }));
  const root = [x, y, z0 + 52];
  const kids = [[x - 14, y, z0 + 36], [x + 14, y, z0 + 36]];
  const leaves = [-21, -7, 7, 21].map((dx) => [x + dx, y, z0 + 16]);
  for (const c of leaves) out.push(rod([c[0], y, z0 + 4], [c[0], y, z0 + 13], 1.3));
  leaves.forEach((c, i) => out.push(rod(c, kids[i >> 1], 1.2)));
  kids.forEach((c) => out.push(rod(c, root, 1.4)));
  leaves.forEach((c, i) => {
    out.push(`<g class="leaf" style="animation-delay: ${i * 160 + 420}ms">${S(k.slabOf({ x: c[0] - 5, y: y - 5, w: 10, d: 10, r: 1.4 }, z0 + 11, 9, P, 3, 0.5), { tone: 'hi' })}</g>`);
  });
  kids.forEach((c, i) => out.push(`<g class="leaf" style="animation-delay: ${i * 160 + 160}ms">${S(G.sphereOf(c, 5, P), { tone: 'hi' })}</g>`));
  out.push(`<g class="leaf">${S(G.sphereOf(root, 6.4, P), { tone: 'hi' })}</g>`);
  return piece('xgboost', plinth(x, 'XGBOOST') + `<g class="metal">${moving('lift', [0, 0, 11], out.join(''))}</g>`);
}

function inventree() {
  const x = 122;
  const box = { x: x - 28, y: FRONT_Y - 17, w: 56, d: 30, r: 1.6 };
  const f = box.y + box.d;
  const z0 = PLINTH_H;
  const out = [];
  for (const [a, b] of k.corners(box, 5)) out.push(S(k.cylinder(a, b, 2.6, z0, 2.4, P, 16), { tone: 'lo' }));
  out.push(S(k.slabOf(box, z0 + 2.4, 41, P, 3, 0.7), { tone: 'mid' }));
  out.push(L(k.planOutline(k.insetPlan(box, 3), z0 + 43.4, P, 3), { tone: 'faint' }));
  const handle = { x: x - 9, y: box.y + 12, w: 18, d: 4, r: 1.4 };
  out.push(S(k.slabOf(handle, z0 + 43.4, 3.4, P, 3, 0.4), { tone: 'mid' }));
  const cw = 16.4;
  const ch = 11.6;
  const cell = (c, r) => ({ x: box.x + 2.2 + c * 17.6, z: z0 + 5 + r * 12.7 });
  const drawer = (c, r, open) => {
    const { x: dx, z } = cell(c, r);
    const plan = { x: dx, y: f - (open ? 14 : 0), w: cw, d: open ? 15.4 : 1.4, r: 0.6 };
    const y = plan.y + plan.d;
    let art = S(k.slabOf(plan, z, ch, P, 2, 0.3), { tone: 'hi', crease: 'lo' }) + L(rect(dx + 3.2, z + 6.4, 10, 3.4, y), { tone: 'lo' });
    if (open) art += `<path class="well" d="${k.planOutline(k.insetPlan({ ...plan, d: 14 }, 1.2), z + ch, P, 2)}"/>` + D([[4, 5], [8, 8], [12, 5], [6, 10], [11, 10]].map(([a, b]) => at([dx + a, plan.y + b, z + ch])), { size: 1, tone: 'hi' });
    return art + S(k.slabOf({ x: dx + 5.7, y, w: 5, d: 2.2, r: 0.8 }, z + 2.4, 2, P, 2), { tone: 'hi' });
  };
  // The open drawer is drawn inside the box and clipped by its own opening until it slides out
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!(r === 1 && c === 1)) out.push(drawer(c, r));
  const mid = cell(1, 1);
  out.push(`<path class="well" d="${rect(mid.x, mid.z, cw, ch, f)}"/>`);
  const slot = [...[[mid.x, mid.z + ch], [mid.x + cw, mid.z + ch]].map(([a, b]) => at([a, f, b]))];
  const reach = k.axisVector(P, [0, 60, 0]);
  const low = at([mid.x + cw, f, mid.z]);
  const lowL = at([mid.x, f, mid.z]);
  const clip = k.pathOf([slot[0], slot[1], low, [low[0] + reach[0], low[1] + reach[1]], [lowL[0] + reach[0] - 30, lowL[1] + reach[1]], [slot[0][0] + reach[0] - 30, slot[0][1] + reach[1] - 10]], true);
  out.push(`<clipPath id="slot"><path d="${clip}"/></clipPath><g clip-path="url(#slot)">${moving('drawer', [0, 12, 0], drawer(1, 1, true))}</g>`);
  return piece('inventree', plinth(x, 'INVENTREE') + moving('lift', [0, 0, 11], out.join('')));
}

export const figure = () =>
  `<svg class="iso-svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="An open display cabinet. On the back wall hang four framed certificates and seven bronze medals. On the shelf stand a research paper, a trophy cup, a pile of five notebooks as thick as their upvotes, and a height gauge reading 1,300 out of 62,000. In front are a database drum with a clock on top, a small decision tree and a chest of parts drawers.">${[
    carcass(), certificates(), medals(), paper(), trophy(), notebooks(), rank(), pgtime(), xgboost(), inventree()
  ].join('')}</svg>`;
