/**
 * @file common.js
 * @description Shared drawing helpers for the project machines: camera, base plate, face text and
 * gauges.
 * @module frontend/scripts/machines
 */

import * as k from './kit/iso-kit.mjs';
import * as G from './kit/lathe.mjs';

export { k, G };
export const WIDTH = 760;
export const HEIGHT = 600;
export const PLATE_H = 12;
export const FOOT_H = 9;

export const S = (paths, style) => k.solidSvg(paths, style);
export const L = (d, style) => k.lineSvg(d, style);
export const D = (points, style) => k.dotsSvg(points, style);
export const figureSvg = (label, body) =>
  `<svg class="iso-svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${label}">${body.join('')}</svg>`;
export const part = (name, body = '', extra = '') => `<g data-part="${name}"${extra}>${body}</g>`;

export function camera(plate, tallest, { pad = 26 } = {}) {
  const P = k.fitProjection([...k.boxCorners(plate, -PLATE_H - FOOT_H, 0), ...tallest], WIDTH, HEIGHT, { pad, azimuth: 60 });
  const at = (p) => k.iso(p, P);
  const poly = (points, close = false) => k.pathOf(points.map(at), close);
  const move = (by) => k.translateAlong(P, by);

  // The heavy base every machine stands on, with its maker's plate.
  function base(name, label) {
    const depth = (p) => k.depthOf([p[0], p[1], 0], P);
    const out = [`<path class="iso-halo" d="${k.haloOf(plate, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
    for (const [x, y] of k.corners(plate, 15).sort((a, b) => depth(a) - depth(b))) {
      out.push(S(k.cylinder(x, y, 9, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: 'lo' }));
      out.push(S(k.cylinder(x, y, 6, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: 'mid' }));
    }
    out.push(S(k.slabOf(plate, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: 'mid', inner: L(k.sideSeam(plate, -8, P, 8), { tone: 'faint' }) }));
    out.push(L(k.planOutline(k.insetPlan(plate, 5), 0, P), { tone: 'lo' }));
    const screws = k.corners(plate, 11);
    out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(''), { tone: 'lo' }));
    out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.6 }));
    if (label) {
      out.push(S(k.slabOf(label, 0, 0.9, P, 4), { tone: 'lo' }));
      out.push(L(k.planOutline(k.insetPlan(label, 1.6), 0.9, P), { tone: 'faint' }));
      out.push(k.faceTextSvg(k.topMatrix([label.x + label.w / 2, label.y + label.d / 2 + 2.1], 0.9, P, 'x'), name, { size: 6, tone: 'mid', anchor: 'middle' }));
    }
    return out.join('');
  }

  const frontText = (x, y, z, text, size, tone = 'mid', anchor = 'middle') =>
    k.faceTextSvg(k.sideMatrix([x, y], z, P, 'left'), text, { size, tone, anchor });
  const topText = (x, y, z, text, size, tone = 'mid', anchor = 'middle') =>
    k.faceTextSvg(k.topMatrix([x, y], z, P, 'x'), text, { size, tone, anchor });

  // A round gauge on a vertical face. Angles run from -sweep to +sweep, 0 at the top.
  function gauge(x, y, z, r, { from, to, step, every, sweep = 120 }) {
    const spot = (deg, radius) => [x + Math.sin((deg * Math.PI) / 180) * radius, y, z + Math.cos((deg * Math.PI) / 180) * radius];
    const angle = (v) => -sweep + ((Math.min(to, Math.max(from, v)) - from) / (to - from)) * sweep * 2;
    let minor = '';
    let major = '';
    const text = [];
    for (let i = 0, v = from; v <= to + 1e-9; i++, v = from + step * i) {
      const big = i % every === 0;
      const d = poly([spot(angle(v), r - 2), spot(angle(v), r - (big ? 6 : 4))]);
      if (big) major += d; else minor += d;
      if (big) { const [tx, , tz] = spot(angle(v), r - 11); text.push(frontText(tx, y, tz - 1.9, String(Math.round(v * 100) / 100), r > 18 ? 5.4 : 4.6, 'mid')); }
    }
    const face = `<path class="iso-fill" d="${k.sideRing([x, y, z], r, 'y', P, 56)}"/>${L(k.sideRing([x, y, z], r, 'y', P, 56), { tone: 'hi' })}`;
    return {
      art: face + L(minor, { tone: 'lo' }) + L(major, { tone: 'hi' }) + text.join('') + L(k.sideRing([x, y, z], 2, 'y', P, 20), { tone: 'mid' }),
      needle: (v, tail = 3) => poly([spot(angle(v) + 180, tail), spot(angle(v), r - 5)])
    };
  }

  return { P, at, poly, move, base, frontText, topText, gauge };
}
