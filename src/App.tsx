import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { TopNavbar } from "./components/TopNavbar";
import { Hero } from "./components/Hero";
import { Skills } from "./components/Skills";
import { SectionHeader } from "./components/SectionHeader";
import { AccordionList } from "./components/AccordionList";
import { Projects } from "./components/Projects";
import { GitHubActivity } from "./components/GitHubActivity";
import { Footer, QuoteSection } from "./components/QuoteFooter";
import { CatPet } from "./components/CatPet";
import { CERTIFICATIONS, EXPERIENCE } from "./data/portfolio";
import { useRouteSeo } from "./utils/seo";
import { sectionScrollDuration, sectionScrollPosition } from "./utils/sectionScroll";
import {
  SPLASH_DROPLETS,
  buildSplashBlobPath,
  computeDropletState,
} from "./utils/themePaintSplash";

type RoutePages = {
  CertificatesPage: React.ComponentType<React.ComponentProps<typeof import("./components/CertificatesPage").CertificatesPage>>;
  ExperiencePage: React.ComponentType<React.ComponentProps<typeof import("./components/ExperiencePage").ExperiencePage>>;
  ProjectsPage: React.ComponentType<React.ComponentProps<typeof import("./components/ProjectsPage").ProjectsPage>>;
  OpenSourcePage: React.ComponentType<React.ComponentProps<typeof import("./components/OpenSourcePage").OpenSourcePage>>;
  NotFoundPage: React.ComponentType<React.ComponentProps<typeof import("./components/NotFoundPage").NotFoundPage>>;
};

const HOME_ANCHORS = new Set(["home", "experience", "certificates", "projects", "github", "skills"]);

function getHomeAnchor(path: string, hash: string) {
  const id = hash.slice(1);
  return path === "/" && HOME_ANCHORS.has(id) ? id : undefined;
}

type ScrollRequest = { path: string; sectionId?: string; animate?: boolean };

export function App({ initialPath, pages: Pages }: { initialPath?: string; pages: RoutePages }) {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => { const frame = requestAnimationFrame(() => setIsDark(document.documentElement.classList.contains("dark"))); return () => cancelAnimationFrame(frame); }, []);
  const [pathname, setPathname] = useState<string>(() =>
    initialPath ?? (typeof window !== "undefined" ? window.location.pathname : "/")
  );
  const [selectedProjectIdx, setSelectedProjectIdx] = useState(0);
  const [scrollingTarget, setScrollingTarget] = useState<string | null>(null);
  const [scrollRequest, setScrollRequest] = useState<ScrollRequest | null>(() => {
    if (typeof window === "undefined") return null;
    const sectionId = getHomeAnchor(window.location.pathname, window.location.hash);
    return sectionId ? { path: window.location.pathname, sectionId } : null;
  });
  const headerRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const splashBusyRef = useRef(false);
  const themeTransitionRef = useRef<{ skipTransition: () => void } | null>(null);
  const splashPathRef = useRef<SVGPathElement | null>(null);
  const dropletRefs = useRef<Array<SVGCircleElement | null>>([]);

  const navigate = useCallback((nextPath: string, sectionId?: string) => {
    // A navigation click takes precedence over the theme's temporary snapshot.
    themeTransitionRef.current?.skipTransition();
    const hash = sectionId ? `#${sectionId}` : "";
    if (window.location.pathname + window.location.hash !== nextPath + hash) {
      window.history.pushState({}, "", nextPath + hash);
      setPathname(nextPath);
    }
    setScrollRequest({ path: nextPath, sectionId, animate: nextPath === "/" });
  }, []);

  useEffect(() => {
    const onLocationChange = () => {
      const path = window.location.pathname;
      const sectionId = getHomeAnchor(path, window.location.hash);
      setPathname(path);
      // Keep the browser's normal scroll restoration for entries without a section.
      setScrollRequest(sectionId ? { path, sectionId } : null);
    };
    window.addEventListener("popstate", onLocationChange);
    window.addEventListener("hashchange", onLocationChange);
    return () => {
      window.removeEventListener("popstate", onLocationChange);
      window.removeEventListener("hashchange", onLocationChange);
    };
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const measure = () => {
      if (headerRef.current) root.style.setProperty("--site-header-height", `${headerRef.current.getBoundingClientRect().height}px`);
      if (footerRef.current) root.style.setProperty("--site-footer-height", `${footerRef.current.getBoundingClientRect().height}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (headerRef.current) observer.observe(headerRef.current);
    if (footerRef.current) observer.observe(footerRef.current);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      root.style.removeProperty("--site-header-height");
      root.style.removeProperty("--site-footer-height");
    };
  }, []);

  useLayoutEffect(() => {
    if (!scrollRequest || scrollRequest.path !== pathname) return;
    const { sectionId } = scrollRequest;
    const target = sectionId && sectionId !== "home" ? document.getElementById(sectionId) : null;
    if (sectionId && sectionId !== "home" && !target) return;

    // Animate against live layout instead of a fixed destination that can go stale.
    // After settling, keep the anchor aligned through reflows until the visitor interacts.
    let frame = 0;
    let active = true;
    let animating = false;
    const destination = () => {
      if (!target) return 0;
      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      return Math.min(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), Math.max(0, top));
    };
    const align = () => {
      if (!active) return;
      const top = destination();
      if (Math.abs(window.scrollY - top) > 1) {
        window.scrollTo({ top, behavior: "instant" });
      }
    };
    const scheduleAlign = () => {
      if (!active || animating || frame) return;
      frame = requestAnimationFrame(() => { frame = 0; align(); });
    };
    const observer = new ResizeObserver(scheduleAlign);
    if (target) {
      if (headerRef.current) observer.observe(headerRef.current);
      if (footerRef.current) observer.observe(footerRef.current);
      if (mainRef.current) {
        observer.observe(mainRef.current);
        for (const section of mainRef.current.querySelectorAll("section")) observer.observe(section);
      }
    }
    const release = () => {
      if (!active) return;
      active = false;
      if (animating) setScrollingTarget(null);
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", scheduleAlign);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
      window.removeEventListener("pointerdown", release);
      window.removeEventListener("keydown", release);
    };
    window.addEventListener("resize", scheduleAlign);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    window.addEventListener("pointerdown", release, { passive: true });
    window.addEventListener("keydown", release);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = window.scrollY;
    const distance = destination() - start;
    if (scrollRequest.animate && !motion.matches && Math.abs(distance) > 1) {
      animating = true;
      setScrollingTarget(sectionId ?? "home");
      const duration = sectionScrollDuration(distance);
      const startedAt = performance.now();
      const tick = (now: number) => {
        if (!active) return;
        const progress = motion.matches ? 1 : Math.min(1, (now - startedAt) / duration);
        window.scrollTo({ top: sectionScrollPosition(start, destination(), progress), behavior: "instant" });
        if (progress < 1) {
          frame = requestAnimationFrame(tick);
        } else {
          frame = 0;
          animating = false;
          setScrollingTarget(null);
          if (target) scheduleAlign();
          else release();
        }
      };
      frame = requestAnimationFrame(tick);
    } else {
      align();
      if (target) scheduleAlign();
      else release();
    }
    if (target) void document.fonts.ready.then(scheduleAlign);
    return release;
  }, [pathname, scrollRequest]);

  const applyTheme = useCallback((nextDark: boolean) => {
    document.documentElement.classList.toggle("dark", nextDark);
    document.documentElement.classList.toggle("light", !nextDark);
    document.documentElement.style.colorScheme = nextDark ? "dark" : "light";
    try { localStorage.setItem("theme", nextDark ? "dark" : "light"); } catch { /* storage unavailable */ }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", nextDark ? "#000000" : "#ffffff");
    setIsDark(nextDark);
  }, []);

  const toggleTheme = useCallback(
    (e?: React.MouseEvent<HTMLButtonElement>) => {
      if (splashBusyRef.current) return;

      const nextDark = !isDark;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
            skipTransition: () => void;
        };
      };

      if (reducedMotion || typeof doc.startViewTransition !== "function") {
        applyTheme(nextDark);
        return;
      }

      // Compute burst origin from the clicked toggle button's exact center
      const rect = e?.currentTarget?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
      const cy = rect ? rect.top + rect.height / 2 : 24;
      const maxRadius = Math.hypot(
        Math.max(cx, window.innerWidth - cx),
        Math.max(cy, window.innerHeight - cy)
      );

      splashBusyRef.current = true;
      document.documentElement.classList.add("theme-splash-active");

      // Prime frame 0 at the button center before View Transition captures
      if (splashPathRef.current) {
        splashPathRef.current.setAttribute(
          "d",
          buildSplashBlobPath(cx, cy, maxRadius, 0)
        );
      }
      dropletRefs.current.forEach((el) => el?.setAttribute("r", "0"));

      const transition = doc.startViewTransition(() => applyTheme(nextDark));
      themeTransitionRef.current = transition;
      let rafId = 0;

      // Cancel the visual snapshot before a new interaction, so rapid navigation
      // does not have to wait for the theme animation to finish.
      const interruptTransition = () => transition.skipTransition();
      const onPointerMove = (event: PointerEvent) => {
        if (!rect || event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) {
          interruptTransition();
        }
      };
      window.addEventListener("pointermove", onPointerMove, { capture: true, passive: true });
      window.addEventListener("pointerdown", interruptTransition, { capture: true, passive: true });
      window.addEventListener("keydown", interruptTransition, true);

      transition.ready
        .then(() => {
          const duration = 800; // ms (within 700-900ms)
          const start = performance.now();

          const animate = (now: number) => {
            const rawT = Math.min(1, (now - start) / duration);
            if (splashPathRef.current) {
              splashPathRef.current.setAttribute(
                "d",
                buildSplashBlobPath(cx, cy, maxRadius, rawT)
              );
            }
            SPLASH_DROPLETS.forEach((spec, idx) => {
              const circle = dropletRefs.current[idx];
              if (!circle) return;
              const d = computeDropletState(cx, cy, maxRadius, rawT, spec);
              circle.setAttribute("cx", d.x.toFixed(1));
              circle.setAttribute("cy", d.y.toFixed(1));
              circle.setAttribute("r", d.r.toFixed(1));
            });

            if (rawT < 1) {
              rafId = window.requestAnimationFrame(animate);
            }
          };

          rafId = window.requestAnimationFrame(animate);
        })
        .catch(() => {
          // ignore transition abort errors
        });

      transition.finished.finally(() => {
        if (rafId) window.cancelAnimationFrame(rafId);
        window.removeEventListener("pointermove", onPointerMove, true);
        window.removeEventListener("pointerdown", interruptTransition, true);
        window.removeEventListener("keydown", interruptTransition, true);
        document.documentElement.classList.remove("theme-splash-active");
        themeTransitionRef.current = null;
        splashBusyRef.current = false;
      });
    },
    [applyTheme, isDark]
  );

  const cleanPath =
    pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  useRouteSeo(cleanPath);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <TopNavbar
        headerRef={headerRef}
        scrollingTarget={scrollingTarget}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        currentPath={pathname}
        onNavigate={navigate}
      />

      <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] w-full max-w-[60rem] flex-col">
        <main ref={mainRef} id="main-content" tabIndex={-1} className="mt-0 flex-1">
          <Suspense fallback={<p className="p-6" role="status">Loading page...</p>}>
          {cleanPath === "/experience" ? (
            <Pages.ExperiencePage
              onBackHome={() => navigate("/")}
            />
          ) : cleanPath === "/open-source" ? (
            <Pages.OpenSourcePage onBackHome={() => navigate("/")} />
          ) : cleanPath === "/certificates" ? (
            <Pages.CertificatesPage onBackHome={() => navigate("/")} />
          ) : cleanPath === "/projects" ? (
            <Pages.ProjectsPage onBackHome={() => navigate("/")} />
          ) : cleanPath === "/" ? (
            <>
              <Hero />

              <Skills />

              <section id="experience" className="w-full py-3 sm:py-4">
                <SectionHeader title="Experience" />
                <AccordionList
                  entries={EXPERIENCE.slice(0, 1)}
                  ctaLabel="View All"
                  ctaHref="/experience"
                  entryActions={{
                    "open-source-contributor": {
                      label: "View PRs",
                      href: "/open-source",
                    },
                  }}
                />
              </section>

              <section id="certificates" className="w-full py-3 sm:py-4">
                <SectionHeader title="Courses & Certificates" />
                <AccordionList
                  entries={CERTIFICATIONS.slice(0, 1)}
                  ctaLabel="View All"
                  ctaHref="/certificates"
                />
              </section>

              <Projects
                selectedIdx={selectedProjectIdx}
                onSelectProject={setSelectedProjectIdx}
                onViewAll={() => navigate("/projects")}
              />

              <div className="home-tail">
                <GitHubActivity />
                <QuoteSection />
              </div>
            </>
          ) : (
            <Pages.NotFoundPage onNavigate={navigate} />
          )}
          </Suspense>
        </main>

        <Footer footerRef={footerRef} />
      </div>

      <CatPet />

      {/* Hidden SVG clipPath driving the liquid paint-splash View Transition */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none fixed top-0 left-0 size-0 overflow-hidden"
      >
        <defs>
          <clipPath id="theme-paint-splash" clipPathUnits="userSpaceOnUse">
            <path ref={splashPathRef} d="" />
            {SPLASH_DROPLETS.map((_, idx) => (
              <circle
                key={idx}
                ref={(el) => {
                  dropletRefs.current[idx] = el;
                }}
                cx="0"
                cy="0"
                r="0"
              />
            ))}
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

export default App;
