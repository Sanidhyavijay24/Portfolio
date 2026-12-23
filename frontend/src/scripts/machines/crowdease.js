/**
 * @file crowdease.js
 * @description CrowdEase as three sealed sites, a wall and a cloud cabinet. Pegs stand in for
 * people; only the count on each box goes through the wall. The 95% figure is the project's own
 * bandwidth result.
 * @module frontend/scripts/machines
 */

import { D, L, S, camera, figureSvg, k, part } from './common.js';

const PLATE = { x: -136, y: -66, w: 272, d: 132, r: 9 };
const { P, at, poly, base, frontText, gauge } = camera(PLATE, [[-126, -54, 96], [126, -54, 100]]);

const SITES = [-128, -72, -16];
const TRAY = { w: 50, d: 54, y: -42 };
const COLS = 6;
const ROWS = 5;
const CAPACITY = COLS * ROWS;
const OTHERS = [9, null, 14];
const ORDER = Array.from({ length: CAPACITY }, (_, i) => (i * 7 + 3) % CAPACITY);
const RAIL = { y: 45, d: 9, h: 4 };
const WALL = { x: 43, y: -62, w: 6, d: 124, r: 1 };
const CLOUD = { x: 62, y: -44, w: 64, d: 66, r: 4 };
const CLOUD_H = 88;
const CLOUD_FACE = CLOUD.y + CLOUD.d;
const data = gauge(CLOUD.x + 32, CLOUD_FACE, 58, 24, { from: 0, to: 100, step: 10, every: 5 });

function pegs(site, count) {
  let out = '';
  const x0 = SITES[site];
  for (let slot = 0; slot < CAPACITY; slot++) {
    const up = Math.min(1, Math.max(0, count - ORDER[slot]));
    if (up <= 0.02) continue;
    const x = x0 + 7 + (slot % COLS) * 7.2;
    const y = TRAY.y + 8 + Math.floor(slot / COLS) * 9.4;
    out += S(k.cylinder(x, y, 2.3, 5, 9 * up, P, 14, up > 0.5 ? 0.7 : 0), { tone: 'hi', crease: 'none', lit: true });
  }
  return out;
}

function tray(x) {
  const plan = { x, y: TRAY.y, w: TRAY.w, d: TRAY.d, r: 3 };
  const holes = Array.from({ length: CAPACITY }, (_, n) => at([x + 7 + (n % COLS) * 7.2, TRAY.y + 8 + Math.floor(n / COLS) * 9.4, 5]));
  return S(k.slabOf(plan, 0, 5, P, 4, 0.6), { tone: 'mid' }) + L(k.planOutline(k.insetPlan(plan, 2.5), 5, P), { tone: 'faint' }) + D(holes, { size: 0.7, tone: 'lo' });
}

function post(x) {
  const c = x + TRAY.w / 2;
  return S(k.cylinder(c, -52, 5, 0, 3, P, 26, 0.4), { tone: 'mid' }) + S(k.cylinder(c, -52, 1.9, 3, 62, P, 16), { tone: 'mid', crease: 'none' });
}
function camera3(x) {
  const c = x + TRAY.w / 2;
  const body = { x: c - 9, y: -57, w: 18, d: 26, r: 2 };
  const y = body.y + body.d;
  const lens = [c, y, 71];
  const cone = [[x + 3, TRAY.y + TRAY.d - 3], [x + TRAY.w - 3, TRAY.y + TRAY.d - 3]].map(([a, b]) => poly([lens, [a, b, 5]])).join('');
  return S(k.slabOf(body, 64, 14, P, 4, 0.8), { tone: 'hi' })
    + `<path class="iso-fill" d="${k.sideRing(lens, 5, 'y', P, 28)}"/>` + L(k.sideRing(lens, 5, 'y', P, 28) + k.sideRing(lens, 2.4, 'y', P, 18), { tone: 'hi' })
    + L(cone, { tone: 'lo', dashed: true, free: true });
}

const counterBox = (x) => ({ x: x + 5, y: 18, w: 40, d: 16, r: 2 });
function counter(x) {
  const b = counterBox(x);
  const y = b.y + b.d;
  const window = poly([[b.x + 6, y, 4], [b.x + 34, y, 4], [b.x + 34, y, 17], [b.x + 6, y, 17]], true);
  const lead = { x: x + 21, y: y - 1, w: 8, d: RAIL.y - y + 2, r: 0.6 };
  return S(k.slabOf(lead, 0, 3, P, 2), { tone: 'mid' }) + S(k.slabOf(b, 0, 21, P, 4, 0.6), { tone: 'mid' })
    + `<path class="iso-fill" d="${window}"/>` + L(window, { tone: 'hi' });
}
const digits = (site, n) => frontText(SITES[site] + 25, 34, 6.6, String(n).padStart(2, '0'), 11, 'hi');

const channel = (x0, x1) => {
  const plan = { x: x0, y: RAIL.y, w: x1 - x0, d: RAIL.d, r: 0.6 };
  return S(k.slabOf(plan, 0, RAIL.h, P, 2), { tone: 'mid' }) + L([1.6, RAIL.d - 1.6].map((o) => k.lineOnTop([x0, RAIL.y + o], [x1, RAIL.y + o], RAIL.h, P)).join(''), { tone: 'faint' });
};
const END = CLOUD.x + 32;
const LEFT_END = WALL.x;
const RIGHT_START = WALL.x + WALL.w;

// A count is a small tile. Video is a film strip filling the whole channel.
function traffic(side, tokens, film) {
  const [lo, hi] = side === 'left' ? [-Infinity, LEFT_END - 5] : [RIGHT_START + 5, Infinity];
  let out = '';
  if (film > 0.01) {
    const from = SITES[0] + 21;
    const front = from + (END + 6 - from) * film;
    const a = side === 'left' ? from : RIGHT_START;
    const b = Math.min(front, side === 'left' ? LEFT_END : END + 6);
    if (b > a + 1) {
      out += S(k.slabOf({ x: a, y: RAIL.y + 1, w: b - a, d: RAIL.d - 2, r: 0.3 }, RAIL.h, 2.4, P, 1), { tone: 'hi', lit: true });
      let frames = '';
      for (let x = Math.ceil(a / 7) * 7; x < b; x += 7) frames += poly([[x, RAIL.y + 1, RAIL.h + 2.4], [x, RAIL.y + RAIL.d - 1, RAIL.h + 2.4]]);
      out += L(frames, { tone: 'hi' });
    }
    return `<g class="alarm">${out}</g>`;
  }
  tokens.forEach((t, site) => {
    if (t <= 0 || t >= 1) return;
    const x = SITES[site] + 25 + (END - SITES[site] - 25) * t;
    if (x < lo || x > hi) return;
    out += S(k.slabOf({ x: x - 4.5, y: RAIL.y + 1.5, w: 9, d: 6, r: 1 }, RAIL.h, 3, P, 3, 0.4), { tone: 'hi', lit: true });
  });
  return out;
}

function wall() {
  const x = WALL.x + WALL.w;
  const hole = poly([[x, RAIL.y - 1.5, 0], [x, RAIL.y + RAIL.d + 1.5, 0], [x, RAIL.y + RAIL.d + 1.5, 11], [x, RAIL.y - 1.5, 11]], true);
  const courses = [14, 28, 42].map((z) => k.sideSeam(WALL, z, P, 2)).join('');
  return S(k.slabOf(WALL, 0, 56, P, 2, 0.6), { tone: 'hi', inner: L(courses, { tone: 'faint' }) }) + `<path class="iso-fill" d="${hole}"/>` + L(hole, { tone: 'hi' });
}

function cloud() {
  const out = [S(k.slabOf({ x: END - 7, y: CLOUD_FACE - 2, w: 14, d: RAIL.y - CLOUD_FACE + 3, r: 0.6 }, 0, RAIL.h, P, 2), { tone: 'mid' })];
  out.push(S(k.slabOf(CLOUD, 0, CLOUD_H, P, 5, 1), { tone: 'mid', inner: L([5, CLOUD_H - 5].map((z) => k.sideSeam(CLOUD, z, P, 5)).join(''), { tone: 'faint' }) }));
  const vents = [];
  for (let i = 0; i < 7; i++) vents.push(poly([[CLOUD.x + CLOUD.w, CLOUD.y + 14, 56 + i * 3.4], [CLOUD.x + CLOUD.w, CLOUD.y + CLOUD.d - 14, 56 + i * 3.4]]));
  out.push(L(vents.join(''), { tone: 'lo' }), data.art, frontText(END, CLOUD_FACE, 40, '% SENT', 4.6, 'hi'));
  const window = poly([[END - 24, CLOUD_FACE, 9], [END + 24, CLOUD_FACE, 9], [END + 24, CLOUD_FACE, 28], [END - 24, CLOUD_FACE, 28]], true);
  out.push(`<path class="iso-fill" d="${window}"/>`, L(window, { tone: 'hi' }));
  for (const [x, y] of [[END - 14, -30], [END + 12, -8]]) out.push(S(k.cylinder(x, y, 7, CLOUD_H, 3, P, 30, 0.5), { tone: 'mid' }), L(k.ring(x, y, 4, CLOUD_H + 3, P, 24), { tone: 'lo' }));
  return out.join('');
}
const total = (n) => frontText(END, CLOUD_FACE, 15.5, `TOTAL ${n}`, 8.4, 'hi');

const START = 12;
const sum = (n) => OTHERS[0] + OTHERS[2] + n;
function figure() {
  return figureSvg(
    'Three small sites, each with a camera over a tray of pegs and a counter box. A wall separates them from a cloud cabinet. Only a channel through the wall connects the two sides, and its gauge shows how much data gets sent.',
    [
      base('CROWDEASE 003', null),
      ...SITES.map((x) => post(x)),
      ...SITES.map((x, i) => tray(x) + (i === 1 ? part('pegs', pegs(1, START)) : pegs(i, OTHERS[i]))),
      ...SITES.map((x) => camera3(x)),
      ...SITES.map((x, i) => counter(x) + (i === 1 ? part('count', digits(1, START)) : digits(i, OTHERS[i]))),
      channel(SITES[0] + 14, LEFT_END), part('left', ''),
      wall(), cloud(), part('total', total(sum(START))),
      `<path data-part="sent" class="iso-line thick alarm" data-tone="lit" d="${data.needle(5)}"/>`,
      channel(RIGHT_START, END + 7), part('right', '')
    ]
  );
}

export default {
  id: 'crowdease',
  figure,
  auto: 'Follow the data',
  slider: { label: 'People at site 2', min: 0, max: CAPACITY, step: 1, value: START, format: (v) => String(Math.round(v)) },
  cases: {
    counts: {
      label: 'Send counts', rows: [['On site', 'Raw video from three cameras', 'stays'], ['Sent', 'What goes through the wall', 'sent']],
      hint: 'Add people to the middle site and watch what goes through the wall.',
      note: 'Pegs stand in for people and the head counts are made up. The 95% bandwidth saving is the project’s own result.'
    },
    video: {
      label: 'Send video', rows: [['On site', 'Raw video from three cameras', 'stays'], ['Sent', 'What goes through the wall', 'sent']],
      hint: 'The usual way: stream everything and count in the cloud.',
      note: 'The setup CrowdEase avoids. Its full stream is the 100% mark the saving is measured against.'
    }
  },
  read(value, id) {
    const n = Math.round(value);
    return id === 'video'
      ? { values: { stays: 'nothing', sent: 'all footage' }, state: 'Footage leaves', alert: true }
      : { values: { stays: 'all footage', sent: `${OTHERS[0]}, ${n}, ${OTHERS[2]}` }, state: 'Private', alert: false };
  },
  probes: () => [4, 16, 27],
  busy: (v) => `${v} people at site 2`,
  judge(v, id, last) {
    if (id === 'video') return { state: 'rejected', text: 'Every frame of every person leaves the site, at 20 times the data.' };
    return last ? { state: 'accepted', text: 'Three numbers went through the wall. The footage never left the box it was filmed from.' } : null;
  },
  create({ part: get, ease, still }) {
    let n = START;
    let film = 0;
    let sent = 5;
    let counted = START;
    let arrived = START;
    const tokens = [1, 1, 1];
    const drawn = {};
    const draw = (name, key, art) => {
      if (drawn[name] === key) return;
      drawn[name] = key;
      get(name).innerHTML = art();
    };
    return {
      get value() { return n; },
      step(dt, target, id) {
        n = ease(n, target, dt, 0.18, 0.02);
        const video = id === 'video';
        film = ease(film, video ? 1 : 0, dt, 0.3, 0.004);
        sent = ease(sent, video ? 100 : 5, dt, 0.25, 0.1);
        const now = Math.round(n);
        if (now !== counted && tokens[1] >= 1) { counted = now; tokens.fill(0); }
        for (let i = 0; i < 3; i++) {
          if (tokens[i] >= 1) continue;
          tokens[i] = still() ? 1 : Math.min(1, tokens[i] + dt / 1.1);
        }
        if (tokens[1] >= 1) arrived = counted;
        draw('pegs', n, () => pegs(1, n));
        draw('count', now, () => digits(1, now));
        draw('total', arrived, () => total(sum(arrived)));
        const flow = `${tokens} ${film}`;
        draw('left', flow, () => traffic('left', tokens, film));
        draw('right', flow, () => traffic('right', tokens, film));
        get('sent').setAttribute('d', data.needle(sent));
        return n === target && film === (video ? 1 : 0) && sent === (video ? 100 : 5) && counted === now && tokens.every((t) => t >= 1);
      }
    };
  }
};
