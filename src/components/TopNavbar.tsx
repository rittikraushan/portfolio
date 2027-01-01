import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Award,
  Briefcase,
  FolderGit2,
  Home,
  Moon,
  Sun,
} from "lucide-react";
import { GitHubIcon } from "./BrandIcons";
import { playHoverSound, setHoverSoundEnabled } from "../utils/sound";

interface TopNavbarProps {
  headerRef: React.RefObject<HTMLElement | null>;
  scrollingTarget: string | null;
  isDark: boolean;
  onToggleTheme: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  currentPath: string;
  onNavigate: (path: string, sectionId?: string) => void;
}

const NAV_ITEMS = [
  { id: "home", label: "Home", href: "/", icon: "home" },
  { id: "experience", label: "Experience", href: "/#experience", icon: "experience" },
  { id: "certificates", label: "Certificates", href: "/#certificates", icon: "certificates" },
  { id: "projects", label: "Projects", href: "/#projects", icon: "projects" },
  { id: "github", label: "GitHub", href: "/#github", icon: "github" },
] as const;

// Dual-edge spring tuning:
// Leading edge zips fast (tiny crisp overshoot, no wobble);
// Trailing edge lags behind so the pill stretches wider mid-flight like liquid/jelly.
const LEAD_STIFFNESS = 420;
const LEAD_DAMPING = 32;
const TRAIL_STIFFNESS = 175;
const TRAIL_DAMPING = 22;

function NavIcon({ icon, className }: { icon: string; className?: string }) {
  switch (icon) {
    case "home":
      return <Home className={className} />;
    case "experience":
      return <Briefcase className={className} />;
    case "certificates":
      return <Award className={className} />;
    case "projects":
      return <FolderGit2 className={className} />;
    default:
      return <GitHubIcon className={className} />;
  }
}

export function TopNavbar({
  headerRef,
  scrollingTarget,
  isDark,
  onToggleTheme,
  currentPath,
  onNavigate,
}: TopNavbarProps) {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [scrollActiveId, setScrollActiveId] = useState<string>("home");
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const mobileNavRef = useRef<HTMLElement | null>(null);

  // Live continuous spring state (mutated inside rAF for 60fps zero-re-render motion)
  const springRef = useRef({
    initialized: false,
    left: 0,
    right: 0,
    vLeft: 0,
    vRight: 0,
    targetLeft: 0,
    targetRight: 0,
    dir: "right" as "left" | "right",
    rafId: null as number | null,
    lastTime: 0,
  });

  const cleanPath =
    currentPath.length > 1 ? currentPath.replace(/\/+$/, "") : currentPath;

  const activeId =
    cleanPath === "/experience" || cleanPath === "/open-source"
      ? "experience"
      : cleanPath === "/certificates"
        ? "certificates"
        : cleanPath === "/projects"
          ? "projects"
          : cleanPath === "/"
            ? scrollingTarget ?? scrollActiveId
            : "";

  const visualActiveId = focusedId ?? activeId;

  const applyPillClip = useCallback((left: number, right: number) => {
    const pill = pillRef.current;
    const nav = navRef.current;
    if (!pill || !nav) return;
    const maxW = nav.clientWidth;
    const clampedLeft = Math.max(0, Math.min(left, maxW));
    const clampedRight = Math.max(clampedLeft, Math.min(right, maxW));
    const insetRight = Math.max(0, maxW - clampedRight);
    nav.classList.add("nav-pill-ready");
    pill.style.opacity = "1";
    pill.style.clipPath = `inset(0px ${insetRight.toFixed(2)}px 0px ${clampedLeft.toFixed(2)}px round 9999px)`;
  }, []);

  const stopSpring = useCallback(() => {
    const s = springRef.current;
    if (s.rafId !== null) {
      window.cancelAnimationFrame(s.rafId);
      s.rafId = null;
    }
  }, []);

  const startSpringTo = useCallback(
    (targetLeft: number, targetRight: number, immediate = false) => {
      const s = springRef.current;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      s.targetLeft = targetLeft;
      s.targetRight = targetRight;

      if (!s.initialized || reducedMotion || immediate) {
        stopSpring();
        s.initialized = true;
        s.left = targetLeft;
        s.right = targetRight;
        s.vLeft = 0;
        s.vRight = 0;
        applyPillClip(s.left, s.right);
        return;
      }

      // Direction flips which edge leads vs trails based on live current center
      const currentCenter = (s.left + s.right) / 2;
      const targetCenter = (targetLeft + targetRight) / 2;
      s.dir = targetCenter >= currentCenter ? "right" : "left";

      // If already animating, keep current position & velocities — seamless redirect!
      if (s.rafId !== null) return;

      s.lastTime = performance.now();

      const tick = (now: number) => {
        const dt = Math.min((now - s.lastTime) / 1000, 0.032); // clamp frame delta
        s.lastTime = now;

        const leftIsLead = s.dir === "left";
        const kLeft = leftIsLead ? LEAD_STIFFNESS : TRAIL_STIFFNESS;
        const dLeft = leftIsLead ? LEAD_DAMPING : TRAIL_DAMPING;
        const kRight = leftIsLead ? TRAIL_STIFFNESS : LEAD_STIFFNESS;
        const dRight = leftIsLead ? TRAIL_DAMPING : LEAD_DAMPING;

        // Semi-implicit Euler spring integration (stable, crisp overshoot, zero wobble)
        const aLeft = -kLeft * (s.left - s.targetLeft) - dLeft * s.vLeft;
        const aRight = -kRight * (s.right - s.targetRight) - dRight * s.vRight;

        s.vLeft += aLeft * dt;
        s.vRight += aRight * dt;
        s.left += s.vLeft * dt;
        s.right += s.vRight * dt;

        // Guarantee pill never inverts width mid-flight
        if (s.right < s.left + 8) {
          const mid = (s.left + s.right) / 2;
          s.left = mid - 4;
          s.right = mid + 4;
        }

        const settled =
          Math.abs(s.left - s.targetLeft) < 0.15 &&
          Math.abs(s.right - s.targetRight) < 0.15 &&
          Math.abs(s.vLeft) < 0.8 &&
          Math.abs(s.vRight) < 0.8;

        if (settled) {
          s.left = s.targetLeft;
          s.right = s.targetRight;
          s.vLeft = 0;
          s.vRight = 0;
          s.rafId = null;
          applyPillClip(s.left, s.right);
          return;
        }

        applyPillClip(s.left, s.right);
        s.rafId = window.requestAnimationFrame(tick);
      };

      s.rafId = window.requestAnimationFrame(tick);
    },
    [applyPillClip, stopSpring]
  );

  useLayoutEffect(() => {
    if (cleanPath !== "/" || scrollingTarget) return;
    const sectionIds = ["experience", "certificates", "projects", "github"];

    const onScroll = () => {
      const threshold = (headerRef.current?.getBoundingClientRect().bottom ?? 0) + 24;
      let current = "home";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) {
          current = id;
        }
      }
      setScrollActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [cleanPath, headerRef, scrollingTarget]);

  useLayoutEffect(() => {
    const nav = mobileNavRef.current;
    const link = nav?.querySelector<HTMLAnchorElement>("[aria-current='location']");
    if (!nav || !link || !nav.clientWidth) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    // Reveal the active mobile tab horizontally without moving the page vertically.
    if (linkRect.left < navRect.left) nav.scrollLeft += linkRect.left - navRect.left - 8;
    else if (linkRect.right > navRect.right) nav.scrollLeft += linkRect.right - navRect.right + 8;
  }, [activeId]);

  useEffect(() => {
    return () => {
      stopSpring();
    };
  }, [stopSpring]);

  useLayoutEffect(() => {
    const measureAndMove = (immediate = false) => {
      const btn = visualActiveId ? tabRefs.current[visualActiveId] : null;
      const pill = pillRef.current;
      if (!btn || !pill) {
        if (pill) pill.style.opacity = "0";
        return;
      }
      startSpringTo(btn.offsetLeft, btn.offsetLeft + btn.offsetWidth, immediate);
    };

    measureAndMove(false);
    const onResize = () => measureAndMove(true);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [visualActiveId, startSpringTo]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    handleClick(id);
  };

  const handleClick = (id: string) => {
    setFocusedId(null);
    setScrollActiveId(id);
    onNavigate("/", id === "home" ? undefined : id);
  };

  const handleNavKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const idx = NAV_ITEMS.findIndex((i) => i.id === visualActiveId);
    let nextIdx = -1;
    if (e.key === "ArrowRight") {
      nextIdx = (idx + 1) % NAV_ITEMS.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = NAV_ITEMS.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    const nextItem = NAV_ITEMS[nextIdx];
    setFocusedId(nextItem.id);
    tabRefs.current[nextItem.id]?.focus({ preventScroll: true });
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[60rem] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Minimal brand monogram keycap */}
        <a
          href="/"
          onClick={(e) => {
            playHoverSound();
            handleLinkClick(e, "home");
          }}
          aria-label="RR — Go to home"
          className="flex h-7 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-[13px] font-bold tracking-wider text-foreground shadow-card transition-all duration-100 ease-out select-none hover:bg-muted/70 active:translate-y-[2px] active:scale-[0.95] active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.18)] dark:active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]"
          style={{ fontFamily: "'Doto', monospace" }}
        >
          RR
        </a>

        {/* Center: Desktop pill links with 60fps dual-edge spring liquid glide */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          onKeyDown={handleNavKeyDown}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setFocusedId(null);
            }
          }}
          className="relative hidden items-center gap-0.5 rounded-full border border-border/80 bg-card/90 p-1 shadow-card md:flex"
        >
          <span
            ref={pillRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1 right-0 bottom-1 left-0 rounded-full bg-zinc-900 opacity-0 shadow-xs will-change-[clip-path] dark:bg-zinc-100"
          />

          {NAV_ITEMS.map((item) => {
            const isVisualActive = visualActiveId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={activeId === item.id ? "location" : undefined}
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                onClick={(e) => handleLinkClick(e, item.id)}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible")) {
                    setFocusedId(item.id);
                  }
                }}
                className={`relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-250 ease-out focus-visible:outline-none active:scale-[0.96] ${
                  isVisualActive
                    ? "nav-static-active text-white dark:text-zinc-900"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <NavIcon icon={item.icon} className="size-3.5" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right: Theme control */}
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" title="Toggle interface sounds" aria-label="Interface sounds" aria-pressed={soundEnabled} onClick={() => { setHoverSoundEnabled(!soundEnabled); setSoundEnabled(!soundEnabled); }} className="rounded-md border border-border px-2 py-1 text-xs">{soundEnabled ? "Sound on" : "Sound off"}</button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark theme"
            aria-pressed={isDark}
            className="relative inline-flex h-7 w-10 cursor-pointer items-center justify-center rounded-md bg-zinc-900 text-white shadow-[0_1px_0_0_rgba(255,255,255,0.2),0_2px_4px_0_rgba(0,0,0,0.08)] ring-2 ring-zinc-900/10 ring-offset-2 transition-[background-color] hover:bg-zinc-800 focus-visible:outline-none active:scale-[0.96] dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-100/20 dark:ring-offset-black dark:hover:bg-zinc-200"
          >
            <span className="relative flex size-3.5 items-center justify-center">
              <Sun
                className={`absolute size-3.5 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                  isDark
                    ? "scale-100 rotate-0 opacity-100"
                    : "scale-0 -rotate-90 opacity-0"
                }`}
              />
              <Moon
                className={`absolute size-3.5 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                  isDark
                    ? "scale-0 rotate-90 opacity-0"
                    : "scale-100 rotate-0 opacity-100"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile horizontal nav row (stays at the top!) */}
      <nav
        ref={mobileNavRef}
        aria-label="Mobile navigation"
        className="flex items-center gap-1 overflow-x-auto overscroll-x-contain border-t border-border/60 px-4 py-1.5 [scrollbar-width:thin] md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              aria-current={isActive ? "location" : undefined}
              onClick={(e) => handleLinkClick(e, item.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full min-h-9 px-3 py-1 text-[12px] font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
            >
              <NavIcon icon={item.icon} className="size-3" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>
    </header>
  );
}
