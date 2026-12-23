/**
 * @file traceback.js
 * @description Traceback AI as a gear train. Each gear is one step of a pipeline; a bad score
 * knocks teeth out. The columns on top are the tool's own blame scores, computed with the formula
 * from blame.py.
 * @module frontend/scripts/machines
 */

import { D, L, S, camera, figureSvg, k, part } from './common.js';

const PLATE = { x: -134, y: -62, w: 268, d: 132, r: 9 };
const { P, at, poly, base, frontText } = camera(PLATE, [[-112, -42, 188], [112, -42, 188]]);

const STEPS = [
  { name: 'retrieve_docs', kind: 'retrieval', weight: 1.4, pass: 0.33 },
  { name: 'build_prompt', kind: 'unscored', weight: 0, pass: 0 },
  { name: 'generate_answer', kind: 'llm', weight: 1.2, pass: 0.75 }
];
const position = (i) => 1 + 0.3 * (1 - i / STEPS.length);

function blame(scores) {
  const parts = scores.map((score, i) => {
    if (score === null) return 0;
    const step = STEPS[i];
    const deficiency = (1 - score) * (score >= step.pass ? 0.25 : 1);
    return deficiency * step.weight * position(i);
  });
  const order = [0, 2].sort((a, b) => parts[b] - parts[a]);
  const [top, next] = order.map((i) => parts[i]);
  const gap = top - next;
  const confidence = top < 0.4 || gap < 0.05 ? 'low' : gap <= 0.2 ? 'medium' : 'high';
  return { parts, top: order[0], confidence, healthy: scores.every((s, i) => s === null || s >= STEPS[i].pass) };
}

const PANEL = { x: -114, y: -34, w: 228, d: 8, r: 2 };
const FACE = PANEL.y + PANEL.d;
const PANEL_H = 126;
const GEAR_Z = 82;
const PITCH = 34;
const TEETH = 18;
const BACK = FACE + 3;
const FRONT = FACE + 13;
const X = [-PITCH * 2, 0, PITCH * 2];
const BEAM = { x: -114, y: -44, w: 228, d: 26, r: 3 };
const BEAM_H = 11;
const COLUMN = 28;

const teethLost = (score, i) => (score === null || score >= STEPS[i].pass ? 0 : 2 + Math.round((1 - score) * 5));

function gear(i, turn, score) {
  const lost = teethLost(score, i);
  const dir = i % 2 ? -1 : 1;
  const angle = dir * turn + (i % 2 ? Math.PI / TEETH : 0);
  const step = (Math.PI * 2) / TEETH;
  const ring = [];
  for (let n = 0; n < TEETH; n++) {
    const a = angle + n * step;
    const tall = n < lost ? 0 : 1;
    for (const [da, r] of [[-0.27, 30.5], [-0.15, 30.5 + 6.5 * tall], [0.15, 30.5 + 6.5 * tall], [0.27, 30.5]]) ring.push([X[i] + Math.cos(a + da * step) * r, GEAR_Z + Math.sin(a + da * step) * r]);
  }
  const face = (y) => poly(ring.map(([x, z]) => [x, y, z]), true);
  let sides = '';
  let edges = '';
  ring.forEach(([x, z], n) => {
    const [x2, z2] = ring[(n + 1) % ring.length];
    // Only walls whose outward normal points up or right can be seen from this camera.
    if ((z2 - z) * 0.45 + (x - x2) * 0.5 <= 0) return;
    sides += poly([[x, BACK, z], [x2, BACK, z2], [x2, FRONT, z2], [x, FRONT, z]], true);
    edges += poly([[x, BACK, z], [x, FRONT, z]]);
  });
  const c = [X[i], FRONT, GEAR_Z];
  const holes = [0, 1, 2, 3, 4].map((n) => {
    const a = angle + (n * Math.PI * 2) / 5;
    return k.sideRing([c[0] + Math.cos(a) * 17, FRONT, c[2] + Math.sin(a) * 17], 5, 'y', P, 22);
  }).join('');
  const mark = poly([[c[0] + Math.cos(angle) * 23, FRONT, c[2] + Math.sin(angle) * 23], [c[0] + Math.cos(angle) * 28, FRONT, c[2] + Math.sin(angle) * 28]]);
  return `<g class="iso-solid"><path class="iso-fill" d="${face(BACK)}${sides}"/><path class="iso-shade" data-shade="3" d="${sides}"/>`
    + `<path class="iso-line" data-tone="lo" d="${face(BACK)}${edges}"/><path class="iso-fill" d="${face(FRONT)}"/><path class="iso-shade" data-shade="1" d="${face(FRONT)}"/>`
    + `<path class="iso-fill" d="${holes}"/><path class="iso-line" data-tone="mid" d="${holes}"/>`
    + `<path class="iso-line iso-edge" data-tone="hi" d="${face(FRONT)}"/></g>`
    + `<path class="iso-fill" d="${k.sideRing(c, 7, 'y', P, 28)}"/>` + L(k.sideRing(c, 7, 'y', P, 28) + k.sideRing(c, 3, 'y', P, 18) + mark, { tone: 'hi' });
}

function column(i, value) {
  const h = value * COLUMN;
  const z = PANEL_H + BEAM_H;
  const y = BEAM.y + BEAM.d / 2;
  const body = S(k.cylinder(X[i], y, 11, z, 1.6, P, 40, 0.3), { tone: 'mid' });
  if (h < 0.3) return body;
  let rings = '';
  for (let v = 0.25; v * COLUMN < h; v += 0.25) rings += k.sideArc(X[i], y, 8, z + 1.6 + v * COLUMN, P);
  return body + S(k.cylinder(X[i], y, 8, z + 1.6, h, P, 36, h > 2 ? 0.5 : 0), { tone: 'hi', lit: h > 6 }) + L(rings, { tone: 'mid' });
}
const label = (i, text) => frontText(X[i], BEAM.y + BEAM.d, PANEL_H + 3, text, 6.4, 'hi');

function trail(i) {
  const z = 9;
  const from = X[2] + 26;
  const to = X[i];
  return L(poly([[from, FACE, z], [to, FACE, z], [to, FACE, z + 6]]) + poly([[to - 2.6, FACE, z + 3.4], [to, FACE, z + 6.6], [to + 2.6, FACE, z + 3.4]]), { tone: 'lit', className: 'thick' });
}

const TICKET = { x: -58, y: 20, w: 116, d: 34, r: 3 };
function printer(result) {
  const y = TICKET.y + TICKET.d;
  const name = result.healthy ? 'no culprit' : STEPS[result.top].name;
  const line = result.healthy ? 'every step passed' : `blame ${result.parts[result.top].toFixed(2)}, ${result.confidence} confidence`;
  return frontText(0, y, 13.5, name, 8, 'hi') + frontText(0, y, 5.8, line, 5.4, 'hi');
}
function printerBody() {
  const y = TICKET.y + TICKET.d;
  const window = poly([[-50, y, 3], [50, y, 3], [50, y, 22], [-50, y, 22]], true);
  const slot = poly([[-36, 30, 26], [36, 30, 26], [36, 35, 26], [-36, 35, 26]], true);
  return S(k.slabOf(TICKET, 0, 26, P, 4, 0.8), { tone: 'mid' }) + `<path class="iso-fill" d="${window}${slot}"/>` + L(window + slot, { tone: 'hi' })
    + D(k.corners(TICKET, 5).map(([a, b]) => at([a, b, 26])), { size: 0.7 });
}

function still() {
  const out = [];
  for (const x of [-92, 92]) out.push(S(k.slabOf({ x: x - 12, y: PANEL.y - 8, w: 24, d: 26, r: 3 }, 0, 5, P, 4, 0.6), { tone: 'mid' }));
  out.push(S(k.slabOf(PANEL, 5, PANEL_H - 5, P, 4), { tone: 'mid' }));
  const names = STEPS.map((s, i) => frontText(X[i], FACE, 26, s.name, 6, 'hi') + frontText(X[i], FACE, 19.5, s.kind, 4.8, 'mid')).join('');
  out.push(names, L(X.map((x) => k.sideRing([x, FACE, GEAR_Z], 39.5, 'y', P, 60)).join(''), { tone: 'faint' }));
  out.push(D([[-109, 11], [109, 11], [-109, 119], [109, 119]].map(([x, z]) => at([x, FACE, z])), { size: 0.8 }));
  return out.join('');
}
const beam = () => S(k.slabOf(BEAM, PANEL_H, BEAM_H, P, 4, 0.8), { tone: 'mid' });

const SCORES = { retrieval: (v) => [v, null, 0.5], answer: (v) => [0.91, null, v] };
const FIRST = blame(SCORES.retrieval(0.1));

function figure() {
  return figureSvg(
    'Three meshed gears on a panel, one for each step of a question-answering pipeline. A step with a bad score has missing teeth. A column above each gear shows its share of the blame, and an arrow runs from the output back to the step at fault.',
    [
      base('TRACEBACK 006', { x: -122, y: 47, w: 62, d: 15, r: 1.5 }),
      still(), part('trail', trail(0)),
      ...STEPS.map((s, i) => part(`gear-${i}`, gear(i, 0.2, SCORES.retrieval(0.1)[i]))),
      beam(),
      ...STEPS.map((s, i) => part(`label-${i}`, label(i, i === 1 ? 'n/a' : FIRST.parts[i].toFixed(2)))),
      ...STEPS.map((s, i) => part(`column-${i}`, column(i, FIRST.parts[i]))),
      printerBody(), part('ticket', printer(FIRST))
    ]
  );
}

const two = (v) => v.toFixed(2);
const rowsOf = (a, c) => [['Retrieve', `retrieve_docs, ${a}`, 'first'], ['Prompt', 'build_prompt, never scored', 'second'], ['Answer', `generate_answer, ${c}`, 'third']];
const NOTE = 'Blame is how far a step fell short, times a weight for its type, times a bonus for coming early. This page runs the same formula as the package, with its pass mark for keyword search, 0.33. The step names come from its README; the scores are yours to set.';

export default {
  id: 'traceback-ai',
  figure,
  auto: 'Trace it back',
  cases: {
    retrieval: {
      label: 'Bad documents', note: NOTE, rows: rowsOf('score on the slider', 'score 0.50'),
      hint: 'The answer came out bad. Is it really the last step’s fault?',
      slider: { label: 'Retrieval score', min: 0, max: 1, step: 0.01, value: 0.1, format: two }
    },
    answer: {
      label: 'Bad answer', note: NOTE, rows: rowsOf('score 0.91', 'score on the slider'),
      hint: 'The documents were good this time. Lower the answer’s score.',
      slider: { label: 'Answer score', min: 0, max: 1, step: 0.01, value: 0.4, format: two }
    }
  },
  read(value, id) {
    const r = blame(SCORES[id](Math.round(value * 100) / 100));
    return {
      values: { first: two(r.parts[0]), second: 'skipped', third: two(r.parts[2]) },
      mark: r.healthy ? null : r.top ? 'third' : 'first',
      state: r.healthy ? 'Healthy run' : `${r.confidence[0].toUpperCase()}${r.confidence.slice(1)} confidence`,
      alert: false
    };
  },
  probes: (id) => (id === 'retrieval' ? [0.9, 0.5, 0.33, 0.32] : [0.95, 0.75, 0.74]),
  busy: (v, id) => `Scoring the run with ${id === 'retrieval' ? 'retrieval' : 'the answer'} at ${two(v)}`,
  judge(v, id, last) {
    if (!last) return null;
    return id === 'retrieval'
      ? { state: 'rejected', text: 'retrieve_docs is at fault. Once its score drops under 0.33, the blame moves back past the bad answer to the documents behind it.' }
      : { state: 'rejected', text: 'generate_answer is at fault. The documents scored 0.91, so an answer under 0.75 has nobody else to blame.' };
  },
  create({ part: get, ease }) {
    let v = 0.1;
    const parts = [...FIRST.parts];
    let shown = '';
    return {
      get value() { return v; },
      reset(next) { v = next; },
      step(dt, target, id) {
        v = ease(v, target, dt, 0.16, 0.002);
        const scores = SCORES[id](Math.round(v * 100) / 100);
        const r = blame(scores);
        STEPS.forEach((s, i) => {
          parts[i] = ease(parts[i], r.parts[i], dt, 0.12);
          const guilty = !r.healthy && r.top === i;
          get(`gear-${i}`).innerHTML = gear(i, 0.2 + v * 2.4, scores[i]);
          get(`column-${i}`).innerHTML = column(i, parts[i]);
          for (const name of ['gear', 'column']) get(`${name}-${i}`).classList.toggle('blamed', guilty);
        });
        const key = JSON.stringify([r.parts, r.top, r.healthy]);
        if (key !== shown) {
          shown = key;
          get('trail').innerHTML = r.healthy ? '' : trail(r.top);
          get('ticket').innerHTML = printer(r);
          for (const i of [0, 2]) get(`label-${i}`).innerHTML = label(i, two(r.parts[i]));
        }
        return v === target && parts.every((p, i) => p === r.parts[i]);
      }
    };
  }
};
