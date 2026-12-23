/**
 * @file urbanpinn.js
 * @description UrbanPINN as a survey table: a real 320 m x 170 m piece of midtown, and a frame
 * that slides up through it. The arrows on the frame are the trained network's own wind
 * predictions at that height.
 * @module frontend/scripts/machines
 */

import { D, L, S, camera, figureSvg, k, part } from './common.js';
import city from './data/city.json';

const PLATE = { x: -134, y: -70, w: 268, d: 140, r: 9 };
const M = 0.7; // world units per metre
const TALL = 210;
const { P, at, poly, move, base, frontText } = camera(PLATE, [[-122, -62, TALL * M + 14], [122, -62, TALL * M + 14]]);
const W = city.w * M;
const DEPTH = city.d * M;
const Y0 = -4;
const FLOOR = 5;

const solids = city.solids.map(([h, ring]) => {
  const pts = ring.map(([x, y]) => [x * M, -y * M + Y0]);
  const area = pts.reduce((s, [x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return s + x * b - a * y; }, 0);
  const plan = area < 0 ? pts.reverse() : pts;
  const mx = plan.reduce((s, q) => s + q[0], 0) / plan.length;
  const my = plan.reduce((s, q) => s + q[1], 0) / plan.length;
  let turn = 0;
  const convex = plan.every(([x, y], i) => {
    const [a, b] = plan[(i + 1) % plan.length];
    const [c, d] = plan[(i + 2) % plan.length];
    const z = (a - x) * (d - b) - (b - y) * (c - a);
    if (Math.abs(z) < 1e-6) return true;
    if (!turn) turn = Math.sign(z);
    return Math.sign(z) === turn;
  });
  return { h, plan, convex, depth: k.depthOf([mx, my, 0], P) };
});

// Painter's order for boxes on a grid: A goes before B when A lies wholly behind it on x or y.
const boxOf = (s) => ({ x0: Math.min(...s.plan.map((q) => q[0])), x1: Math.max(...s.plan.map((q) => q[0])), y0: Math.min(...s.plan.map((q) => q[1])), y1: Math.max(...s.plan.map((q) => q[1])) });
const ordered = (() => {
  const items = solids.map((s) => ({ ...s, box: boxOf(s) }));
  const behind = (a, b) => (a.box.x1 <= b.box.x0 + 0.4 || a.box.y1 <= b.box.y0 + 0.4) && !(b.box.x1 <= a.box.x0 + 0.4 || b.box.y1 <= a.box.y0 + 0.4);
  const out = [];
  const left = items.sort((a, b) => a.depth - b.depth);
  while (left.length) {
    let i = left.findIndex((a) => left.every((b) => a === b || !behind(b, a)));
    if (i < 0) i = 0;
    out.push(...left.splice(i, 1));
  }
  return out;
})();

const solid = (s, z0, z1) => k.extrude(s.plan, FLOOR + z0 * M, (z1 - z0) * M, P, { convex: s.convex });
// Where the frame cuts a tower, the cut face is lit and the rest of the tower is only an outline,
// so the wind behind it stays readable.
function block(s, h) {
  const top = Math.min(s.h, Math.max(1, h));
  const paths = solid(s, 0, top);
  const cut = s.h > h ? `<g class="iso-solid" data-lit><path class="iso-top" d="${paths.top}"/></g>${L(paths.top, { tone: 'hi' })}` : '';
  return S(paths, { tone: 'mid', crease: 'lo' }) + cut;
}
function ghost(s, h) {
  const paths = solid(s, h, s.h);
  return L(paths.outline + (paths.crease || ''), { tone: 'lo' }) + L(paths.top, { tone: 'lo' });
}

function windAt(height) {
  const zs = city.z;
  const h = Math.min(zs.at(-1), Math.max(zs[0], height));
  let i = zs.findIndex((z) => z >= h);
  if (i < 1) i = 1;
  const t = (h - zs[i - 1]) / (zs[i] - zs[i - 1]);
  const a = city.wind[i - 1];
  const b = city.wind[i];
  const mask = city.inside[t < 0.5 ? i - 1 : i];
  return a.map(([u, v], n) => ({ u: (u + (b[n][0] - u) * t) / 10, v: (v + (b[n][1] - v) * t) / 10, inside: mask[n] === '1' }));
}
const spots = Array.from({ length: city.nx * city.ny }, (_, n) => {
  const i = n % city.nx;
  const j = Math.floor(n / city.nx);
  return [(-city.w / 2 + 7 + (i * (city.w - 14)) / (city.nx - 1)) * M, -(-city.d / 2 + 7 + (j * (city.d - 14)) / (city.ny - 1)) * M + Y0];
});
const mean = (list) => (list.length ? list.reduce((s, w) => s + Math.hypot(w.u, w.v), 0) / list.length : null);
const speeds = (h) => {
  const wind = windAt(h);
  return { open: mean(wind.filter((w) => !w.inside)), inside: mean(wind.filter((w) => w.inside)) };
};

function arrows(h) {
  const z = FLOOR + h * M;
  const lines = ['', '', ''];
  const dots = [];
  windAt(h).forEach((w, n) => {
    const [x, y] = spots[n];
    const speed = Math.hypot(w.u, w.v);
    if (w.inside) return;
    dots.push(at([x, y, z]));
    if (speed < 0.12) return;
    const size = Math.min(12, 1.6 + speed * 1.9) / speed;
    const tip = [x + w.u * size, y - w.v * size, z];
    const ux = (w.u * size) / Math.hypot(w.u * size, w.v * size);
    const uy = (-w.v * size) / Math.hypot(w.u * size, w.v * size);
    const barb = (s) => [tip[0] - ux * 2.6 - uy * 1.5 * s, tip[1] - uy * 2.6 + ux * 1.5 * s, z];
    lines[speed < 1 ? 0 : speed < 3 ? 1 : 2] += poly([[x, y, z], tip]) + (speed > 0.6 ? poly([barb(1), tip, barb(-1)]) : '');
  });
  return D(dots, { size: 0.55, tone: 'mid' }) + L(lines[0], { tone: 'mid' }) + L(lines[1], { tone: 'hi' }) + L(lines[2], { tone: 'lit', className: 'gust' });
}

const FRAME = { x: -W / 2 - 4, y: Y0 - DEPTH / 2 - 4, w: W + 8, d: DEPTH + 8, r: 2 };
const POSTS = k.corners(FRAME, 0);
const post = ([x, y]) => S(k.cylinder(x, y, 4.6, 0, 4, P, 24, 0.4), { tone: 'mid' }) + S(k.cylinder(x, y, 1.7, 4, TALL * M + 8, P, 14), { tone: 'mid', crease: 'none' }) + S(k.cylinder(x, y, 2.8, TALL * M + 12, 2, P, 18), { tone: 'mid' });
const far = [POSTS[0], ...POSTS.slice(1).filter(([x, y]) => (x < 0) !== (y < Y0))].filter((q, i, a) => a.indexOf(q) === i);
const nearPost = POSTS.filter((q) => !far.includes(q));

const collar = ([x, y]) => S(k.cylinder(x, y, 3.6, FLOOR - 1.5, 3, P, 22, 0.3), { tone: 'hi', lit: true });
const edge = (from, to) => poly([[...from, FLOOR], [...to, FLOOR]]);
const frameBack = () => {
  const { x, y, w, d } = FRAME;
  return L(edge([x, y], [x + w, y]) + edge([x, y], [x, y + d]), { tone: 'lit' }) + POSTS.filter((q) => q[1] < Y0 || q[0] < 0).map(collar).join('');
};
const frameFront = () => {
  const { x, y, w, d } = FRAME;
  return L(edge([x + w, y], [x + w, y + d]) + edge([x, y + d], [x + w, y + d]), { tone: 'lit' }) + POSTS.filter((q) => q[1] > Y0 && q[0] > 0).map(collar).join('');
};

function streets() {
  const board = { x: -W / 2 - 1, y: Y0 - DEPTH / 2 - 1, w: W + 2, d: DEPTH + 2, r: 1 };
  return S(k.slabOf(board, 0, FLOOR, P, 3, 0.4), { tone: 'mid' });
}

function scale() {
  const [x, y] = [FRAME.x, FRAME.y + FRAME.d];
  let minor = '';
  let major = '';
  const text = [];
  for (let m = 0; m <= 200; m += 10) {
    const z = FLOOR + m * M;
    const big = m % 50 === 0;
    const d = poly([[x - 1.7, y, z], [x - (big ? 8 : 5), y, z]]);
    if (big) major += d; else minor += d;
    if (big) text.push(frontText(x - 10, y, z - 2, `${m}`, 5.6, 'hi', 'end'));
  }
  return L(minor, { tone: 'lo' }) + L(major, { tone: 'hi' }) + text.join('');
}

const lower = (h) => ordered.map((s) => `<g>${block(s, h)}</g>`).join('');
const upper = (h) => ordered.filter((s) => s.h > h + 0.5).map((s) => ghost(s, h)).join('');

function figure() {
  const h = 60;
  return figureSvg(
    'A table model of a few midtown Manhattan blocks. A frame on four posts slides up and down through the buildings. Small arrows on the frame show the wind the trained network predicts at that height: short between buildings, long above the roofs.',
    [
      base('URBANPINN 004', null), streets(), far.map(post).join(''),
      part('back', frameBack(), ` transform="${move([0, 0, h * M])}"`),
      part('lower', lower(h)), part('wind', arrows(h)), part('upper', upper(h)),
      nearPost.map(post).join(''),
      part('front', frameFront(), ` transform="${move([0, 0, h * M])}"`),
      scale()
    ]
  );
}

const ms = (v) => (v === null ? 'none here' : `${v.toFixed(1)} m/s`);
const metres = (v) => `${Math.round(v)} m`;

export default {
  id: 'urbanpinn',
  figure,
  auto: 'Rise through the city',
  slider: { label: 'Height', min: 5, max: 210, step: 5, value: 60, format: metres },
  cases: {
    wind: {
      label: '', rows: [['Open air', 'Average predicted wind between the buildings', 'open'], ['Inside', 'Average predicted wind inside the walls', 'inside']],
      hint: 'Raise the frame and watch the wind pick up above the roofs.',
      note: 'Real building shapes, and real output from the trained network, sampled at 264 points on each of 12 levels. It has no mesh telling it where walls are: it learned from sample points that air stops inside buildings.'
    }
  },
  read(value) {
    const s = speeds(value);
    return { values: { open: ms(s.open), inside: ms(s.inside) }, state: value < 40 ? 'Street level' : value < 150 ? 'Among the towers' : 'Above most roofs', alert: false };
  },
  probes: () => [5, 50, 110, 170, 210],
  busy: (v) => `Reading the wind at ${v} m`,
  judge(v, id, last) {
    return last ? { state: 'accepted', text: `The average wind goes from ${speeds(5).open.toFixed(1)} m/s at 5 m to ${speeds(210).open.toFixed(1)} m/s at 210 m, just clear of the tallest tower here.` } : null;
  },
  create({ part: get, ease }) {
    let h = 60;
    const cutAt = ordered.map(() => -1);
    return {
      get value() { return h; },
      step(dt, target) {
        h = ease(h, target, dt, 0.2, 0.05);
        const lift = move([0, 0, h * M]);
        get('back').setAttribute('transform', lift);
        get('front').setAttribute('transform', lift);
        // A building the frame has already cleared looks the same at every height above it.
        ordered.forEach((s, i) => {
          const cut = s.h > h ? h : s.h + 1;
          if (cut === cutAt[i]) return;
          cutAt[i] = cut;
          get('lower').children[i].innerHTML = block(s, h);
        });
        get('wind').innerHTML = arrows(h);
        get('upper').innerHTML = upper(h);
        return h === target;
      }
    };
  }
};
