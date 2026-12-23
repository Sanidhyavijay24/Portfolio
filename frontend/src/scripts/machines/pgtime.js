/**
 * @file pgtime.js
 * @description PGTime as a card file on a time rail. The row, its two versions and the timestamps
 * are the ones printed by the project's own example (insert, price drop, delete).
 * @module frontend/scripts/machines
 */

import { D, L, S, camera, figureSvg, k, part } from './common.js';

const PLATE = { x: -134, y: -62, w: 268, d: 132, r: 9 };
const { P, at, poly, move, base, frontText } = camera(PLATE, [[-116, -26, 112], [116, -26, 112]]);

const T0 = 400;
const T1 = 750;
const VERSIONS = [
  { from: 461, to: 579, price: '899.99', op: 'I', tab: 'VERSION 1' },
  { from: 579, to: 683, price: '799.99', op: 'D', tab: 'VERSION 2' }
];
const EVENTS = [[461, 'INSERT'], [579, 'UPDATE'], [683, 'DELETE']];
const BOX = { x: -118, y: -28, w: 236, d: 46, r: 3 };
const TOP = 34;
const FACE = BOX.y + BOX.d;
const CARD_Y = -8;
const CARD_D = 3;
const CARD_H = 62;
const xOf = (t) => -108 + ((t - T0) / (T1 - T0)) * 216;
// Same rule as the extension: sys_from <= ts AND (sys_to IS NULL OR sys_to > ts)
const versionAt = (t) => VERSIONS.findIndex((v) => v.from <= t && v.to > t);

function card(i, up) {
  if (up < 0.004) return '';
  const v = VERSIONS[i];
  const h = CARD_H * up;
  const x = xOf(v.from) + 1.5;
  const w = xOf(v.to) - xOf(v.from) - 3;
  const lit = up > 0.6;
  const out = [];
  if (h > 6) out.push(S(k.slabOf({ x: x + 5, y: CARD_Y, w: 36, d: CARD_D, r: 0.4 }, TOP, h + 10, P, 2), { tone: lit ? 'hi' : 'mid' }));
  out.push(S(k.slabOf({ x, y: CARD_Y, w, d: CARD_D, r: 0.6 }, TOP, h, P, 2), { tone: 'hi', lit }));
  const front = CARD_Y + CARD_D;
  const line = (drop, text, size, tone) => (h - drop > 1.5 ? frontText(x + 5, front, TOP + h - drop, text, size, tone, 'start') : '');
  out.push(h > 6 ? frontText(x + 8, front, TOP + h + 3.8, v.tab, 4.6, 'hi', 'start') : '');
  out.push(line(11, 'id 1', 5, 'hi'), line(21, 'Espresso Machine', 5.6, 'hi'), line(38, v.price, 12, 'hi'), line(50, `_pgtime_op ${v.op}`, 5, 'hi'));
  const rules = [14, 41].filter((drop) => h - drop > 1).map((drop) => poly([[x + 5, front, TOP + h - drop], [x + w - 5, front, TOP + h - drop]])).join('');
  return out.join('') + L(rules, { tone: 'mid' });
}

function lost(i) {
  if (i < 0) return '';
  const v = VERSIONS[i];
  const x = xOf(v.from) + 1.5;
  const x2 = xOf(v.to) - 1.5;
  const y = CARD_Y + CARD_D;
  return L(poly([[x, y, TOP], [x, y, TOP + CARD_H], [x2, y, TOP + CARD_H], [x2, y, TOP]], true) + poly([[x, y, TOP], [x2, y, TOP + CARD_H]]), { tone: 'mid', className: 'alarm ghost' });
}

function box() {
  const out = [S(k.slabOf(BOX, 0, TOP, P, 5, 1), { tone: 'mid', inner: L(k.sideSeam(BOX, 5, P, 5), { tone: 'faint' }) })];
  const slot = (a, b) => poly([[a, CARD_Y - 1, TOP], [b, CARD_Y - 1, TOP], [b, CARD_Y + CARD_D + 1, TOP], [a, CARD_Y + CARD_D + 1, TOP]], true);
  for (const v of VERSIONS) {
    const d = slot(xOf(v.from) + 0.6, xOf(v.to) - 0.6);
    out.push(`<path class="iso-fill" d="${d}"/>`, L(d, { tone: 'hi' }));
  }
  out.push(D(k.corners(BOX, 6).map(([x, y]) => at([x, y, TOP])), { size: 0.7 }));
  let minor = '';
  let major = '';
  for (let t = T0; t <= T1; t += 10) {
    const big = t % 50 === 0;
    const d = poly([[xOf(t), FACE, TOP - 2], [xOf(t), FACE, TOP - (big ? 7 : 4.5)]]);
    if (big) major += d; else minor += d;
  }
  out.push(L(minor, { tone: 'lo' }), L(major, { tone: 'mid' }));
  for (const [t, name] of EVENTS) {
    out.push(L(poly([[xOf(t), FACE, TOP], [xOf(t), FACE, 12]]), { tone: 'hi' }));
    out.push(frontText(xOf(t) + 3, FACE, 18.5, name, 6, 'hi', 'start'), frontText(xOf(t) + 3, FACE, 12, `.${t}`, 5, 'mid', 'start'));
  }
  return out.join('');
}

const RAIL_Y = 32;
const stand = (x) => S(k.slabOf({ x: x - 5, y: RAIL_Y - 7, w: 10, d: 14, r: 1.6 }, 0, 15, P, 3, 0.5), { tone: 'mid' });
const rails = () => [RAIL_Y - 4, RAIL_Y + 2].map((y) => S(k.slabOf({ x: -112, y, w: 224, d: 2, r: 0.3 }, 8, 2, P, 1), { tone: 'mid', crease: 'none' })).join('');

function carriage() {
  const body = { x: -13, y: RAIL_Y - 9, w: 26, d: 18, r: 2 };
  return S(k.slabOf(body, 6, 10, P, 4, 0.7), { tone: 'hi' })
    + S(k.cylinder(0, RAIL_Y, 5, 16, 3, P, 28, 0.5), { tone: 'hi', lit: true })
    + L(k.knurl(0, RAIL_Y, 5, 16.4, 18.6, 26, P), { tone: 'mid' })
    + frontText(0, body.y + body.d, 9, 'AS OF', 5.4, 'hi');
}
const pointer = () => L(poly([[0, FACE, 14], [0, FACE, TOP], [0, CARD_Y + CARD_D + 1, TOP]]), { tone: 'lit', className: 'thick' });

function wheel(t) {
  const c = [119, RAIL_Y, 16];
  const turn = ((t - T0) / 50) * Math.PI;
  const q = (r, a) => [c[0], c[1] + Math.cos(a) * r, c[2] + Math.sin(a) * r];
  const rim = k.sideRing(c, 13, 'x', P, 48);
  let spokes = '';
  for (let i = 0; i < 5; i++) spokes += poly([q(3, turn + (i * Math.PI * 2) / 5), q(10.6, turn + (i * Math.PI * 2) / 5)]);
  return `<path class="iso-fill" d="${rim}"/>${L(rim, { tone: 'hi' })}${L(k.sideRing(c, 10.6, 'x', P, 44) + spokes + k.sideRing(c, 3, 'x', P, 18), { tone: 'mid' })}`
    + `<path class="iso-fill" d="${k.sideRing(q(7, turn + 0.63), 2, 'x', P, 16)}"/>${L(k.sideRing(q(7, turn + 0.63), 2, 'x', P, 16), { tone: 'hi' })}`;
}

const START = 520;
const slide = (t) => move([xOf(t), 0, 0]);

function figure() {
  return figureSvg(
    'A card file on a time rail. Two cards hold two versions of one database row. A carriage marked AS OF slides along the rail, and the card for that moment stands up out of the box.',
    [
      base('PGTIME 005', { x: -122, y: 47, w: 62, d: 15, r: 1.5 }),
      box(), part('ghost', ''), part('card-0', card(0, 1)), part('card-1', card(1, 0)),
      part('pointer', pointer(), ` transform="${slide(START)}"`),
      stand(-112), rails(), part('carriage', carriage(), ` transform="${slide(START)}"`),
      stand(112), part('wheel', wheel(START))
    ]
  );
}

const clock = (t) => `18:48:46.${String(Math.round(t)).padStart(3, '0')}`;
export default {
  id: 'pgtime',
  figure,
  auto: 'Replay the history',
  slider: { label: 'As of', min: T0, max: T1, step: 1, value: START, format: clock },
  cases: {
    tracked: {
      label: 'With PGTime', rows: [['Query', 'SELECT * FROM example_orders_as_of(:time)', 'rows'], ['Price', 'Espresso Machine, id 1', 'price']],
      hint: 'The row was deleted long ago. Slide back and ask for it anyway.',
      note: 'The row, prices and timestamps come from the example run in the PGTime README.'
    },
    plain: {
      label: 'Plain table', rows: [['Query', 'SELECT * FROM example_orders', 'rows'], ['Price', 'Espresso Machine, id 1', 'price']],
      hint: 'Same row, no history table. Slide back and see what is left.',
      note: 'Without a history table the query can only see the present, and the row has been deleted.'
    }
  },
  read(value, id) {
    const t = Math.round(value);
    const i = versionAt(t);
    if (id === 'plain') return { values: { rows: '0 rows', price: i < 0 ? 'no row' : 'unknown' }, state: i < 0 ? 'Nothing to miss' : 'History lost', alert: i >= 0 };
    return { values: { rows: i < 0 ? '0 rows' : '1 row', price: i < 0 ? 'no row' : VERSIONS[i].price }, state: i < 0 ? (t < 461 ? 'Not inserted yet' : 'Deleted') : `Version ${i + 1}`, alert: false };
  },
  probes: () => [430, 461, 579, 683],
  busy: (v) => `Reading the table as of ${clock(v)}`,
  judge(v, id, last) {
    if (id === 'plain' && versionAt(v) >= 0) return { state: 'rejected', text: `Lost. At ${clock(v)} the row existed at ${VERSIONS[versionAt(v)].price}, but a plain table has no way to say so.` };
    return last ? { state: 'accepted', text: 'All four moments answered. Version 1 ends on the same timestamp version 2 begins, so there is never a gap or an overlap.' } : null;
  },
  create({ part: get, ease }) {
    let t = START;
    const up = [1, 0];
    return {
      get value() { return t; },
      step(dt, target, id) {
        t = ease(t, target, dt, 0.13, 0.3);
        const i = versionAt(Math.round(t));
        const want = [0, 1].map((n) => (id === 'tracked' && n === i ? 1 : 0));
        for (const n of [0, 1]) {
          up[n] = ease(up[n], want[n], dt, 0.11);
          get(`card-${n}`).innerHTML = card(n, up[n]);
        }
        get('ghost').innerHTML = id === 'plain' ? lost(i) : '';
        get('pointer').setAttribute('transform', slide(t));
        get('carriage').setAttribute('transform', slide(t));
        get('wheel').innerHTML = wheel(t);
        return t === target && up.every((u, n) => u === want[n]);
      }
    };
  }
};
