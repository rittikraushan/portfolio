import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SKILL_ROW_1, SKILL_ROW_2, type SkillItem } from "../data/portfolio";
import { SkillBrandIcon } from "./BrandIcons";
import { playHoverSound } from "../utils/sound";

function SkillChip({ skill, duplicate = false }: { skill: SkillItem; duplicate?: boolean }) {
  return (
    <a
      href={skill.href}
      tabIndex={duplicate ? -1 : undefined}
      aria-hidden={duplicate || undefined}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={playHoverSound}
      className="group inline-flex shrink-0 items-center gap-2.5 py-1 text-sm font-medium text-foreground/75 transition-colors duration-200 hover:text-foreground"
    >
      <SkillBrandIcon name={skill.icon} />
      <span className="whitespace-nowrap">{skill.name}</span>
    </a>
  );
}

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function Skills() {
  const [animated, setAnimated] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(true);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { if (!ref.current || typeof IntersectionObserver === "undefined") return; const observer = new IntersectionObserver(entries => setVisible(entries.some(e => e.isIntersecting))); observer.observe(ref.current); return () => observer.disconnect(); }, []);
  // Pause offscreen motion without changing the row structure or scrollbar height.
  const marqueeEnabled = animated && !reducedMotion;
  const row1 = marqueeEnabled ? [...SKILL_ROW_1, ...SKILL_ROW_1] : SKILL_ROW_1;
  const row2 = marqueeEnabled ? [...SKILL_ROW_2, ...SKILL_ROW_2] : SKILL_ROW_2;

  return (
    <section
      ref={ref}
      id="skills"
      className="mx-auto w-full max-w-[var(--content-max-width)] px-4 pb-4 sm:px-6 sm:pb-6"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="mb-4 font-heading text-[22px] font-semibold tracking-[-0.025em] text-foreground sm:text-2xl">
          Skills &amp; Tools
        </h2>
        <div className="flex gap-3">
          <button type="button" className="mb-4 text-xs underline underline-offset-4" aria-pressed={expanded} onClick={() => { setAnimated(false); setExpanded(v => !v); }}>
            {expanded ? "Compact" : "Show all"}
          </button>
          <button type="button" className="mb-4 text-xs underline underline-offset-4 disabled:opacity-60" aria-pressed={animated && !reducedMotion} disabled={reducedMotion} title={reducedMotion ? "Reduced motion is enabled on your device" : undefined} onClick={() => { setExpanded(false); setAnimated(v => !v); }}>
            {reducedMotion ? "Motion off" : animated ? "Pause motion" : "Animate"}
          </button>
        </div>
      </div>

      <div className={`flex flex-col gap-3${visible ? "" : " skills-marquee-paused"}`}>
        {/* Row 1 -> independent hover pause */}
        <div className={marqueeEnabled ? "skills-marquee-group marquee-mask flex w-full overflow-hidden" : expanded ? "flex w-full" : "flex w-full overflow-x-auto"}>
          <div className={marqueeEnabled ? "skills-marquee-left flex w-max items-center gap-8 pr-8" : expanded ? "flex flex-wrap items-center gap-x-6 gap-y-2" : "flex w-max items-center gap-8 pr-4"}>
            {row1.map((skill, idx) => (
              <SkillChip key={`r1-${skill.name}-${idx}`} skill={skill} duplicate={idx >= SKILL_ROW_1.length} />
            ))}
          </div>
        </div>

        {/* Row 2 -> independent hover pause */}
        <div className={marqueeEnabled ? "skills-marquee-group marquee-mask flex w-full overflow-hidden" : expanded ? "flex w-full" : "flex w-full overflow-x-auto"}>
          <div className={marqueeEnabled ? "skills-marquee-right flex w-max items-center gap-8 pr-8" : expanded ? "flex flex-wrap items-center gap-x-6 gap-y-2" : "flex w-max items-center gap-8 pr-4"}>
            {row2.map((skill, idx) => (
              <SkillChip key={`r2-${skill.name}-${idx}`} skill={skill} duplicate={idx >= SKILL_ROW_2.length} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
