import type { TypingSession } from './types';
import { MIN_GRAPH_SECONDS } from './runStats';
import { LEVELS, bandFill, levelIndex, nextStep } from './levelLadder';
import { isShareCancel, type ShareOutcome } from './shareOutcome';
import { isNumberRowDetail } from './numberRow';
import { shareSerif } from './shareFonts';

export type { ShareOutcome };

export const SHARE_W = 1200;
export const SHARE_H = 630;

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
  /** For example "#2 today", drawn as "Nº 2 today" in the top right. */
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
function grain(ctx: CanvasRenderingContext2D) {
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
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  ctx.restore();
}

function background(ctx: CanvasRenderingContext2D) {
  const W = SHARE_W;
  const H = SHARE_H;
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
  grain(ctx);
  roundRect(ctx, 24, 24, W - 48, H - 48, 22);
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

/** Net speed (gold line), raw speed (dashed) and the points with mistakes (red dots), with axes. */
function speedChart(ctx: CanvasRenderingContext2D, f: Fonts, d: NonNullable<TypingSession['run']>, seconds: number, x: number, y: number, w: number, h: number) {
  const net = d.speed;
  const raw = d.raw.length >= 2 ? d.raw : [];
  // At most six grid lines, on round numbers
  const peak = Math.max(20, Math.max(...net, ...raw) * 1.08);
  const step = [20, 40, 50, 100, 200, 500].find((s) => peak / s <= 6) ?? 1000;
  const top = Math.ceil(peak / step) * step;
  const px = (i: number, n: number) => x + (i / (n - 1)) * w;
  const py = (v: number) => y + h - (Math.max(0, v) / top) * h;

  ctx.font = `500 11px ${f.sans}`;
  for (let v = 0; v <= top; v += step) {
    ctx.fillStyle = v ? HAIR : 'rgba(239,233,218,0.25)';
    ctx.fillRect(x, py(v), w, 1);
    ctx.fillStyle = MUTE;
    ctx.textAlign = 'right';
    ctx.fillText(String(v), x - 10, py(v) + 4);
  }
  [0, 0.5, 1].forEach((t) => {
    ctx.textAlign = t === 0 ? 'left' : t === 1 ? 'right' : 'center';
    ctx.fillText(formatDuration(Math.round(seconds * t)), x + w * t, y + h + 22);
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
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(239,233,218,0.38)';
    ctx.lineWidth = 1.5;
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
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.shadowColor = hexA(GOLD, 0.5);
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.shadowBlur = 0;

  d.errors.forEach((e, i) => {
    if (e > 0 && i < n) {
      ctx.beginPath();
      ctx.arc(px(i, n), py(net[i]), 4, 0, Math.PI * 2);
      ctx.fillStyle = RED;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = BG;
      ctx.stroke();
    }
  });

  // Title on the left, legend on the right
  tracked(ctx, f, 'SPEED OVER THE RUN', x, y - 14, 11, CREAM, 600, 0.25);
  let lx = x + w;
  const item = (label: string, mark: (ex: number, ey: number) => void) => {
    ctx.font = `500 11px ${f.sans}`;
    spaced(ctx, 1.5);
    ctx.textAlign = 'right';
    ctx.fillStyle = MUTE;
    ctx.fillText(label, lx, y - 14);
    const tw = ctx.measureText(label).width;
    spaced(ctx, 0);
    ctx.textAlign = 'left';
    mark(lx - tw - 10, y - 18);
    lx -= tw + 34;
  };
  item('ERRORS', (ex, ey) => {
    ctx.beginPath();
    ctx.arc(ex - 4, ey, 4, 0, Math.PI * 2);
    ctx.fillStyle = RED;
    ctx.fill();
  });
  if (raw.length) {
    item('RAW', (ex, ey) => {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(239,233,218,0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ex - 18, ey);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }
  item('NET', (ex, ey) => {
    ctx.fillStyle = GOLD;
    ctx.fillRect(ex - 18, ey - 1.5, 18, 3);
  });
}

/** All five levels as short bars, filled up to this speed. */
function levelLadder(ctx: CanvasRenderingContext2D, f: Fonts, wpm: number, x: number, y: number, w: number) {
  const current = levelIndex(wpm);
  const next = nextStep(wpm);
  tracked(ctx, f, `LEVEL · ${LEVELS[current].name.toUpperCase()}`, x, y - 14, 11, CREAM, 700, 0.28);
  tracked(ctx, f, next ? `+${next.gap} TO ${next.name.toUpperCase()}` : 'TOP LEVEL', x + w, y - 14, 11, MUTE, 600, 0.22, 'right');
  const gap = 6;
  const seg = (w - gap * (LEVELS.length - 1)) / LEVELS.length;
  LEVELS.forEach((level, i) => {
    const sx = x + i * (seg + gap);
    const fill = bandFill(wpm, i);
    ctx.fillStyle = HAIR;
    ctx.fillRect(sx, y, seg, 3);
    if (fill) {
      ctx.fillStyle = i === current ? foil(ctx, sx, sx + seg) : hexA(GOLD, 0.45);
      ctx.fillRect(sx, y, seg * fill, 3);
    }
    tracked(ctx, f, level.name.toUpperCase(), sx, y + 22, 10, i === current ? GOLD : MUTE, i === current ? 700 : 600, 0.2);
  });
}

/** One row of numbers with small labels, split by hairlines. */
function statRow(ctx: CanvasRenderingContext2D, f: Fonts, stats: Array<[string, string, string]>, x: number, y: number, w: number, rowH: number) {
  const cw = w / stats.length;
  ctx.fillStyle = HAIR;
  ctx.fillRect(x, y, w, 1);
  ctx.fillRect(x, y + rowH, w, 1);
  stats.forEach(([value, label, color], i) => {
    const cx = x + i * cw;
    if (i) {
      ctx.fillStyle = HAIR;
      ctx.fillRect(cx, y + 12, 1, rowH - 24);
    }
    const tx = cx + (i ? 20 : 0);
    tracked(ctx, f, label, tx, y + 26, 10, MUTE, 600, 0.25);
    ctx.font = `400 34px ${f.serif}`;
    ctx.fillStyle = color;
    ctx.fillText(value, tx, y + rowH - 14);
  });
}

/** A missed key or letter pair drawn as a small keycap. Returns its width. */
function keyChip(ctx: CanvasRenderingContext2D, f: Fonts, label: string, x: number, y: number) {
  ctx.font = `500 15px ${f.mono}`;
  const w = Math.max(30, ctx.measureText(label).width + 18);
  roundRect(ctx, x, y - 22, w, 30, 7);
  ctx.fillStyle = 'rgba(239,233,218,0.06)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(239,233,218,0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y - 2);
  ctx.textAlign = 'left';
  return w;
}

/**
 * Draw a 1200x630 picture of one finished run. Only numbers are used: the
 * typed text never goes into the image (missed keys are single keys or
 * letter pairs). Nothing is uploaded.
 */
export async function renderResultImage(run: TypingSession, extra: ShareExtra = {}): Promise<Blob> {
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

  const canvas = document.createElement('canvas');
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  ctx.textBaseline = 'alphabetic';

  const W = SHARE_W;
  const H = SHARE_H;
  const P = 64;
  const top = 70;
  const detail = run.run;
  const graph = detail && detail.seconds >= MIN_GRAPH_SECONDS && detail.speed.length >= 2 ? detail : null;
  const leveled = run.mode === 'speed-test' && !isNumberRowDetail(run.modeDetail);
  const ranked = !!extra.rankText;
  const cta = ranked ? 'Can you beat me?' : `Can you beat ${run.wpm} WPM?`;

  background(ctx);

  // Header: logo, test settings as chips, rank on the right
  logo(ctx, P, top - 22, 32);
  tracked(ctx, f, 'FREETYPER', P + 46, top + 1, 14, CREAM, 600, 0.42);
  let rankLeft = W - P;
  if (extra.rankText) {
    const [num, ...rest] = extra.rankText.split(' ');
    ctx.font = `400 40px ${f.serif}`;
    const label = `Nº ${num.replace('#', '')}`;
    const lw = ctx.measureText(label).width;
    ctx.textAlign = 'right';
    ctx.fillStyle = foil(ctx, W - P - lw, W - P);
    ctx.fillText(label, W - P, top + 8);
    ctx.textAlign = 'left';
    const words = rest.join(' ').toUpperCase();
    tracked(ctx, f, words, W - P - lw - 14, top, 11, MUTE, 600, 0.28, 'right');
    ctx.font = `600 11px ${f.sans}`;
    spaced(ctx, 11 * 0.28);
    rankLeft = W - P - lw - 14 - ctx.measureText(words).width - 24;
    spaced(ctx, 0);
  }
  const parts = modeTitle(run).split(' · ');
  const chips = parts[0] === 'Typing test' ? parts.slice(1) : parts;
  let cx = P + 46 + 150;
  for (const chipText of chips) {
    ctx.font = `600 11px ${f.sans}`;
    spaced(ctx, 2.2);
    const text = clip(ctx, chipText.toUpperCase(), rankLeft - cx - 24);
    const w = ctx.measureText(text).width + 24;
    if (cx + w > rankLeft || text === '…') {
      spaced(ctx, 0);
      break;
    }
    roundRect(ctx, cx, top - 19, w, 26, 13);
    ctx.strokeStyle = HAIR;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = MUTE;
    ctx.fillText(text, cx + 12, top - 1.5);
    spaced(ctx, 0);
    cx += w + 8;
  }

  // The speed, in gold foil, with its context beside it
  const heroY = 262;
  const size = 190;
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
  if (delta) tracked(ctx, f, `${delta > 0 ? '▲' : '▼'} ${Math.abs(delta)} VS LAST RUN`, ix, iy - 22, 11, delta > 0 ? UP : RED, 700, 0.22);
  if (extra.average) tracked(ctx, f, `YOUR AVERAGE ${extra.average}`, ix, iy, 11, MUTE, 600, 0.22);

  if (leveled) levelLadder(ctx, f, run.wpm, P, 318, 470);

  // Right side: the speed chart, or the challenge line when the run was too short for one
  if (graph) {
    speedChart(ctx, f, graph, run.duration, 610, 140, W - P - 610, 190);
  } else {
    ctx.font = `italic 400 58px ${f.serif}`;
    ctx.fillStyle = CREAM;
    ctx.textAlign = 'right';
    ctx.fillText(cta, W - P, 250);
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
  statRow(ctx, f, stats, P, 392, W - P * 2, 74);

  // Footer: missed keys, then the challenge and the site
  const fy = H - 52;
  const missed = (detail?.spots ?? []).slice(0, 3).map((s) => (s.label === ' ' ? 'SPACE' : s.label.replace(/ /g, '␣')));
  if (missed.length) {
    tracked(ctx, f, 'MISSED MOST', P, fy - 4, 10, MUTE, 600, 0.28);
    ctx.font = `600 10px ${f.sans}`;
    spaced(ctx, 2.8);
    let kx = P + ctx.measureText('MISSED MOST').width + 16;
    spaced(ctx, 0);
    for (const k of missed) kx += keyChip(ctx, f, k, kx, fy) + 8;
  }
  ctx.font = `600 16px ${f.sans}`;
  spaced(ctx, 3.4);
  ctx.textAlign = 'right';
  ctx.fillStyle = foil(ctx, W - P - 200, W - P);
  ctx.fillText('FREETYPER.COM', W - P + 3.4, fy);
  const fw = ctx.measureText('FREETYPER.COM').width;
  spaced(ctx, 0);
  if (graph) {
    ctx.font = `italic 400 22px ${f.serif}`;
    ctx.fillStyle = CREAM;
    ctx.fillText(cta, W - P - fw - 26, fy);
  }
  ctx.textAlign = 'left';
  const date = new Date(run.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  tracked(ctx, f, `${extra.username ? `${extra.username.toUpperCase()}  ·  ` : ''}${date.toUpperCase()}`, W - P, fy - 26, 10, MUTE, 600, 0.25, 'right');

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
