import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { PROFILE } from "../data/portfolio";
import { GitHubIcon } from "./BrandIcons";
import { SectionHeader } from "./SectionHeader";
import { playHoverSound } from "../utils/sound";
import { fetchGitHubContributions } from "../utils/githubContributions";

type TimeRange = "1M" | "3M" | "6M" | "1Y";

interface ContributionDay {
  date: string;
  count: number;
}

const RANGES: Array<{ id: TimeRange; days: number }> = [
  { id: "1M", days: 30 },
  { id: "3M", days: 90 },
  { id: "6M", days: 180 },
  { id: "1Y", days: 365 },
];

function formatShortDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatTooltipDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function GitHubActivity() {
  const [range, setRange] = useState<TimeRange>("1M");
  const [allDays, setAllDays] = useState<ContributionDay[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [dataStatus, setDataStatus] = useState("Updated");
  const sectionRef = useRef<HTMLElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [motionVisible, setMotionVisible] = useState(false);
  const [travelRange, setTravelRange] = useState<TimeRange | null>(null);
  const [transitionRange, setTransitionRange] = useState<TimeRange | null>(null);
  const lastTravelRange = useRef<TimeRange | null>(null);

  useEffect(() => {
    let active = true;

    const load = () => fetchGitHubContributions(PROFILE.githubUsername).then((result) => {
      if (!active) return;
      if (result?.contributions.length) {
        setAllDays(result.contributions);
        setLastUpdated(result.updatedAt);
        setDataStatus(result.source === "snapshot" ? "Saved" : result.stale ? "Cached" : "Updated");
        setStatus("ready");
      } else setStatus("unavailable");
    });
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) { observer?.disconnect(); void load(); }
    }, { rootMargin: "200px" });
    if (observer && sectionRef.current) observer.observe(sectionRef.current); else void load();
    return () => { active = false; observer?.disconnect(); };
  }, []);

  // Only animate an on-screen chart, and stop when motion is reduced or the tab is hidden.
  useEffect(() => {
    if (!chartRef.current || typeof IntersectionObserver === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const update = () => {
      const allowed = inView && !motion.matches && !document.hidden;
      setMotionVisible(allowed);
      if (!allowed) {
        setTravelRange(null);
        setTransitionRange(null);
      }
    };
    const observer = new IntersectionObserver(entries => {
      inView = entries.some(entry => entry.isIntersecting);
      update();
    });
    observer.observe(chartRef.current);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const visibleDays = useMemo(() => {
    if (allDays.length === 0) return [];
    const daysCount = RANGES.find((r) => r.id === range)?.days ?? 30;
    return allDays.slice(-daysCount);
  }, [allDays, range]);

  const stats = useMemo(() => {
    if (visibleDays.length === 0) {
      return {
        total: 0,
        today: 0,
        todayDate: "",
        peak: 0,
        peakDate: "",
        avg: "0.0",
        streak: 0,
      };
    }
    const total = visibleDays.reduce((acc, d) => acc + d.count, 0);
    const lastDay = visibleDays[visibleDays.length - 1];
    const today = lastDay?.count ?? 0;
    const todayDate = lastDay ? formatShortDate(lastDay.date) : "";

    let peakDay = visibleDays[0];
    for (const d of visibleDays) {
      if (d.count >= peakDay.count) peakDay = d;
    }

    const avg = (total / visibleDays.length).toFixed(1);

    let streak = 0;
    for (let i = visibleDays.length - 1; i >= 0; i--) {
      if (visibleDays[i].count > 0) streak++;
      else if (i === visibleDays.length - 1) continue;
      else break;
    }

    return {
      total,
      today,
      todayDate,
      peak: peakDay.count,
      peakDate: formatShortDate(peakDay.date),
      avg,
      streak,
    };
  }, [visibleDays]);

  // Exact verified SVG chart dimensions matching reference (vt=720, $u=232, wl=8, Jt=40, Wu=18, W0=24)
  const W = 720;
  const H = 232;
  const PAD_L = 8;
  const PAD_R = 40;
  const PAD_T = 18;
  const PAD_B = 24;
  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;

  const chart = useMemo(() => {
    if (visibleDays.length < 2) return null;
    const dataMax = Math.max(4, ...visibleDays.map((d) => d.count));
    const yMax = dataMax + 2;
    const yMid = Math.round(yMax / 2);

    const pts = visibleDays.map((d, i) => {
      const x = PAD_L + (i / (visibleDays.length - 1)) * innerW;
      const y = PAD_T + innerH - (d.count / yMax) * innerH;
      return { x, y, ...d };
    });

    const baselineY = PAD_T + innerH;

    // Reference colors a segment red whenever the destination day has 0 contributions
    const segments: Array<{
      active: boolean;
      linePath: string;
      areaPath: string;
    }> = [];

    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const isActive = b.count > 0;
      const linePath = `M${a.x.toFixed(1)},${a.y.toFixed(1)} L${b.x.toFixed(1)},${b.y.toFixed(1)}`;
      const areaPath = `${linePath} L${b.x.toFixed(1)},${baselineY.toFixed(1)} L${a.x.toFixed(1)},${baselineY.toFixed(1)} Z`;
      segments.push({ active: isActive, linePath, areaPath });
    }

    const yTicks = [0, yMid, yMax].map((value) => ({
      value,
      y: PAD_T + innerH - (value / yMax) * innerH,
    }));

    const xLabelCount = Math.min(5, visibleDays.length);
    const xTicks = Array.from({ length: xLabelCount }, (_, i) => {
      const idx = Math.round((i / (xLabelCount - 1)) * (pts.length - 1));
      return pts[idx];
    });

    const travelPath = pts.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");
    const travelDistance = pts.reduce((length, pt, i) => i === 0 ? 0 : length + Math.hypot(pt.x - pts[i - 1].x, pt.y - pts[i - 1].y), 0);
    // Keep the light short even when a longer date range has many steep segments.
    const travelDash = Math.min(35, 34000 / Math.max(1, travelDistance));
    return { pts, segments, yTicks, xTicks, baselineY, travelPath, travelDash };
  }, [visibleDays, innerH, innerW]);

  useEffect(() => {
    if (!chart || !motionVisible) return;
    // Once on first view, then only when the selected range changes.
    if (lastTravelRange.current !== range) {
      const frame = window.requestAnimationFrame(() => {
        lastTravelRange.current = range;
        setTravelRange(range);
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [chart, motionVisible, range]);

  const lastPoint = chart?.pts[chart.pts.length - 1] ?? null;
  const hoveredPoint = chart && hoverIdx !== null ? chart.pts[hoverIdx] ?? null : null;

  return (
    <section ref={sectionRef} id="github" className="w-full py-3 sm:py-4">
      <SectionHeader title="GitHub Activity" />

      <div className="mx-auto mt-4 flex w-full max-w-[var(--content-max-width)] flex-col gap-5 px-4 py-2 sm:mt-5 sm:px-6">
        {/* Header row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="min-w-0">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              <GitHubIcon className="size-3.5 text-foreground" />
              <span>Daily GitHub Activity · @{PROFILE.githubUsername}</span>
              <ArrowUpRight className="size-3" />
            </a>

            {status === "ready" && <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2 md:flex-nowrap">
              <span className="shrink-0 whitespace-nowrap font-heading text-2xl font-medium leading-none tracking-tight text-foreground tabular-nums sm:text-3xl">
                {stats.total.toLocaleString()} contributions
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Latest ({stats.todayDate}): {stats.today}{" "}
                {stats.today === 1 ? "contribution" : "contributions"}
              </span>
              {lastUpdated && <span className="shrink-0 whitespace-nowrap font-mono text-xs text-muted-foreground">{dataStatus} {new Date(lastUpdated).toLocaleDateString()}</span>}
            </div>}
          </div>

          {/* Timeframe tabs */}
          <div className="flex shrink-0 items-center gap-3 font-mono text-[12px]">
            {RANGES.map((r) => {
              const active = r.id === range;
              return (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    if (r.id !== range) setTransitionRange(motionVisible ? r.id : null);
                    setRange(r.id);
                    setHoverIdx(null);
                    playHoverSound();
                  }}
                  className={`cursor-pointer pb-0.5 transition-colors focus-visible:outline-none ${
                    active
                      ? "border-b-[1.5px] border-foreground font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {r.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* SVG Chart (locked to native 720px scale so lines, dots & labels match reference 1:1) */}
        <div
          ref={chartRef}
          className="relative mx-auto w-full max-w-[720px] rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          tabIndex={chart ? 0 : undefined}
          role={chart ? "group" : undefined}
          aria-label={chart ? "Daily contribution chart. Use Left and Right arrow keys to inspect days, Home and End to jump to the first and last day." : undefined}
          onFocus={() => { if (chart) setHoverIdx(prev => prev ?? chart.pts.length - 1); }}
          onBlur={() => setHoverIdx(null)}
          onKeyDown={event => {
            if (!chart || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            setHoverIdx(prev => {
              const last = chart.pts.length - 1;
              if (event.key === "Home") return 0;
              if (event.key === "End") return last;
              return Math.min(last, Math.max(0, (prev ?? last) + (event.key === "ArrowLeft" ? -1 : 1)));
            });
          }}
        >
          {chart ? (
            <>
              <span className="sr-only" role="status">
                {hoveredPoint ? `${formatTooltipDate(hoveredPoint.date)}: ${hoveredPoint.count} ${hoveredPoint.count === 1 ? "contribution" : "contributions"}` : ""}
              </span>
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="h-auto w-full overflow-visible text-foreground"
                role="img"
                aria-label={`GitHub contribution graph showing ${stats.total} contributions`}
                onMouseLeave={() => setHoverIdx(null)}
              >
              <defs>
                <linearGradient id="gh-green-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="gh-red-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* 3 clean horizontal gridlines + right-side Y labels */}
              {chart.yTicks.map((tick) => (
                <g key={tick.value}>
                  <line
                    x1={PAD_L}
                    x2={W - PAD_R}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="currentColor"
                    strokeWidth={0.6}
                    strokeOpacity={tick.value === 0 ? 0.16 : 0.07}
                  />
                  <text
                    x={W - PAD_R + 10}
                    y={tick.y + 3.5}
                    className="fill-muted-foreground font-mono text-[10px]"
                  >
                    {tick.value}
                  </text>
                </g>
              ))}

              {/* Segmented areas & thin crisp lines */}
              <g
                key={range}
                className={motionVisible && transitionRange === range ? "github-range-transition" : undefined}
                onAnimationEnd={() => setTransitionRange(null)}
              >
              {chart.segments.map((seg, i) => (
                <g key={i}>
                  <path
                    d={seg.areaPath}
                    fill={seg.active ? "url(#gh-green-grad)" : "url(#gh-red-grad)"}
                  />
                  <path
                    d={seg.linePath}
                    fill="none"
                    stroke={seg.active ? "#10b981" : "#ef4444"}
                    strokeWidth={1.35}
                    strokeLinecap="round"
                  />
                </g>
              ))}

              {/* Daily dots (shown cleanly on 1M/3M just like reference) */}
              {range !== "1Y" &&
                chart.pts.map((pt) => (
                  <circle
                    key={`dot-${pt.date}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={range === "1M" ? 2.1 : 1.5}
                    fill={pt.count > 0 ? "#10b981" : "#ef4444"}
                  />
                ))}
              </g>

              {/* A brief highlight follows the exact plotted line, never changing the data. */}
              {motionVisible && travelRange === range && (
                <g key={`travel-${range}`} className="github-travel-light pointer-events-none" aria-hidden="true">
                  <path
                    d={chart.travelPath}
                    pathLength={1000}
                    strokeDasharray={`${chart.travelDash} 1000`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={5}
                    strokeOpacity={0.14}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={chart.travelPath}
                    pathLength={1000}
                    strokeDasharray={`${chart.travelDash} 1000`}
                    fill="none"
                    stroke="#f0fdf4"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    onAnimationEnd={() => setTravelRange(null)}
                  />
                </g>
              )}

              {/* X-axis date ticks (anchored cleanly so first/last labels never clip) */}
              {chart.xTicks.map((pt, idx) => (
                <text
                  key={pt.date}
                  x={pt.x}
                  y={H - 4}
                  textAnchor={
                    idx === 0
                      ? "start"
                      : idx === chart.xTicks.length - 1
                      ? "end"
                      : "middle"
                  }
                  className="fill-muted-foreground font-mono text-[10px]"
                >
                  {formatShortDate(pt.date)}
                </text>
              ))}

              {/* Right-side compact value callout next to latest point (idle state) */}
              {lastPoint && !hoveredPoint && (
                <g>
                  <circle
                    cx={lastPoint.x}
                    cy={lastPoint.y}
                    r={5}
                    fill={lastPoint.count > 0 ? "#10b981" : "#ef4444"}
                    fillOpacity={0.22}
                  />
                  <circle
                    cx={lastPoint.x}
                    cy={lastPoint.y}
                    r={2.8}
                    fill={lastPoint.count > 0 ? "#10b981" : "#ef4444"}
                  />
                  <g
                    transform={`translate(${lastPoint.x + 8}, ${
                      lastPoint.y - 10
                    })`}
                  >
                    <rect
                      width="30"
                      height="20"
                      rx="4"
                      fill={lastPoint.count > 0 ? "#10b981" : "#ef4444"}
                    />
                    <text
                      x="15"
                      y="13.5"
                      textAnchor="middle"
                      className="fill-white font-mono text-[10.5px] font-semibold"
                    >
                      {lastPoint.count}
                    </text>
                  </g>
                </g>
              )}

              {/* Hover crosshair line + active point (only when actively hovering) */}
              {hoveredPoint && (
                <g className="pointer-events-none">
                  <line
                    x1={hoveredPoint.x}
                    x2={hoveredPoint.x}
                    y1={PAD_T}
                    y2={chart.baselineY}
                    stroke={hoveredPoint.count > 0 ? "#10b981" : "#ef4444"}
                    strokeWidth={1}
                    strokeDasharray="3 3"
                    strokeOpacity={0.45}
                  />
                  <circle
                    cx={hoveredPoint.x}
                    cy={hoveredPoint.y}
                    r={4}
                    fill={hoveredPoint.count > 0 ? "#10b981" : "#ef4444"}
                    stroke="var(--background)"
                    strokeWidth={2}
                  />
                </g>
              )}

              {/* Transparent hover hit-zones (crosshair '+' cursor strictly on graph area) */}
              {chart.pts.map((pt, i) => {
                const stepW = innerW / Math.max(1, chart.pts.length - 1);
                return (
                  <rect
                    key={pt.date}
                    x={pt.x - stepW / 2}
                    y={PAD_T}
                    width={stepW}
                    height={innerH}
                    fill="transparent"
                    className="cursor-crosshair"
                    onMouseEnter={() => {
                      if (hoverIdx !== i) {
                        setHoverIdx(i);
                        playHoverSound();
                      }
                    }}
                  />
                );
              })}
            </svg>

            {/* Reference-style floating tooltip card (GPU-smooth, zero lag) */}
            {hoveredPoint && (() => {
              const xPct = (hoveredPoint.x / W) * 100;
              const yPct = (hoveredPoint.y / H) * 100;
              const flipLeft = xPct > 68;
              return (
                <div
                  className="pointer-events-none absolute z-20 rounded-xl border border-border/80 bg-background/95 px-3 py-2 shadow-[0_4px_16px_rgba(0,0,0,0.08)] backdrop-blur-sm transition-[left,top,opacity] duration-100 ease-out dark:shadow-[0_4px_20px_rgba(0,0,0,0.45)]"
                  style={{
                    left: `${xPct}%`,
                    top: `${Math.max(0, yPct - 4)}%`,
                    transform: flipLeft
                      ? "translate(calc(-100% - 10px), -100%)"
                      : "translate(10px, -100%)",
                  }}
                >
                  <div className="flex items-center gap-2 whitespace-nowrap font-mono text-[13px] font-medium leading-tight text-foreground">
                    <span
                      className={`size-2 shrink-0 rounded-full ${
                        hoveredPoint.count > 0 ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    <span>
                      {hoveredPoint.count}{" "}
                      {hoveredPoint.count === 1 ? "contribution" : "contributions"}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-nowrap font-mono text-[11px] leading-tight text-muted-foreground">
                    {formatTooltipDate(hoveredPoint.date)}
                  </p>
                </div>
              );
            })()}
          </>
          ) : (
            <div className="flex h-[200px] items-center justify-center rounded-lg border border-border/70 font-mono text-xs text-muted-foreground">
              <span role="status">{status === "unavailable" ? "GitHub activity is currently unavailable. Visit GitHub for current activity." : "Loading contribution activity..."}</span>
            </div>
          )}
        </div>

        {status === "ready" && <>
        {/* Legend row */}
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-500" />
              Active day (contributions &gt; 0)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-red-500" />
              Inactive day (0 contributions)
            </span>
          </div>
          <span>Hover or choose a date to inspect</span>
        </div>

        {/* 4 borderless open-whitespace stat cells inset slightly inside divider */}
        <div className="grid grid-cols-2 gap-6 px-2 pt-1 sm:grid-cols-4 sm:gap-4 sm:px-3">
          <div>
            <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
              Today ({stats.todayDate})
            </p>
            <p className="mt-1 font-mono text-[13px] text-muted-foreground">
              <span className="font-semibold text-foreground">{stats.today}</span>{" "}
              {stats.today === 1 ? "contribution" : "contributions"}
            </p>
          </div>

          <div>
            <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
              Peak Day ({range})
            </p>
            <p className="mt-1 font-mono text-[13px] text-muted-foreground">
              <span className="font-semibold text-foreground">{stats.peak}</span>{" "}
              ({stats.peakDate})
            </p>
          </div>

          <div>
            <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
              Daily Avg
            </p>
            <p className="mt-1 font-mono text-[13px] text-muted-foreground">
              <span className="font-semibold text-foreground">{stats.avg}</span>{" "}
              / day
            </p>
          </div>

          <div>
            <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
              Streak
            </p>
            <p className="mt-1 font-mono text-[13px] text-muted-foreground">
              <span className="font-semibold text-foreground">
                {stats.streak}
              </span>{" "}
              {stats.streak === 1 ? "day" : "days"}
            </p>
          </div>
        </div>
        </>}
      </div>
    </section>
  );
}
