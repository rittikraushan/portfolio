import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { PROJECTS } from "../data/portfolio";
import { SectionHeader } from "./SectionHeader";
import { playHoverSound } from "../utils/sound";

interface ProjectsProps {
  selectedIdx: number;
  onSelectProject: (idx: number) => void;
  onViewAll?: () => void;
}

export function Projects({
  selectedIdx,
  onSelectProject,
  onViewAll,
}: ProjectsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [animateFlow, setAnimateFlow] = useState(false);
  useEffect(() => { if (!sectionRef.current || typeof IntersectionObserver === "undefined") return; const motion = window.matchMedia("(prefers-reduced-motion: reduce)"); let visible = false; const update = () => setAnimateFlow(visible && !motion.matches && !document.hidden); const observer = new IntersectionObserver(entries => { visible = entries.some(e => e.isIntersecting); update(); }); observer.observe(sectionRef.current); motion.addEventListener("change", update); document.addEventListener("visibilitychange", update); return () => { observer.disconnect(); motion.removeEventListener("change", update); document.removeEventListener("visibilitychange", update); }; }, []);
  const active = PROJECTS[selectedIdx] ?? PROJECTS[0];

  const selectProject = (idx: number) => {
    onSelectProject(idx);
    playHoverSound();
  };

  return (
    <section ref={sectionRef} id="projects" className="w-full py-3 sm:py-4">
      <SectionHeader title="Projects" />

      <div className="mx-auto mt-4 w-full max-w-[var(--content-max-width)] px-4 sm:mt-5 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.45fr] lg:items-start">
          {/* Left numbered master list */}
          <div className="divide-y divide-border/60">
            {PROJECTS.map((project, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={project.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => selectProject(idx)}
                  onMouseEnter={() => {
                    if (selectedIdx !== idx) selectProject(idx);
                  }}
                  className={`group flex w-full cursor-pointer items-center justify-between gap-3 py-3.5 text-left transition-all duration-150 ${
                    isSelected
                      ? "opacity-100"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <div className="flex min-w-0 items-baseline gap-3">
                    <span
                      className={`font-mono text-xs tabular-nums transition-colors ${
                        isSelected
                          ? "font-medium text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {project.index}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-heading text-sm font-medium tracking-tight text-foreground sm:text-[15px]">
                        {project.title}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                        {project.category}
                      </p>
                    </div>
                  </div>

                  <ChevronRight
                    className={`size-3.5 shrink-0 transition-all duration-200 ${
                      isSelected
                        ? "translate-x-0 text-foreground opacity-100"
                        : "-translate-x-1 text-muted-foreground opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right detail pane */}
          <div
            key={active.id}
            className="role-enter flex flex-col justify-between lg:pl-4"
          >
            <div>
              {/* Header row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  {active.logo && (
                    <span className="size-7 shrink-0 overflow-hidden rounded-lg ring-1 ring-border/70 sm:size-8">
                      <img
                        src={active.logo}
                        alt=""
                        width={32}
                        height={32}
                        aria-hidden="true"
                        className="size-full object-cover"
                      />
                    </span>
                  )}
                  <h3 className="font-heading truncate text-lg font-semibold tracking-[-0.025em] text-foreground sm:text-xl">
                    {active.title}
                  </h3>
                </div>
                <span className="shrink-0 font-mono text-[11.5px] text-muted-foreground">
                  {active.year} · {active.status}
                </span>
              </div>

              {/* 4-node architecture flow diagram (exact verified reference dual-line + animated beam) */}
              <div className="relative mt-5 py-3">
                <svg
                  viewBox="0 0 440 44"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 h-11 w-full -translate-y-1/2 select-none"
                >
                  <defs>
                    <linearGradient
                      id="flow-beam-1"
                      gradientUnits="userSpaceOnUse"
                      x1="-120"
                      y1="0"
                      x2="0"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                      <stop offset="50%" stopColor="currentColor" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                      {animateFlow && <animate
                        attributeName="x1"
                        from="-120"
                        to="440"
                        dur="2.4s"
                        repeatCount="2"
                      />}
                      {animateFlow && <animate
                        attributeName="x2"
                        from="0"
                        to="560"
                        dur="2.4s"
                        repeatCount="2"
                      />}
                    </linearGradient>
                  </defs>
                  {/* Base straight line (darker bottom) */}
                  <path
                    d="M 40 22 L 400 22"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity={0.14}
                    strokeWidth={1.25}
                  />
                  {/* Base curved arc (lighter upper) */}
                  <path
                    d="M 40 22 Q 220 4 400 22"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity={0.07}
                    strokeWidth={1}
                  />
                  {/* Animated sweeping beam on straight line */}
                  <path
                    d="M 40 22 L 400 22"
                    fill="none"
                    stroke="url(#flow-beam-1)"
                    strokeWidth={2}
                    strokeLinecap="round"
                    className="text-foreground"
                  />
                  {/* Animated sweeping beam on curved arc */}
                  <path
                    d="M 40 22 Q 220 4 400 22"
                    fill="none"
                    stroke="url(#flow-beam-1)"
                    strokeWidth={1.25}
                    strokeLinecap="round"
                    className="text-foreground/60"
                  />
                </svg>

                <div className="relative z-10 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                  {active.nodes.map((node, i) => (
                    <div
                      key={`${active.id}-${node.label}`}
                      style={{ animationDelay: `${i * 0.48}s` }}
                      className={`${animateFlow ? "flow-node-pulse" : ""} flex flex-col items-center rounded-lg border border-border bg-background px-2 py-2 text-center shadow-2xs dark:bg-zinc-950`}
                    >
                      <span className="w-full truncate font-mono text-[8.5px] tracking-wider text-muted-foreground uppercase">
                        {node.label}
                      </span>
                      <span className="mt-0.5 w-full truncate font-mono text-[11px] font-medium text-foreground">
                        {node.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hanging crisp CSS dash bullets (exact reference match) */}
              <ul className="mt-5 space-y-2.5">
                {active.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-[13px] leading-relaxed text-muted-foreground"
                  >
                    <span
                      className="mt-2.5 h-px w-2.5 shrink-0 bg-muted-foreground/50"
                      aria-hidden="true"
                    />
                    <span>{bullet.replace(/^—\s*/, "")}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer row (top border above tech stack, no underline on links) */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-4 font-mono text-[11px] sm:flex-nowrap">
              <span className="min-w-0 truncate tracking-tight text-muted-foreground">
                {active.stack}
              </span>
              <div className="flex shrink-0 items-center gap-3.5">
                {active.sourceUrl && <a
                  href={active.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-foreground transition-opacity hover:opacity-70"
                >
                  Source
                  <ArrowUpRight className="size-3.5" />
                </a>}
                {active.liveUrl && (
                  <a
                    href={active.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-foreground transition-opacity hover:opacity-70"
                  >
                    View Project
                    <ArrowUpRight className="size-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Centered tactile View All button (opens /projects page) */}
        <div className="mt-7 flex justify-center">
          <a
            href="/projects"
            onClick={(e) => { if (onViewAll && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) { e.preventDefault(); onViewAll(); } }}
            className="group relative inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-3.5 text-xs font-medium text-white ring-2 ring-zinc-900/10 ring-offset-2 transition-[background-color] hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-100/20 dark:ring-offset-black dark:hover:bg-zinc-200"
          >
            <span>View All</span>
            <span className="relative h-4 w-4 overflow-hidden">
              <ArrowUpRight className="cta-icon size-4" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
