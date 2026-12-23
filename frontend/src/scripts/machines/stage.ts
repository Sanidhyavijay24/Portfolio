/**
 * @file stage.ts
 * @description Controls and animation loop shared by the project machines: the slider, the
 * case buttons, the auto-play button and mouse dragging. Each machine module supplies its
 * drawing and its own logic. The loop stops when nothing is moving or the machine is off-screen.
 * @module frontend/scripts/machines
 */

import { observeVisibility } from '../visibility';

interface MachineSlider {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  format: (value: number) => string;
}

interface MachineCase {
  label: string;
  /** Result rows: [name, text, key into Reading.values]. */
  rows: string[][];
  hint: string;
  note: string;
  slider?: MachineSlider;
}

interface Reading {
  values: Record<string, string>;
  state: string;
  /** Something went wrong: the drawing and the results turn red. */
  alert: boolean;
  /** Key of the one result to mark in red. */
  mark?: string | null;
}

interface Simulation {
  readonly value: number;
  /** Jumps to a value when a case brings its own slider. */
  reset?(value: number): void;
  /** Advances the drawing by dt seconds and returns true once nothing is moving. */
  step(dt: number, target: number, caseId: string): boolean;
}

interface SimulationTools {
  part: (name: string) => Element;
  ease: (from: number, to: number, dt: number, tau: number, snap?: number) => number;
  still: () => boolean;
}

export interface Machine {
  id: string;
  figure(): string;
  /** Text of the auto-play button. */
  auto: string;
  /** Used by every case that has no slider of its own. */
  slider?: MachineSlider;
  cases: Record<string, MachineCase>;
  read(value: number, caseId: string): Reading;
  /** Slider values the auto-play visits, in order. */
  probes(caseId: string): number[];
  busy(value: number, caseId: string): string;
  /** Ends the auto-play with a verdict, or returns null to carry on. */
  judge(value: number, caseId: string, last: boolean): { state: string; text: string } | null;
  create(tools: SimulationTools): Simulation;
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export const escapeHTML = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const dialOf = (machine: Machine, caseId: string): MachineSlider =>
  (machine.cases[caseId].slider ?? machine.slider) as MachineSlider;

// ─── Shading ────────────────────────────────────────────────────────

const TILE = 72;

/** Scattered-dot tiles in the style of the hero, one per shade. Denser means closer to the light. */
function stippleHTML(): string {
  let seed = 7;
  const random = (): number => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const tile = (id: string, count: number, alpha: number, base: string): string => {
    let dots = '';
    for (let i = 0; i < count; i++) {
      const s = random() < 0.86 ? 0.6 : 1;
      dots += `M${(random() * (TILE - 1.2)).toFixed(1)} ${(random() * (TILE - 1.2)).toFixed(1)}h${s}v${s}h-${s}z`;
    }
    return `<pattern id="stipple-${id}" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse"><rect width="${TILE}" height="${TILE}" fill="${base}"/><path d="${dots}" fill="#F2F0EA" fill-opacity="${alpha}"/></pattern>`;
  };
  const tiles = [
    tile('0', 60, 0.3, '#09090b'),
    tile('1', 170, 0.34, '#0c0c0e'),
    tile('2', 380, 0.38, '#121213'),
    tile('3', 560, 0.42, '#171718'),
    tile('top', 1050, 0.42, '#232322'),
    tile('lit', 1300, 0.6, '#85837b')
  ];
  return `<svg class="project-stipple" width="0" height="0" aria-hidden="true"><defs>${tiles.join('')}</defs></svg>`;
}

/** The tiles are shared by every drawing on the page, so whichever section loads first adds them. */
export function addStipple(section: HTMLElement): void {
  if (!document.querySelector('.project-stipple')) section.insertAdjacentHTML('afterbegin', stippleHTML());
}

// ─── Markup ─────────────────────────────────────────────────────────

export function machineHTML(machine: Machine): string {
  const cases = Object.entries(machine.cases);
  const [firstId, first] = cases[0];
  const slider = dialOf(machine, firstId);
  const buttons = cases
    .map(([id, c]) => `<button type="button" data-case="${id}" aria-pressed="${id === firstId}">${c.label}</button>`)
    .join('');
  const rows = first.rows
    .map(([name, text, key], i) => `<p><span>${escapeHTML(name)}</span><code data-say="row-${i}">${escapeHTML(text)}</code><b data-say="${key}"></b></p>`)
    .join('');
  return `
    ${cases.length > 1 ? `<div class="project-cases" role="group" aria-label="Choose what to test">${buttons}</div>` : ''}
    <div class="project-rows">${rows}</div>
    <div class="project-machine">${machine.figure()}</div>
    <div class="project-controls">
      <label for="slide-${machine.id}"><span data-say="slider">${slider.label}</span> <output data-say="value">${slider.format(slider.value)}</output></label>
      <input id="slide-${machine.id}" data-slider type="range" min="${slider.min}" max="${slider.max}" step="${slider.step}" value="${slider.value}">
      <span class="project-state" data-say="state"></span>
      <button type="button" class="project-auto" data-auto>${machine.auto}</button>
    </div>
    <p class="project-verdict" data-verdict="idle" aria-live="off">${escapeHTML(first.hint)}</p>
    <p class="project-note" data-say="note">${escapeHTML(first.note)}</p>`;
}

// ─── Behaviour ──────────────────────────────────────────────────────

/** How long a finished run stays on its verdict before the next one. */
const REST_MS = 2600;

export interface MachineControl {
  /** Plays the first case once most of the machine is on screen. */
  start(): void;
  /** Plays the next case, or the same one again if there is only one. */
  playNext(): void;
}

/** `onRun` is called after each run the machine played by itself, with the number since start(). */
export function mountMachine(stage: HTMLElement, machine: Machine, onRun: (runs: number) => void): MachineControl {
  const root = stage.querySelector('.project-machine') as HTMLElement;
  const svg = root.querySelector('svg') as SVGSVGElement;
  const slider = stage.querySelector('[data-slider]') as HTMLInputElement;
  const auto = stage.querySelector('[data-auto]') as HTMLButtonElement;
  const verdict = stage.querySelector('[data-verdict]') as HTMLElement;

  const parts = new Map<string, Element>();
  const part = (name: string): Element => {
    let el = parts.get(name);
    if (!el) parts.set(name, (el = svg.querySelector(`[data-part="${name}"]`) as Element));
    return el;
  };
  const say = (name: string, text: string): void => {
    const el = stage.querySelector(`[data-say="${name}"]`);
    if (el && el.textContent !== text) el.textContent = text;
  };
  const ease = (from: number, to: number, dt: number, tau: number, snap = 0.0025): number => {
    if (reducedMotion.matches) return to;
    const next = from + (to - from) * (1 - Math.exp(-dt / tau));
    return Math.abs(to - next) < snap ? to : next;
  };

  const caseIds = Object.keys(machine.cases);
  let caseId = caseIds[0];
  const dial = (): MachineSlider => dialOf(machine, caseId);
  const sim = machine.create({ part, ease, still: () => reducedMotion.matches });

  let target = dial().value;
  let rafId = 0;
  let last = 0;
  let visible = false;
  let probe: { list: number[]; index: number; wait: number } | null = null;

  const setVerdict = (state: string, text: string): void => {
    verdict.dataset.verdict = state;
    verdict.textContent = text;
  };
  const idle = (): void => {
    probe = null;
    auto.disabled = false;
    setVerdict('idle', machine.cases[caseId].hint);
  };

  function tick(now: number): void {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    const settled = sim.step(dt, target, caseId);
    const reading = machine.read(sim.value, caseId);
    stage.toggleAttribute('data-alert', reading.alert);
    say('value', dial().format(sim.value));
    say('state', reading.state);
    for (const [key, text] of Object.entries(reading.values)) {
      say(key, text);
      stage.querySelector(`[data-say="${key}"]`)?.toggleAttribute('data-mark', key === reading.mark);
    }
    if (settled && probe) stepProbe(dt);
    rafId = visible && (!settled || probe) ? requestAnimationFrame(tick) : 0;
  }
  const run = (): void => {
    if (rafId || !visible) return;
    last = 0;
    rafId = requestAnimationFrame(tick);
  };

  function aim(value: number): void {
    const { min, max, step, format } = dial();
    const snapped = min + Math.round((Math.min(max, Math.max(min, value)) - min) / step) * step;
    target = Math.round(snapped * 1000) / 1000;
    slider.value = String(target);
    slider.setAttribute('aria-valuetext', `${format(target)}. ${machine.read(target, caseId).state}.`);
    run();
  }

  function stepProbe(dt: number): void {
    if (!probe) return;
    probe.wait += dt;
    if (probe.wait < 0.55) return;
    const result = machine.judge(probe.list[probe.index], caseId, probe.index === probe.list.length - 1);
    if (result) {
      probe = null;
      auto.disabled = false;
      setVerdict(result.state, result.text);
      rest();
      return;
    }
    probe.index++;
    probe.wait = 0;
    const next = probe.list[probe.index];
    setVerdict('busy', machine.busy(next, caseId));
    aim(next);
  }

  function play(): void {
    probe = { list: machine.probes(caseId), index: 0, wait: 0 };
    setVerdict('busy', machine.busy(probe.list[0], caseId));
    aim(probe.list[0]);
  }

  // ─── Playing by itself ───

  let touched = false;
  let selfPlaying = false;
  let runs = 0;
  let restTimer = 0;
  let inView = false;
  let queued: (() => void) | null = null;
  const whenInView = (action: () => void): void => {
    if (inView) action();
    else queued = action;
  };

  /** Pauses on the verdict long enough to read it, then hands over to the section. */
  function rest(): void {
    if (!selfPlaying) return;
    runs++;
    restTimer = window.setTimeout(() => whenInView(() => onRun(runs)), REST_MS);
  }
  const stopSelfPlay = (): void => {
    selfPlaying = false;
    queued = null;
    window.clearTimeout(restTimer);
  };
  /** The visitor took over, so this machine never plays by itself again. */
  const touch = (): void => {
    touched = true;
    stopSelfPlay();
    verdict.setAttribute('aria-live', 'polite');
  };

  auto.addEventListener('click', () => {
    touch();
    play();
    auto.disabled = true;
  });
  slider.addEventListener('input', () => {
    touch();
    idle();
    aim(Number(slider.value));
  });

  const caseButtons = stage.querySelectorAll<HTMLElement>('[data-case]');
  const pickCase = (id: string): void => {
    caseId = id;
    caseButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.case === id)));
    const chosen = machine.cases[id];
    chosen.rows.forEach(([, text], i) => say(`row-${i}`, text));
    say('note', chosen.note);
    const own = chosen.slider;
    if (own) {
      slider.min = String(own.min);
      slider.max = String(own.max);
      slider.step = String(own.step);
      say('slider', own.label);
      sim.reset?.(own.value);
    }
    idle();
    aim(own ? own.value : target);
  };
  caseButtons.forEach((button) => {
    button.addEventListener('click', () => {
      touch();
      pickCase(button.dataset.case as string);
    });
  });

  // Mouse only: a vertical drag on touch has to stay a page scroll, and the slider covers touch
  let grab: { y: number; from: number } | null = null;
  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    grab = { y: e.clientY, from: target };
    svg.setPointerCapture(e.pointerId);
    touch();
    idle();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!grab) return;
    const { min, max } = dial();
    aim(grab.from + ((grab.y - e.clientY) / (svg.getBoundingClientRect().height * 0.6)) * (max - min));
  });
  const release = (): void => {
    grab = null;
  };
  svg.addEventListener('pointerup', release);
  svg.addEventListener('pointercancel', release);

  observeVisibility(root, (v) => {
    visible = v;
    if (v) run();
  });
  new IntersectionObserver(
    (entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      if (!inView || !queued) return;
      const action = queued;
      queued = null;
      action();
    },
    { threshold: 0.6 }
  ).observe(root);

  return {
    start(): void {
      if (touched || reducedMotion.matches) return;
      stopSelfPlay();
      runs = 0;
      whenInView(() => {
        selfPlaying = true;
        pickCase(caseIds[0]);
        play();
      });
    },
    playNext(): void {
      if (!selfPlaying) return;
      pickCase(caseIds[(caseIds.indexOf(caseId) + 1) % caseIds.length]);
      play();
    }
  };
}
