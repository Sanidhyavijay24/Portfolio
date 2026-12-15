/**
 * @file stamps.ts
 * @description Stamp art for the Projects wall: per-project look (layout template,
 * riso palette, position on the wall, paste-up decorations), the SVG scenes,
 * and markup helpers shared by the wall and the journal.
 * @module frontend/scripts
 */

import type { ProjectData } from './projects';

export type StampTemplate = 'band' | 'margin' | 'poster';

interface StampPalette {
  c1: string; // main field
  c2: string; // second tone
  c3: string; // highlight
  ink: string; // line work / silhouettes
  band: string; // side bands and margin text
  bandText: string;
}

interface StampLook {
  tpl: StampTemplate;
  palette: StampPalette;
  /** Position on the wall, measured against a 1176×700 wall (scaled with the container). */
  pos: { x: number; y: number; w: number; rot: number };
  /** Paste-ups drawn on top of the stamp (tape, postmarks), positioned in em. */
  decor: string;
}

export const WALL_BASE = 1176;
const PAPER = '#EFEBE2';
const ACCENT = '#C9412A';
const INK = '#17181C';

/** Letterpress: cream stock printed in one ink; each stamp gets a slightly different paper tone. */
function press(c1: string): StampPalette {
  return { c1, c2: '#CBC3B2', c3: '#F6F2EA', ink: INK, band: INK, bandText: PAPER };
}

// ─── Postmark & tape ────────────────────────────────────────────────

let uid = 0;

function postmark(text: string): string {
  const id = `pm-${++uid}`;
  const waves = [22, 36, 50, 64]
    .map((y) => `<path stroke-width="2.4" d="M86 ${y} q8 -6 16 0 t16 0 t16 0 t16 0 t16 0"/>`)
    .join('');
  return `<svg class="stamp-postmark" viewBox="0 0 170 90" aria-hidden="true">
    <defs><path id="${id}" d="M45 45 m-27 0 a27 27 0 1 1 54 0 a27 27 0 1 1 -54 0"/></defs>
    <g fill="none" stroke="currentColor"><circle cx="45" cy="45" r="36" stroke-width="2.4"/><circle cx="45" cy="45" r="21" stroke-width="1.2"/>${waves}</g>
    <text font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" letter-spacing="1.5" fill="currentColor"><textPath href="#${id}">${text}</textPath></text>
    <text x="45" y="49" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="12" fill="currentColor">S·V</text></svg>`;
}

const tape = (style: string): string => `<span class="stamp-tape" style="${style}" aria-hidden="true"></span>`;
const at = (style: string, inner: string): string => `<span class="stamp-decor" style="${style}">${inner}</span>`;

// ─── Per-project look ───────────────────────────────────────────────

// Traceback prints as a dark negative so its star graph stays legible
const LOOKS: Record<string, StampLook> = {
  sqldoctor: {
    tpl: 'band',
    palette: press('#E6E0D3'),
    pos: { x: 0.02, y: 30, w: 420, rot: -3 },
    decor: tape('top:-.6em;left:-1.4em;transform:rotate(-38deg)') +
      at('right:-3.4em;bottom:-1.6em', postmark('SHIPPED ✦ SANIDHYA POST ✦ 001 ✦'))
  },
  aeroml: {
    tpl: 'margin',
    palette: press('#E2DCCF'),
    pos: { x: 0.39, y: 0, w: 320, rot: 4 },
    decor: tape('top:-.7em;right:30%;transform:rotate(4deg)')
  },
  crowdease: {
    tpl: 'poster',
    palette: press('#E9E4D8'),
    pos: { x: 0.69, y: 46, w: 310, rot: -2.5 },
    decor: tape('top:-.5em;right:-1.6em;transform:rotate(40deg)') +
      at('left:-2.6em;top:58%', postmark('PUBLISHED ✦ IEEE ✦ WcCST-26 ✦'))
  },
  urbanpinn: {
    tpl: 'margin',
    palette: press('#E1DBCD'),
    pos: { x: 0.36, y: 300, w: 300, rot: -5 },
    decor: ''
  },
  pgtime: {
    tpl: 'band',
    palette: press('#E7E2D6'),
    pos: { x: 0.05, y: 368, w: 290, rot: 3 },
    decor: tape('bottom:-.6em;left:-1.2em;transform:rotate(36deg)')
  },
  'traceback-ai': {
    tpl: 'poster',
    palette: { c1: '#1B1C21', c2: '#2C2E35', c3: PAPER, ink: PAPER, band: '#17181C', bandText: PAPER },
    pos: { x: 0.66, y: 330, w: 330, rot: 5 },
    decor: at('left:-3em;top:-1.8em', postmark('IN TRANSIT ✦ WORK IN PROGRESS ✦'))
  }
};

export function lookFor(p: ProjectData): StampLook {
  return LOOKS[p.id];
}

/** Aspect ratio (height / width) of a stamp. */
export function stampAspect(p: ProjectData): number {
  return lookFor(p).tpl === 'poster' ? 0.62 : 0.66;
}

/** CSS custom properties that colour a stamp (and its journal cover). */
export function stampVars(p: ProjectData): string {
  const c = lookFor(p).palette;
  return `--c1:${c.c1};--c2:${c.c2};--c3:${c.c3};--ink:${c.ink};--sky:${c.c1};--band:${c.band};--bandText:${c.bandText};--paper:${PAPER};--accent:${ACCENT};`;
}

// ─── Scenes ─────────────────────────────────────────────────────────

function svg(viewBox: string, inner: string): string {
  const id = `sky-${++uid}`;
  return `<svg class="stamp-scene" viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky)"/><stop offset="1" style="stop-color:var(--c1)"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#${id})"/>${inner}</svg>`;
}

/** Small deterministic PRNG so scenes look the same on every render. */
function rng(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function hexPts(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

const SCENES: Record<string, () => string> = {
  sqldoctor: () => svg('0 0 180 160', `
    <circle class="f3" cx="98" cy="70" r="46"/>
    <path class="f2" d="M0 128 C30 116 60 122 90 126 C120 130 150 117 180 121 V160 H0Z"/>
    <g class="si" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0.1 6.5">
      <path d="M4 36 C34 36 48 66 70 70"/><path d="M4 70 L70 70"/><path d="M4 104 C34 104 48 76 70 72"/></g>
    <polygon class="f1 si" stroke-width="2.8" points="${hexPts(98, 70, 27)}"/>
    <polygon class="si" stroke-width="1" points="${hexPts(98, 70, 19)}" opacity=".6"/>
    <path class="si" stroke-width="2.8" stroke-linecap="round" d="M125 70 H142"/>
    <path class="si" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M144 70 L150 77 L162 60"/>
    <circle class="f1 si" stroke-width="1.6" cx="58" cy="46" r="3.4"/>
    <path class="si" stroke-width="1.2" stroke-dasharray="2 3" d="M54 42 C46 32 34 30 24 34"/>
    <g class="si" stroke-width="1.8"><path class="f3" d="M18 116 V138 A13 4 0 0 0 44 138 V116"/><ellipse class="f3" cx="31" cy="116" rx="13" ry="4"/><path d="M18 127 A13 4 0 0 0 44 127"/></g>`),

  aeroml: () => svg('0 0 240 150', `
    <circle class="f3" cx="186" cy="44" r="20"/>
    <path class="f2" d="M0 104 L26 78 L44 90 L74 52 L98 80 L126 64 L150 86 L178 70 L204 92 L240 72 V150 H0Z"/>
    <path class="f3" d="M74 52 L66 62 L71 61 L74 66 L78 60 L82 62Z M126 64 L120 71 L124 70 L127 73 L131 69Z"/>
    <path class="fi" d="M0 132 L34 110 L60 121 L92 102 L124 125 L160 111 L196 129 L240 113 V150 H0Z"/>
    <g class="si" stroke-width="1" stroke-linecap="round"><path d="M4 34 C30 24 90 20 150 36 C186 44 220 44 238 42" opacity=".8"/>
      <path d="M4 60 C40 62 100 64 156 54 C190 50 220 52 238 54" opacity=".8"/><path d="M4 20 C60 10 120 10 238 24" opacity=".45"/></g>
    <path class="f3 si" stroke-width="1.6" stroke-linejoin="round" d="M36 46 C36 39 46 35 62 35 C92 35 122 40 150 48 C122 50 92 53 64 53 C46 53 36 52 36 46Z"/>
    <path class="si" stroke-width="1.3" stroke-linecap="round" d="M204 26 l4 3 l4 -3 M216 34 l3 2 l3 -2"/>`),

  crowdease: () => {
    const r = rng(7);
    let people = '';
    let boxes = '';
    for (let i = 0; i < 16; i++) {
      const y = 98 + r() * 46;
      const s = 0.55 + ((y - 98) / 46) * 0.85;
      const x = 128 + r() * 104 - (y - 98) * 0.5;
      const t = `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`;
      people += `<g class="fi" transform="${t}"><circle cx="0" cy="-11" r="2.6"/><path d="M-3.6 0 L-3 -7 Q0 -9 3 -7 L3.6 0Z"/></g>`;
      if (i % 3 === 0 && x > 130) boxes += `<rect class="si" stroke-width="${(0.9 / s).toFixed(2)}" transform="${t}" x="-6" y="-16" width="12" height="18"/>`;
    }
    return svg('0 0 240 150', `
      <circle class="f3" cx="182" cy="50" r="38" opacity=".9"/>
      <path class="f2" d="M92 150 L136 92 L240 92 V150Z"/>
      <path class="f3" d="M196 24 L128 150 L240 150 L240 96Z" opacity=".35"/>
      ${people}${boxes}
      <path class="si" stroke-width="2" d="M214 0 V14"/>
      <rect class="fi" x="198" y="14" width="26" height="12" rx="1.5"/>
      <circle class="f3 si" stroke-width="1.6" cx="200" cy="22" r="4.2"/>`);
  },

  urbanpinn: () => {
    const blocks = [[112, 92, 18, 58], [132, 64, 16, 86], [150, 80, 22, 70], [174, 54, 18, 96], [194, 86, 24, 64], [220, 98, 20, 52]];
    let bld = '';
    let win = '';
    for (const [x, y, w, h] of blocks) {
      bld += `<rect class="fi" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
      for (let wy = y + 5; wy < 140; wy += 7) {
        for (let wx = x + 3; wx < x + w - 3; wx += 5) {
          if ((wx * 7 + wy * 3) % 5 !== 0) win += `<rect class="f3" x="${wx}" y="${wy}" width="2" height="3" opacity=".7"/>`;
        }
      }
    }
    return svg('0 0 240 150', `
      <circle class="f3" cx="54" cy="44" r="22"/>
      <g class="si" stroke-width="1.2" stroke-linecap="round" opacity=".85">
        <path d="M0 40 C70 40 100 26 150 26 C200 26 214 36 240 36"/><path d="M0 62 C80 62 104 40 150 40 C198 40 214 52 240 52"/>
        <path d="M0 84 C74 84 98 54 140 50 C190 46 214 66 240 68"/><path d="M0 108 C50 108 86 104 106 86"/></g>
      ${bld}${win}<rect class="fi" x="0" y="146" width="240" height="4"/>
      <path class="si" stroke-width="1.2" d="M98 112 a7 7 0 1 1 6 6" opacity=".8"/>`);
  },

  pgtime: () => {
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ticks += `<path d="M${(62 + 27 * Math.cos(a)).toFixed(1)} ${(58 + 27 * Math.sin(a)).toFixed(1)} L${(62 + 31 * Math.cos(a)).toFixed(1)} ${(58 + 31 * Math.sin(a)).toFixed(1)}"/>`;
    }
    let rows = '';
    for (let i = 0; i < 4; i++) {
      const y = 70 + i * 13;
      rows += `<g opacity="${0.45 + i * 0.18}"><rect class="f3 si" stroke-width="1.5" x="104" y="${y}" width="54" height="10"/><path class="si" stroke-width="1.1" d="M122 ${y} v10 M140 ${y} v10"/></g>`;
    }
    return svg('0 0 170 160', `
      <path class="f2" d="M0 140 C40 132 80 138 120 134 C140 132 160 136 170 134 V160 H0Z"/>
      <circle class="f3 si" stroke-width="2.4" cx="62" cy="58" r="35"/>
      <g class="si" stroke-width="1.6">${ticks}</g>
      <path class="si" stroke-width="2.8" stroke-linecap="round" d="M62 58 L62 35 M62 58 L79 66"/>
      <circle class="fi" cx="62" cy="58" r="2.6"/>
      ${rows}
      <path class="si" stroke-width="1.3" stroke-dasharray="3 3" d="M96 58 C108 52 124 54 131 66"/>
      <path class="si" stroke-width="2" d="M10 128 H158 M152 124 L158 128 L152 132"/>
      <g class="si" stroke-width="1.4">${[30, 60, 90, 120].map((x) => `<path d="M${x} 124 v8"/>`).join('')}</g>`);
  },

  'traceback-ai': () => {
    const r = rng(13);
    let stars = '';
    for (let i = 0; i < 34; i++) {
      stars += `<circle class="f3" cx="${(r() * 240).toFixed(1)}" cy="${(r() * 110).toFixed(1)}" r="${(0.4 + r() * 0.8).toFixed(2)}" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
    }
    const n = [[112, 42], [140, 22], [150, 72], [182, 44], [198, 92], [216, 60]];
    const e = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 3]];
    return svg('0 0 240 150', `${stars}
      <path class="f2" d="M0 150 V128 L40 116 L80 126 L120 110 L170 124 L210 112 L240 120 V150Z"/>
      <g class="s3" stroke-width="1.2">${e.map(([a, b]) => `<path d="M${n[a][0]} ${n[a][1]} L${n[b][0]} ${n[b][1]}"/>`).join('')}</g>
      <circle class="s3" stroke-width="1.4" cx="150" cy="72" r="10"/><circle class="s3" stroke-width="1" cx="150" cy="72" r="16" opacity=".5"/>
      ${n.map(([x, y]) => `<circle class="f1 s3" stroke-width="1.5" cx="${x}" cy="${y}" r="3.4"/>`).join('')}
      <path class="sa" stroke-width="2.4" stroke-linecap="round" d="M221 46 l7 7 M228 46 l-7 7"/>`);
  }
};

// ─── Markup ─────────────────────────────────────────────────────────

const AUTHORITY = 'SANIDHYA POST';

function faceHTML(p: ProjectData): string {
  const s = p.stamp;
  const scene = SCENES[p.id]();
  const unit = `<small>${s.unit}</small>`;
  switch (lookFor(p).tpl) {
    case 'band':
      return `<div class="stamp-face">
        <div class="stamp-band"><span class="stamp-band-code">Nº${p.code}</span><span class="stamp-vname">${s.name}</span></div>
        <div class="stamp-scene-box">${scene}<span class="stamp-scene-title">${s.sceneTitle ?? ''}</span></div>
        <div class="stamp-band"><span class="stamp-vsub">${AUTHORITY}</span><span class="stamp-denom">${s.denom}${unit}</span></div>
      </div>`;
    case 'margin':
      return `<div class="stamp-face">
        <div class="stamp-mname"><span class="big">${s.name}</span><span class="small">${AUTHORITY}</span></div>
        <div class="stamp-scene-box">${scene}<span class="stamp-denom-over">${s.denom}${unit}</span></div>
        <div class="stamp-mfoot"><span>${p.caption}</span><span>Nº${p.code}</span></div>
      </div>`;
    default:
      return `<div class="stamp-face">${scene}
        <span class="stamp-p-top">${AUTHORITY} · Nº${p.code}</span>
        <div class="stamp-p-head"><span class="stamp-p-title">${p.title}</span><span class="stamp-p-sub">${p.caption}</span></div>
        <span class="stamp-p-denom">${s.denom}${unit}</span>
      </div>`;
  }
}

/** The perforated stamp itself (fills its positioned parent). */
export function stampHTML(p: ProjectData): string {
  return `<div class="stamp tpl-${lookFor(p).tpl}">${faceHTML(p)}<span class="stamp-grain" aria-hidden="true"></span></div>`;
}

/** A stamp at a fixed pixel width, for pasting into the journal. */
export function staticStampHTML(p: ProjectData, widthPx: number): string {
  const w = Math.round(widthPx);
  return `<div class="stamp-static" style="${stampVars(p)}width:${w}px;height:${Math.round(w * stampAspect(p))}px;font-size:${(w / 30).toFixed(2)}px">${stampHTML(p)}</div>`;
}

/** Tape / postmark paste-ups for a stamp on the wall. */
export function stampDecorHTML(p: ProjectData): string {
  return lookFor(p).decor;
}

export { tape as tapeHTML };
