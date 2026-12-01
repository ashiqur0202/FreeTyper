import type { TypingSession } from './types';
import { MIN_GRAPH_SECONDS } from './runStats';
import { LEVELS, bandFill, levelIndex, nextStep } from './levelLadder';
import { isShareCancel, type ShareOutcome } from './shareOutcome';
import { isNumberRowDetail } from './numberRow';
import { shareSerif } from './shareFonts';

export type { ShareOutcome };

export const SHARE_W = 1200;
export const SHARE_H = 630;

/** Wide (1200x630) for computers; square (1080x1080) on phones, where it fills the chat or feed and the text stays readable. */
export type ShareFormat = 'wide' | 'square';

export function shareFormat(): ShareFormat {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches ? 'square' : 'wide';
}

export type ShareSource = 'speed_test' | 'practice' | 'lessons';

export function shareSourceOf(mode: TypingSession['mode']): ShareSource {
  if (mode === 'lesson') return 'lessons';
  if (mode === 'practice') return 'practice';
  return 'speed_test';
}

/** The old one-line text, kept as the fallback when images are blocked. */
export function shareText(run: TypingSession): string {
  return `${run.wpm} WPM · ${run.accuracy}% accuracy — FreeTyper`;
}

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function modeTitle(run: TypingSession) {
  const day = /^daily · (\d{4}-\d{2}-\d{2})$/.exec(run.modeDetail ?? '');
  if (day) {
    const label = new Date(`${day[1]}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    return `Daily challenge · ${label}`;
  }
  if (run.mode === 'speed-test') return run.modeDetail ? `Typing test · ${run.modeDetail}` : 'Typing test';
  if (run.mode === 'lesson') return run.modeDetail ? `Lesson · ${run.modeDetail}` : 'Typing lesson';
  return 'Typing practice';
}

/** Optional extras for the picture. */
export interface ShareExtra {
  /** For example "#2 today", drawn in the top right. */
  rankText?: string;
  /** The leaderboard username, drawn in the footer. */
  username?: string;
  /** Net WPM of the run before this one, for "▲ 4 vs last run". */
  previousWpm?: number | null;
  /** Average net WPM of earlier speed tests (see `averages`), when there are enough. */
  average?: number | null;
}

// The "Signature" card: black with the site's gold, the same on every theme so a shared picture always looks
// like FreeTyper. Picked from the demo on 2026-12-01 (see freetyper.md).
const GOLD = '#e2b714';
const BG = '#0b0b0c';
const CREAM = '#efe9da';
const MUTE = 'rgba(239,233,218,0.52)';
const HAIR = 'rgba(239,233,218,0.13)';
const RED = '#e8737f';
const UP = '#9ccc84';
const INK = '#1a1812';
const KEY_WHITE = '#f7f1d6';

interface Fonts {
  sans: string;
  serif: string;
  mono: string;
}

function readFonts(): Fonts {
  const root = getComputedStyle(document.documentElement);
  const body = getComputedStyle(document.body);
  const monoVar = root.getPropertyValue('--font-mono').trim() || body.getPropertyValue('--font-mono').trim();
  return {
    sans: body.fontFamily || 'system-ui, sans-serif',
    serif: `${shareSerif.style.fontFamily}, "Times New Roman", serif`,
    mono: `${monoVar ? `${monoVar}, ` : ''}ui-monospace, "JetBrains Mono", Consolas, monospace`,
  };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

function mix(hex: string, to: string, t: number) {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const ch = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `rgb(${ch(a >> 16, b >> 16)},${ch((a >> 8) & 255, (b >> 8) & 255)},${ch(a & 255, b & 255)})`;
}

/** Older browsers have no canvas letter spacing; the text is then just tighter. */
function spaced(ctx: CanvasRenderingContext2D, px: number) {
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`;
}

/** A metallic gradient made from the accent. */
function foil(ctx: CanvasRenderingContext2D, x0: number, x1: number, y0 = 0, y1 = 0) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, mix(GOLD, '#000000', 0.35));
  g.addColorStop(0.28, mix(GOLD, '#ffffff', 0.55));
  g.addColorStop(0.5, GOLD);
  g.addColorStop(0.7, mix(GOLD, '#ffffff', 0.75));
  g.addColorStop(1, mix(GOLD, '#000000', 0.3));
  return g;
}

/** Small capitals with wide letter spacing. */
function tracked(ctx: CanvasRenderingContext2D, f: Fonts, text: string, x: number, y: number, size: number, color: string, weight = 600, sp = 0.28, align: CanvasTextAlign = 'left') {
  ctx.font = `${weight} ${size}px ${f.sans}`;
  spaced(ctx, size * sp);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  // Letter spacing adds space after the last letter too: shift right-aligned text back.
  ctx.fillText(text, align === 'right' ? x + size * sp : x, y);
  spaced(ctx, 0);
  ctx.textAlign = 'left';
}

/** Film grain from a fixed seed, so the same run always gives the same picture. */
function grain(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 220;
  const g = tile.getContext('2d');
  if (!g) return;
  const im = g.createImageData(220, 220);
  let seed = 99;
  for (let i = 0; i < im.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = Math.floor((seed / 2147483647) * 255);
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
    im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) return;
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function background(ctx: CanvasRenderingContext2D, W: number, H: number, inset: number) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(W * 0.2, 0, 0, W * 0.2, 0, W);
  g.addColorStop(0, '#1f1d19');
  g.addColorStop(1, 'rgba(11,11,12,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W, H, 0, W, H, W * 0.7);
  g.addColorStop(0, hexA(GOLD, 0.1));
  g.addColorStop(1, hexA(GOLD, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const sheen = ctx.createLinearGradient(0, 0, W, H);
  sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.65, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);
  grain(ctx, W, H);
  roundRect(ctx, inset, inset, W - inset * 2, H - inset * 2, 22);
  ctx.strokeStyle = foil(ctx, 0, W, 0, H);
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/** The site logo (same shapes as the favicon). */
function logo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 64, size / 64);
  roundRect(ctx, 3.5, 3.5, 57, 57, 14);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = GOLD;
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.fill(new Path2D('M10 16H54V25H19V30H30V37H19V48H10Z'));
  roundRect(ctx, 38.5, 25, 9, 23, 1);
  ctx.fillStyle = KEY_WHITE;
  ctx.fill();
  ctx.restore();
}

/** Cut `text` with "…" until it fits `maxW` in the current font. */
function clip(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

/** Where everything goes in each format. Small text is sized so it still reads when a feed shows the picture at phone width. */
interface Layout {
  W: number;
  H: number;
  inset: number;
  P: number;
  top: number;
  logo: number;
  brand: number;
  /** Test-setting chips: beside the brand (null) or on their own line at this y. */
  chipsY: number | null;
  chipFont: number;
  chipH: number;
  rank: number;
  label: number;
  tiny: number;
  heroY: number;
  hero: number;
  levelY: number;
  levelW: number;
  chart: { x: number; y: number; w: number; h: number };
  /** Label and number baselines are offsets from the top of each row. */
  stats: { y: number; rowH: number; cols: number; value: number; labelY: number; valueY: number };
  keysY: number;
  /** Username and date: right side of the footer (wide) or right side of the chips line (square). */
  keyFont: number;
  footY: number;
  dateY: number;
  cta: number;
  site: number;
}

const WIDE: Layout = {
  W: SHARE_W, H: SHARE_H, inset: 24, P: 64, top: 70, logo: 34, brand: 16, chipsY: null, chipFont: 12, chipH: 28, rank: 44, label: 14, tiny: 12,
  heroY: 262, hero: 190, levelY: 322, levelW: 470, chart: { x: 610, y: 150, w: 526, h: 180 }, stats: { y: 392, rowH: 84, cols: 6, value: 36, labelY: 27, valueY: 70 },
  keysY: 578, keyFont: 16, footY: 578, dateY: 550, cta: 24, site: 17,
};

const SQUARE: Layout = {
  W: 1080, H: 1080, inset: 26, P: 72, top: 96, logo: 50, brand: 26, chipsY: 136, chipFont: 19, chipH: 42, rank: 72, label: 22, tiny: 19,
  heroY: 382, hero: 200, levelY: 462, levelW: 936, chart: { x: 72 + 56, y: 578, w: 1080 - 144 - 56, h: 128 },
  stats: { y: 766, rowH: 86, cols: 3, value: 40, labelY: 31, valueY: 73 },
  keysY: 980, keyFont: 22, footY: 1034, dateY: 164, cta: 36, site: 24,
};

/** Net speed (gold line), raw speed (dashed) and the points with mistakes (red dots), with axes. */
function speedChart(ctx: CanvasRenderingContext2D, f: Fonts, L: Layout, d: NonNullable<TypingSession['run']>, seconds: number) {
  const { x, y, w, h } = L.chart;
  const k = L.tiny / 12;
  const net = d.speed;
  const raw = d.raw.length >= 2 ? d.raw : [];
  // Round numbers, with grid lines no closer than about two lines of the axis text
  const peak = Math.max(20, Math.max(...net, ...raw) * 1.08);
  const maxSteps = Math.max(2, Math.floor(h / (L.tiny * 2.2)));
  const step = [20, 40, 50, 100, 200, 500].find((s) => peak / s <= maxSteps) ?? 1000;
  const top = Math.ceil(peak / step) * step;
  const px = (i: number, n: number) => x + (i / (n - 1)) * w;
  const py = (v: number) => y + h - (Math.max(0, v) / top) * h;

  ctx.font = `500 ${L.tiny}px ${f.sans}`;
  for (let v = 0; v <= top; v += step) {
    ctx.fillStyle = v ? HAIR : 'rgba(239,233,218,0.25)';
    ctx.fillRect(x, py(v), w, 1);
    ctx.fillStyle = MUTE;
    ctx.textAlign = 'right';
    ctx.fillText(String(v), x - 10 * k, py(v) + L.tiny * 0.35);
  }
  [0, 0.5, 1].forEach((t) => {
    ctx.textAlign = t === 0 ? 'left' : t === 1 ? 'right' : 'center';
    ctx.fillText(formatDuration(Math.round(seconds * t)), x + w * t, y + h + L.tiny * 2);
  });
  ctx.textAlign = 'left';

  const path = (arr: number[]) => {
    const n = arr.length;
    ctx.beginPath();
    ctx.moveTo(px(0, n), py(arr[0]));
    for (let i = 1; i < n; i++) {
      const xc = (px(i - 1, n) + px(i, n)) / 2;
      const yc = (py(arr[i - 1]) + py(arr[i])) / 2;
      ctx.quadraticCurveTo(px(i - 1, n), py(arr[i - 1]), xc, yc);
    }
    ctx.lineTo(px(n - 1, n), py(arr[n - 1]));
  };

  if (raw.length) {
    path(raw);
    ctx.setLineDash([5 * k, 6 * k]);
    ctx.strokeStyle = 'rgba(239,233,218,0.38)';
    ctx.lineWidth = 1.5 * k;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const n = net.length;
  path(net);
  ctx.lineTo(px(n - 1, n), y + h);
  ctx.lineTo(px(0, n), y + h);
  ctx.closePath();
  const area = ctx.createLinearGradient(0, y, 0, y + h);
  area.addColorStop(0, hexA(GOLD, 0.28));
  area.addColorStop(1, hexA(GOLD, 0));
  ctx.fillStyle = area;
  ctx.fill();

  path(net);
  ctx.strokeStyle = foil(ctx, x, x + w);
  ctx.lineWidth = 2.5 * k;
  ctx.lineJoin = 'round';
  ctx.shadowColor = hexA(GOLD, 0.5);
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.shadowBlur = 0;

  d.errors.forEach((e, i) => {
    if (e > 0 && i < n) {
      ctx.beginPath();
      ctx.arc(px(i, n), py(net[i]), 4 * k, 0, Math.PI * 2);
      ctx.fillStyle = RED;
      ctx.fill();
      ctx.lineWidth = 2 * k;
      ctx.strokeStyle = BG;
      ctx.stroke();
    }
  });

  // Title on the left (it starts at the axis labels), legend on the right
  const ty = y - L.tiny * 1.4;
  tracked(ctx, f, 'SPEED OVER THE RUN', L.chipsY === null ? x : L.P, ty, L.tiny, CREAM, 600, 0.2);
  let lx = x + w;
  const item = (label: string, mark: (ex: number, ey: number) => void) => {
    ctx.font = `500 ${L.tiny}px ${f.sans}`;
    spaced(ctx, 1.5 * k);
    ctx.textAlign = 'right';
    ctx.fillStyle = MUTE;
    ctx.fillText(label, lx, ty);
    const tw = ctx.measureText(label).width;
    spaced(ctx, 0);
    ctx.textAlign = 'left';
    mark(lx - tw - 10 * k, ty - L.tiny * 0.35);
    lx -= tw + 34 * k;
  };
  item('ERRORS', (ex, ey) => {
    ctx.beginPath();
    ctx.arc(ex - 4 * k, ey, 4 * k, 0, Math.PI * 2);
    ctx.fillStyle = RED;
    ctx.fill();
  });
  if (raw.length) {
    item('RAW', (ex, ey) => {
      ctx.setLineDash([4 * k, 4 * k]);
      ctx.strokeStyle = 'rgba(239,233,218,0.5)';
      ctx.lineWidth = 1.5 * k;
      ctx.beginPath();
      ctx.moveTo(ex - 18 * k, ey);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }
  item('NET', (ex, ey) => {
    ctx.fillStyle = GOLD;
    ctx.fillRect(ex - 18 * k, ey - 1.5 * k, 18 * k, 3 * k);
  });
}

/** All five levels as short bars, filled up to this speed. */
function levelLadder(ctx: CanvasRenderingContext2D, f: Fonts, L: Layout, wpm: number) {
  const x = L.P;
  const y = L.levelY;
  const w = L.levelW;
  const k = L.tiny / 12;
  const current = levelIndex(wpm);
  const next = nextStep(wpm);
  tracked(ctx, f, `LEVEL · ${LEVELS[current].name.toUpperCase()}`, x, y - L.label * 1.1, L.label, CREAM, 700, 0.2);
  tracked(ctx, f, next ? `+${next.gap} TO ${next.name.toUpperCase()}` : 'TOP LEVEL', x + w, y - L.label * 1.1, L.label, MUTE, 600, 0.16, 'right');
  const gap = 6 * k;
  const seg = (w - gap * (LEVELS.length - 1)) / LEVELS.length;
  LEVELS.forEach((level, i) => {
    const sx = x + i * (seg + gap);
    const fill = bandFill(wpm, i);
    ctx.fillStyle = HAIR;
    ctx.fillRect(sx, y, seg, 3 * k);
    if (fill) {
      ctx.fillStyle = i === current ? foil(ctx, sx, sx + seg) : hexA(GOLD, 0.45);
      ctx.fillRect(sx, y, seg * fill, 3 * k);
    }
    tracked(ctx, f, level.name.toUpperCase(), sx, y + L.tiny * 2, L.tiny, i === current ? GOLD : MUTE, i === current ? 700 : 600, 0.12);
  });
}

/** The numbers with small labels, in rows split by hairlines. */
function statGrid(ctx: CanvasRenderingContext2D, f: Fonts, L: Layout, stats: Array<[string, string, string]>) {
  const { y, rowH, value, labelY, valueY } = L.stats;
  const x = L.P;
  const w = L.W - L.P * 2;
  // Fewer numbers (no consistency) spread over the row instead of leaving a gap
  const cols = L.stats.cols === 6 ? stats.length : L.stats.cols;
  const cw = w / cols;
  const rows = Math.ceil(stats.length / cols);
  ctx.fillStyle = HAIR;
  for (let r = 0; r <= rows; r++) ctx.fillRect(x, y + r * rowH, w, 1);
  stats.forEach(([v, label, color], i) => {
    const cx = x + (i % cols) * cw;
    const cy = y + Math.floor(i / cols) * rowH;
    if (i % cols) {
      ctx.fillStyle = HAIR;
      ctx.fillRect(cx, cy + rowH * 0.15, 1, rowH * 0.7);
    }
    const tx = cx + (i % cols ? L.label * 1.4 : 0);
    tracked(ctx, f, label, tx, cy + labelY, L.tiny, MUTE, 600, 0.16);
    ctx.font = `400 ${value}px ${f.serif}`;
    ctx.fillStyle = color;
    ctx.fillText(v, tx, cy + valueY);
  });
}

/** A missed key or letter pair drawn as a small keycap. Returns its width. */
function keyChip(ctx: CanvasRenderingContext2D, f: Fonts, L: Layout, label: string, x: number) {
  const size = L.keyFont;
  const y = L.keysY;
  ctx.font = `500 ${size}px ${f.mono}`;
  const h = size * 1.9;
  const w = Math.max(h, ctx.measureText(label).width + size * 1.2);
  roundRect(ctx, x, y - h * 0.72, w, h, size * 0.45);
  ctx.fillStyle = 'rgba(239,233,218,0.06)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(239,233,218,0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y - h * 0.72 + h / 2 + size * 0.35);
  ctx.textAlign = 'left';
  return w;
}

/**
 * Draw a picture of one finished run: 1200x630 on computers, 1080x1080 on
 * phones (see `shareFormat`). Only numbers are used: the typed text never
 * goes into the image (missed keys are single keys or letter pairs).
 * Nothing is uploaded.
 */
export async function renderResultImage(run: TypingSession, extra: ShareExtra = {}, format: ShareFormat = shareFormat()): Promise<Blob> {
  const f = readFonts();
  try {
    await Promise.all([
      document.fonts.load(`400 190px ${f.serif}`),
      document.fonts.load(`italic 400 38px ${f.serif}`),
      document.fonts.load(`600 14px ${f.sans}`),
      document.fonts.load(`700 14px ${f.sans}`),
      document.fonts.load(`500 15px ${f.mono}`),
    ]);
  } catch {
    /* fall back to whatever font the browser already has */
  }

  const L = format === 'square' ? SQUARE : WIDE;
  const { W, H, P, top } = L;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  ctx.textBaseline = 'alphabetic';

  const detail = run.run;
  const graph = detail && detail.seconds >= MIN_GRAPH_SECONDS && detail.speed.length >= 2 ? detail : null;
  const leveled = run.mode === 'speed-test' && !isNumberRowDetail(run.modeDetail);
  const ranked = !!extra.rankText;
  const cta = ranked ? 'Can you beat me?' : `Can you beat ${run.wpm} WPM?`;

  background(ctx, W, H, L.inset);

  // Header: logo and name, rank on the right
  logo(ctx, P, top - L.logo * 0.68, L.logo);
  tracked(ctx, f, 'FREETYPER', P + L.logo * 1.35, top, L.brand, CREAM, 600, 0.42);
  let rankLeft = W - P;
  if (extra.rankText) {
    const [num, ...rest] = extra.rankText.split(' ');
    ctx.font = `400 ${L.rank}px ${f.serif}`;
    const lw = ctx.measureText(num).width;
    ctx.textAlign = 'right';
    ctx.fillStyle = foil(ctx, W - P - lw, W - P);
    ctx.fillText(num, W - P, top + L.rank * 0.18);
    ctx.textAlign = 'left';
    const words = rest.join(' ').toUpperCase();
    tracked(ctx, f, words, W - P - lw - L.label, top, L.label, MUTE, 600, 0.22, 'right');
    ctx.font = `600 ${L.label}px ${f.sans}`;
    spaced(ctx, L.label * 0.22);
    rankLeft = W - P - lw - L.label - ctx.measureText(words).width - L.label * 1.5;
    spaced(ctx, 0);
  }

  // Username and date
  const date = new Date(run.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const name = extra.username && extra.username.length > 16 ? `${extra.username.slice(0, 15)}…` : extra.username;
  const stamp = `${name ? `${name.toUpperCase()}  ·  ` : ''}${date.toUpperCase()}`;
  tracked(ctx, f, stamp, W - P, L.dateY, L.tiny, MUTE, 600, 0.18, 'right');
  ctx.font = `600 ${L.tiny}px ${f.sans}`;
  spaced(ctx, L.tiny * 0.18);
  const stampW = ctx.measureText(stamp).width;
  spaced(ctx, 0);

  // Test settings as chips: beside the name (wide) or on their own line (square)
  const parts = modeTitle(run).split(' · ');
  const chips = parts[0] === 'Typing test' ? parts.slice(1) : parts;
  ctx.font = `600 ${L.brand}px ${f.sans}`;
  spaced(ctx, L.brand * 0.42);
  const brandEnd = P + L.logo * 1.35 + ctx.measureText('FREETYPER').width + L.brand * 1.2;
  spaced(ctx, 0);
  let cx = L.chipsY === null ? brandEnd : P;
  const chipTop = L.chipsY ?? top - L.chipH * 0.7;
  const chipRight = L.chipsY === null ? rankLeft : W - P - stampW - L.tiny * 2;
  const pad = L.chipFont;
  for (const chipText of chips) {
    ctx.font = `600 ${L.chipFont}px ${f.sans}`;
    spaced(ctx, L.chipFont * 0.18);
    const text = clip(ctx, chipText.toUpperCase(), chipRight - cx - pad * 2);
    const w = ctx.measureText(text).width + pad * 2;
    if (cx + w > chipRight || text === '…') {
      spaced(ctx, 0);
      break;
    }
    roundRect(ctx, cx, chipTop, w, L.chipH, L.chipH / 2);
    ctx.strokeStyle = HAIR;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = MUTE;
    ctx.fillText(text, cx + pad, chipTop + L.chipH / 2 + L.chipFont * 0.36);
    spaced(ctx, 0);
    cx += w + pad * 0.6;
  }

  // The speed, in gold foil, with its context beside it
  const size = L.hero;
  const heroY = L.heroY;
  ctx.font = `400 ${size}px ${f.serif}`;
  spaced(ctx, -size * 0.02);
  ctx.fillStyle = foil(ctx, P, P + size * 1.3, heroY - size * 0.7, heroY);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 6;
  ctx.fillText(String(run.wpm), P - size * 0.03, heroY);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const nw = ctx.measureText(String(run.wpm)).width;
  spaced(ctx, 0);
  ctx.font = `italic 400 ${size * 0.2}px ${f.serif}`;
  ctx.fillStyle = CREAM;
  ctx.fillText('wpm', P + nw + 4, heroY);
  const ix = P + nw + 4;
  const iy = heroY - size * 0.5;
  const delta = extra.previousWpm != null ? run.wpm - extra.previousWpm : 0;
  if (delta) tracked(ctx, f, `${delta > 0 ? '▲' : '▼'} ${Math.abs(delta)} VS LAST RUN`, ix, iy - L.label * 1.6, L.label, delta > 0 ? UP : RED, 700, 0.16);
  if (extra.average) tracked(ctx, f, `YOUR AVERAGE ${extra.average}`, ix, iy, L.label, MUTE, 600, 0.16);

  if (leveled) levelLadder(ctx, f, L, run.wpm);

  // The speed chart, or the challenge line when the run was too short for one
  if (graph) {
    speedChart(ctx, f, L, graph, run.duration);
  } else {
    ctx.font = `italic 400 ${L.cta * 2.4}px ${f.serif}`;
    ctx.fillStyle = CREAM;
    if (L.chipsY === null) {
      ctx.textAlign = 'right';
      ctx.fillText(cta, W - P, 250);
    } else {
      ctx.fillText(cta, P, L.chart.y + L.chart.h * 0.6);
    }
    ctx.textAlign = 'left';
  }

  // The numbers
  const rawAvg = detail?.raw.length ? Math.round(detail.raw.reduce((a, b) => a + b, 0) / detail.raw.length) : Math.round(run.totalChars / 5 / (Math.max(1, run.duration) / 60));
  const stats: Array<[string, string, string]> = [
    [String(rawAvg), 'RAW WPM', CREAM],
    [`${run.accuracy}%`, 'ACCURACY', CREAM],
  ];
  if (graph) stats.push([`${graph.consistency}%`, 'CONSISTENCY', CREAM]);
  stats.push(
    [formatDuration(run.duration), 'TIME', CREAM],
    [String(run.correctChars), 'CORRECT CHARS', CREAM],
    [String(run.incorrectChars), 'ERRORS', run.incorrectChars ? RED : CREAM],
  );
  statGrid(ctx, f, L, stats);

  // Footer: missed keys, the challenge and the site
  const missed = (detail?.spots ?? []).slice(0, 3).map((s) => (s.label === ' ' ? 'SPACE' : s.label.replace(/ /g, '␣')));
  if (missed.length) {
    tracked(ctx, f, 'MISSED MOST', P, L.keysY - L.tiny * 0.1, L.tiny, MUTE, 600, 0.2);
    ctx.font = `600 ${L.tiny}px ${f.sans}`;
    spaced(ctx, L.tiny * 0.2);
    let kx = P + ctx.measureText('MISSED MOST').width + L.tiny * 1.2;
    spaced(ctx, 0);
    for (const key of missed) kx += keyChip(ctx, f, L, key, kx) + L.keyFont * 0.5;
  }
  ctx.font = `600 ${L.site}px ${f.sans}`;
  spaced(ctx, L.site * 0.2);
  ctx.textAlign = 'right';
  ctx.fillStyle = foil(ctx, W - P - L.site * 12, W - P);
  ctx.fillText('FREETYPER.COM', W - P + L.site * 0.2, L.footY);
  const fw = ctx.measureText('FREETYPER.COM').width;
  spaced(ctx, 0);
  if (graph) {
    ctx.font = `italic 400 ${L.cta}px ${f.serif}`;
    ctx.fillStyle = CREAM;
    if (L.chipsY === null) {
      ctx.fillText(cta, W - P - fw - L.cta, L.footY);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(cta, P, L.footY);
    }
  }
  ctx.textAlign = 'left';

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png');
  });
}

/**
 * Phones: system share sheet with the picture attached. Desktop: copy the
 * picture. If that is blocked: download it and copy the old text line.
 */
export async function shareResult(run: TypingSession, extra: ShareExtra = {}, mode: 'auto' | 'save' | 'copy' = 'auto'): Promise<ShareOutcome> {
  let blob: Blob;
  try {
    blob = await renderResultImage(run, extra);
  } catch {
    return (await copyText(run)) ? 'text-copied' : 'failed';
  }

  const file = new File([blob], `freetyper-${run.wpm}wpm.png`, { type: 'image/png' });
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

  if (mode === 'auto' && coarse && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: shareText(run), url: 'https://freetyper.com' });
      return 'shared';
    } catch (e) {
      if (isShareCancel(e)) return 'cancelled';
    }
  }

  try {
    if (mode !== 'save' && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return 'image-copied';
    }
  } catch {
    /* blocked or unsupported: fall through to the download */
  }

  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    if (mode === 'auto') void copyText(run);
    return 'downloaded';
  } catch {
    return (await copyText(run)) ? 'text-copied' : 'failed';
  }
}

async function copyText(run: TypingSession): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(shareText(run));
    return true;
  } catch {
    return false;
  }
}
