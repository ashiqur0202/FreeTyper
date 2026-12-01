'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { inkOnAccent } from './inkOnAccent';
import {
  RANGES,
  averageAccuracy,
  bestByLength,
  calendar,
  change,
  formatTime,
  heat,
  lengthLabel,
  levelOf,
  lifetimeBest,
  shortDate,
  speedTests,
  totals,
  trend,
  weakKeys,
  windowAverage,
  type Bucket,
  type Range,
} from './performanceStats';
import { shareSerif } from './shareFonts';
import type { ProgressData } from './types';

const SERIF = `${shareSerif.style.fontFamily}, "Times New Roman", serif`;
const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const HEAT_MIX = [0, 28, 52, 78, 100];

const label = 'text-[0.75em] uppercase tracking-[0.14em] text-text-dim';

const H = 210;
const PAD = { l: 40, r: 10, t: 24, b: 30 };

/** What the readout above the chart says about one point. */
function readoutText(b: Bucket | undefined): string {
  if (!b) return '';
  if (b.avg === null) return `${b.label} · no tests`;
  if (b.n === 1) return `${b.label} · ${b.avg} wpm`;
  return `${b.label} · average ${b.avg} wpm · best ${b.best} · ${b.n} tests`;
}

/**
 * The speed over time, drawn at the real width of its box so the labels stay 12 px whatever the screen.
 * A gold dashed line marks the lifetime best; days or weeks without a test leave a gap rather than a false slope.
 * Pointing at it (or the arrow keys) reads out one point above the chart.
 */
function TrendChart({ buckets, best, hover, onHover }: { buckets: Bucket[]; best: number; hover: number | null; onHover: (i: number | null) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    // The observer reports the size once when it starts, so no separate first read is needed.
    const ro = new ResizeObserver(() => setW(Math.round(el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const vals = useMemo(() => buckets.filter((b) => b.avg !== null), [buckets]);
  const g = useMemo(() => {
    if (w < 80 || vals.length < 2) return null;
    const lo = Math.max(0, Math.floor((Math.min(...vals.map((b) => b.avg as number)) - 6) / 20) * 20);
    const hi = Math.ceil((Math.max(best, ...vals.map((b) => b.best)) + 4) / 20) * 20;
    const step = [20, 40, 50, 100, 200].find((s) => (hi - lo) / s <= 5) ?? 200;
    const x = (i: number) => PAD.l + (i / Math.max(1, buckets.length - 1)) * (w - PAD.l - PAD.r);
    const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
    const grid: number[] = [];
    for (let v = lo; v <= hi; v += step) grid.push(v);
    // The line is drawn in pieces so a gap in the data stays a gap.
    const pieces: { i: number; v: number }[][] = [];
    let run: { i: number; v: number }[] = [];
    buckets.forEach((b, i) => {
      if (b.avg === null) {
        if (run.length) pieces.push(run);
        run = [];
      } else run.push({ i, v: b.avg });
    });
    if (run.length) pieces.push(run);
    const line = pieces.filter((p) => p.length > 1).map((p) => p.map((q, k) => `${k ? 'L' : 'M'}${x(q.i).toFixed(1)},${y(q.v).toFixed(1)}`).join('')).join(' ');
    const area = pieces.filter((p) => p.length > 1).map((p) => `M${x(p[0].i).toFixed(1)},${y(lo).toFixed(1)}` + p.map((q) => `L${x(q.i).toFixed(1)},${y(q.v).toFixed(1)}`).join('') + `L${x(p[p.length - 1].i).toFixed(1)},${y(lo).toFixed(1)}Z`).join(' ');
    const lastIdx = buckets.reduce((m, b, i) => (b.avg !== null ? i : m), -1);
    return { x, y, grid, line, area, lastIdx };
  }, [w, buckets, best, vals]);

  const pick = (clientX: number, el: SVGSVGElement) => {
    const r = el.getBoundingClientRect();
    const px = clientX - r.left;
    onHover(Math.max(0, Math.min(buckets.length - 1, Math.round(((px - PAD.l) / (w - PAD.l - PAD.r)) * (buckets.length - 1)))));
  };

  return (
    <div ref={wrap} className="w-full">
      {g ? (
        <svg
          width={w}
          height={H}
          viewBox={`0 0 ${w} ${H}`}
          role="img"
          tabIndex={0}
          aria-label={`Average speed over time, from ${vals[0].avg} to ${vals[vals.length - 1].avg} words per minute. Lifetime best ${best}. Use the arrow keys to read single points.`}
          className="block touch-pan-y cursor-crosshair rounded-md outline-none focus-visible:ring-1 focus-visible:ring-accent"
          onPointerMove={(e) => pick(e.clientX, e.currentTarget)}
          onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
          onPointerLeave={() => onHover(null)}
          onBlur={() => onHover(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') onHover(Math.min(buckets.length - 1, (hover ?? -1) + 1));
            else if (e.key === 'ArrowLeft') onHover(Math.max(0, (hover ?? buckets.length) - 1));
            else if (e.key === 'Escape') onHover(null);
            else return;
            e.preventDefault();
          }}
        >
          <defs>
            <linearGradient id="perf-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0.3" />
              <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {g.grid.map((v, k) => (
            <g key={v}>
              <line x1={PAD.l} x2={w - PAD.r} y1={g.y(v)} y2={g.y(v)} stroke="var(--color-surface-border)" strokeDasharray={k ? '2 5' : undefined} />
              <text x={PAD.l - 9} y={g.y(v) + 4} textAnchor="end" fontSize="12" fill="var(--color-text-dim)" className="font-mono">
                {v}
              </text>
            </g>
          ))}
          <line x1={PAD.l} x2={w - PAD.r} y1={g.y(best)} y2={g.y(best)} stroke="var(--color-accent)" strokeWidth="1.4" strokeDasharray="6 5" opacity="0.85" />
          <text x={w - PAD.r} y={g.y(best) - 7} textAnchor="end" fontSize="12.5" fontWeight="600" fill="var(--color-accent)">
            Lifetime best {best}
          </text>
          <path d={g.area} fill="url(#perf-area)" />
          <path d={g.line} fill="none" stroke="var(--color-accent)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
          {buckets.map((b, i) =>
            b.avg === null ? null : <circle key={i} cx={g.x(i)} cy={g.y(b.avg)} r={buckets.length > 20 ? 2.6 : 4} fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="2" />,
          )}
          {g.lastIdx >= 0 && (
            <>
              <circle cx={g.x(g.lastIdx)} cy={g.y(buckets[g.lastIdx].avg as number)} r="5.5" fill="var(--color-accent)" />
              <text
                x={g.x(g.lastIdx)}
                y={g.y(buckets[g.lastIdx].avg as number) - 11}
                textAnchor={g.lastIdx > buckets.length * 0.9 ? 'end' : 'middle'}
                fontSize="13"
                fontWeight="600"
                fill="var(--color-text-bright)"
                className="font-mono"
              >
                {buckets[g.lastIdx].avg}
              </text>
            </>
          )}
          {buckets.map((b, i) =>
            b.tick ? (
              <text key={'t' + i} x={g.x(i)} y={H - 8} textAnchor={i === 0 ? 'start' : i === buckets.length - 1 ? 'end' : 'middle'} fontSize="12" fill="var(--color-text-dim)">
                {b.tick}
              </text>
            ) : null,
          )}
          {hover !== null && buckets[hover] && (
            <>
              <line x1={g.x(hover)} x2={g.x(hover)} y1={PAD.t} y2={H - PAD.b} stroke="var(--color-text-bright)" strokeOpacity="0.35" />
              {buckets[hover].avg !== null && <circle cx={g.x(hover)} cy={g.y(buckets[hover].avg as number)} r="6.5" fill="none" stroke="var(--color-text-bright)" strokeWidth="2" />}
            </>
          )}
        </svg>
      ) : (
        <p className="grid place-items-center text-[0.85em] text-text-dim" style={{ minHeight: H - 60 }}>
          {w === 0 ? '' : 'Take a few more speed tests in this range and your trend appears here.'}
        </p>
      )}
    </div>
  );
}

/**
 * Above the list of runs: your lifetime best, the average and change over a range you pick, the speed graph,
 * personal bests by test length, totals, level, the last five weeks and your weakest keys. Speed tests only
 * for the headline numbers; every figure comes from what this browser (or the account) already saves.
 */
export default function PerformancePanel({ progress }: { progress: ProgressData }) {
  const sessions = progress.sessions;
  const [ink] = useState(inkOnAccent);
  const [picked, setPicked] = useState<Range | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  const tests = useMemo(() => speedTests(sessions), [sessions]);
  const range: Range = picked ?? (tests.length >= 3 ? '10' : 'all');
  const best = useMemo(() => lifetimeBest(sessions), [sessions]);
  const series = useMemo(() => trend(sessions, range), [sessions, range]);
  const avg = useMemo(() => windowAverage(series.tests), [series]);
  const diff = useMemo(() => change(series.tests), [series]);
  const byLength = useMemo(() => bestByLength(sessions), [sessions]);
  const tot = useMemo(() => totals(progress), [progress]);
  const cal = useMemo(() => calendar(sessions), [sessions]);
  const weak = useMemo(() => weakKeys(progress.keyStats), [progress.keyStats]);
  const accuracy = useMemo(() => averageAccuracy(sessions), [sessions]);

  if (!best || !avg) return null;
  const lvl = levelOf(best.wpm);
  const rangeName = RANGES.find((r) => r.key === range)?.label ?? '';
  const shown = hover !== null ? series.buckets[hover] : [...series.buckets].reverse().find((b) => b.avg !== null);
  const readout = hover !== null ? readoutText(shown) : shown ? `Latest · ${readoutText(shown)}` : '';
  const time = formatTime(tot.seconds);

  const cell = 'min-w-0 px-[1.1em] py-[1em] sm:px-[1.4em]';
  const num = 'mt-[0.2em] flex items-baseline gap-[0.3em]';
  const big = { fontFamily: SERIF } as const;

  return (
    <section aria-label="Your performance" className="perf-panel mb-[1.4em] mt-[2.4em] overflow-hidden rounded-[1.1em] border border-surface-border bg-surface-raised shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-text-bright)_6%,transparent)]" style={{ ['--ink' as string]: ink }}>
      <div className="grid grid-cols-2 sm:grid-cols-3">
        <div className={cell}>
          <p className={label}>Lifetime best</p>
          <p className={num}>
            <span className="text-[3.4em] leading-[0.95] tracking-[-0.01em] text-accent" style={{ ...big, textShadow: '0 0 28px color-mix(in srgb, var(--color-accent) 35%, transparent)' }}>
              {best.wpm}
            </span>
            <span className="text-[1.3em] italic text-accent opacity-85" style={big}>
              wpm
            </span>
          </p>
          <p className="mt-[0.4em] text-[0.85em] text-text-dim">
            {lengthLabel(best.seconds)} test · {shortDate(best.date)} · {best.accuracy}% accuracy
          </p>
        </div>
        <div className={`${cell} border-l border-surface-border`}>
          <p className={label}>Average · {rangeName}</p>
          <p className={num}>
            <span className="text-[3.4em] leading-[0.95] tracking-[-0.01em] text-text-bright" style={big}>
              {avg.avg}
            </span>
            <span className="text-[1.3em] italic text-text-dim" style={big}>
              wpm
            </span>
          </p>
          <p className="mt-[0.4em] text-[0.85em] text-text-dim">
            {avg.n} {avg.n === 1 ? 'test' : 'tests'}
            {range === '30' || range === 'all' ? ` · ${avg.days} active ${avg.days === 1 ? 'day' : 'days'}` : ''}
          </p>
        </div>
        <div className={`${cell} col-span-2 border-t border-surface-border sm:col-span-1 sm:border-l sm:border-t-0`}>
          <p className={label}>Change in this range</p>
          {diff === null ? (
            <p className="mt-[0.5em] text-[0.9em] text-text-dim">Needs at least three tests in the range.</p>
          ) : (
            <>
              <p className={num}>
                <span className={`text-[3.4em] leading-[0.95] tracking-[-0.01em] ${diff >= 0 ? 'text-correct' : 'text-error'}`} style={big}>
                  {diff >= 0 ? '+' : '−'}
                  {Math.abs(diff)}
                </span>
                <span className="text-[1.3em] italic text-text-dim" style={big}>
                  wpm
                </span>
              </p>
              <p className="mt-[0.4em] text-[0.85em] text-text-dim">last third of the tests against the first third</p>
            </>
          )}
        </div>
      </div>

      <div className="border-t border-surface-border px-[1.1em] pb-[0.6em] pt-[0.9em] sm:px-[1.4em]">
        <div className="flex flex-wrap items-center justify-between gap-[0.6em]">
          <p className={label}>Speed over time</p>
          <div role="group" aria-label="Range" className="inline-flex overflow-hidden rounded-full border border-surface-border bg-surface">
            {RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                aria-pressed={range === r.key}
                aria-label={r.label}
                onClick={() => {
                  setPicked(r.key);
                  setHover(null);
                }}
                className={`whitespace-nowrap px-[0.85em] py-[0.3em] text-[0.82em] transition-colors ${range === r.key ? 'bg-accent font-semibold text-[var(--ink)]' : 'text-text hover:text-text-bright'}`}
              >
                <span className="sm:hidden">{r.short}</span>
                <span className="hidden sm:inline">{r.label}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="mb-[0.3em] mt-[0.55em] min-h-[1.4em] text-[0.85em] text-text-dim" aria-live="polite">
          {readout}
        </p>
        <TrendChart buckets={series.buckets} best={best.wpm} hover={hover} onHover={setHover} />
      </div>

      <div className="grid border-t border-surface-border sm:grid-cols-[1.1fr_1fr_1.1fr]">
        <div className={`${cell} grid content-start gap-[0.6em]`}>
          <p className={label}>Personal bests · lifetime</p>
          <div className="flex flex-wrap gap-[0.45em]">
            {byLength.map((b) => {
              const top = b.wpm === best.wpm && b.seconds === best.seconds;
              return (
                <div
                  key={b.seconds}
                  className={`grid min-w-[3.3em] justify-items-center gap-[0.05em] rounded-[0.7em] border bg-surface px-[0.6em] py-[0.35em] ${top ? 'border-accent/60 shadow-[0_0_16px_-4px_var(--color-accent)]' : 'border-surface-border'}`}
                >
                  <span className="text-[0.75em] text-text-dim">{lengthLabel(b.seconds)}</span>
                  <b className={`text-[1.5em] font-normal leading-none ${top ? 'text-accent' : 'text-text-bright'}`} style={big}>
                    {b.wpm}
                  </b>
                </div>
              );
            })}
          </div>
          {weak.length > 0 && (
            <div className="mt-[0.8em] grid gap-[0.6em]">
              <p className={label}>Weakest keys · all time</p>
              <div className="flex flex-wrap items-center gap-[0.45em]">
                {weak.map((k) => (
                  <span key={k.key} className="inline-flex items-baseline gap-[0.5em] rounded-[0.55em] border border-b-[3px] border-surface-border bg-surface px-[0.7em] py-[0.15em] font-mono text-[0.9em] text-text-bright">
                    <b className="font-medium uppercase">{k.key}</b>
                    <em className="font-sans text-[0.82em] not-italic text-text-dim">
                      {k.errors} {k.errors === 1 ? 'error' : 'errors'}
                    </em>
                  </span>
                ))}
              </div>
              <Link href="/typing-practice" className="justify-self-start text-[0.88em] font-semibold text-accent underline underline-offset-[4px]">
                Practice these keys
              </Link>
            </div>
          )}
        </div>

        <div className={`${cell} grid content-start gap-[0.6em] border-t border-surface-border sm:border-l sm:border-t-0`}>
          <p className={label}>Your totals</p>
          <dl className="grid gap-[0.45em] text-[0.88em] text-text-dim">
            {tot.since !== null && (
              <div className="flex items-baseline justify-between gap-[0.6em]">
                <dt>Typing since</dt>
                <dd className="font-mono text-[1.05em] text-text-bright">{shortDate(tot.since)} {new Date(tot.since).getFullYear()}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-[0.6em]">
              <dt>Speed tests</dt>
              <dd className="font-mono text-[1.05em] text-text-bright">{tot.tests}</dd>
            </div>
            {accuracy !== null && (
              <div className="flex items-baseline justify-between gap-[0.6em]">
                <dt>Average accuracy</dt>
                <dd className="font-mono text-[1.05em] text-text-bright">{accuracy}%</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-[0.6em]">
              <dt>Words typed</dt>
              <dd className="font-mono text-[1.05em] text-text-bright">{tot.words.toLocaleString('en-US')}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-[0.6em]">
              <dt>Time typed</dt>
              <dd className="font-mono text-[1.05em] text-text-bright">
                {time.map((p, i) => (
                  <span key={i}>
                    {p.big}
                    <small className="mx-[0.25em] font-sans text-[0.8em] font-normal text-text-dim">{p.small}</small>
                  </span>
                ))}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-[0.6em]">
              <dt>Day streak</dt>
              <dd className="font-mono text-[1.05em] text-text-bright">
                {tot.streak}
                <small className="ml-[0.4em] font-sans text-[0.8em] font-normal text-text-dim">best {tot.bestStreak}</small>
              </dd>
            </div>
          </dl>
        </div>

        <div className={`${cell} grid content-start gap-[0.6em] border-t border-surface-border sm:border-l sm:border-t-0`}>
          <p className={label}>Level</p>
          <div>
            <div className="flex items-baseline justify-between gap-[0.6em]">
              <b className="text-[1.7em] font-normal leading-none text-accent" style={big}>
                {lvl.name}
              </b>
              <span className="text-[0.85em] text-text-dim">
                {lvl.nextName ? (
                  <>
                    <b className="font-mono font-medium text-text-bright">{lvl.toNext} wpm</b> to {lvl.nextName}
                  </>
                ) : (
                  'top level'
                )}
              </span>
            </div>
            <div className="mt-[0.5em] h-[0.5em] overflow-hidden rounded-full bg-surface" role="img" aria-label={`${lvl.pct}% of the way through ${lvl.name}`}>
              <span className="block h-full rounded-full bg-accent shadow-[0_0_12px_var(--color-accent)]" style={{ width: `${lvl.pct}%` }} />
            </div>
          </div>
          <p className={`${label} mt-[0.3em]`}>Activity · last 5 weeks</p>
          <div className="grid max-w-[13em] grid-cols-7 gap-[0.2em]" role="img" aria-label={`Sessions per day over the last five weeks, ${cal.active} active days in the last 30`}>
            {WEEKDAYS.map((d, i) => (
              <span key={i} className="text-center text-[0.75em] text-text-dim">
                {d}
              </span>
            ))}
            {cal.days.map((d) =>
              d.count < 0 ? (
                <i key={d.date} className="aspect-square" />
              ) : (
                <i
                  key={d.date}
                  title={`${shortDate(d.date)}: ${d.count ? `${d.count} ${d.count === 1 ? 'session' : 'sessions'}` : 'no typing'}`}
                  className={`aspect-square rounded-[0.3em] border border-surface-border/70 ${d.today ? 'outline outline-2 outline-offset-1 outline-text-bright' : ''}`}
                  style={{ background: `color-mix(in srgb, var(--color-accent) ${HEAT_MIX[heat(d.count)]}%, var(--color-surface))` }}
                />
              ),
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-[0.4em] text-[0.78em] text-text-dim">
            <span>{cal.active} active {cal.active === 1 ? 'day' : 'days'} in the last 30</span>
            <span className="inline-flex items-center gap-[0.25em]" aria-hidden="true">
              fewer
              {HEAT_MIX.map((m) => (
                <i key={m} className="size-[0.8em] rounded-[0.2em] border border-surface-border/70" style={{ background: `color-mix(in srgb, var(--color-accent) ${m}%, var(--color-surface))` }} />
              ))}
              more
            </span>
          </div>
        </div>
      </div>

    </section>
  );
}
