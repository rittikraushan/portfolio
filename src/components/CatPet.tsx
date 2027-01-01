import { useEffect, useRef, useState } from "react";
import { PawPrint } from "lucide-react";

const TILE_SIZE = 32;
// Keep this in sync with the cursor pet media query in index.css.
const PET_MEDIA_QUERY = "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

const SPRITES: Record<string, Array<[number, number]>> = {
  idle: [[-3, -3]],
  alert: [[-7, -3]],
  scratchSelf: [
    [-5, 0],
    [-6, 0],
    [-7, 0],
  ],
  tired: [[-3, -2]],
  sleeping: [
    [-2, 0],
    [-2, -1],
  ],
  N: [
    [-1, -2],
    [-1, -3],
  ],
  NE: [
    [0, -2],
    [0, -3],
  ],
  E: [
    [-3, 0],
    [-3, -1],
  ],
  SE: [
    [-5, -1],
    [-5, -2],
  ],
  S: [
    [-6, -3],
    [-7, -2],
  ],
  SW: [
    [-5, -3],
    [-6, -1],
  ],
  W: [
    [-4, -2],
    [-4, -3],
  ],
  NW: [
    [-1, 0],
    [-1, -1],
  ],
};

function getDirection(deg: number): string {
  if (deg >= -22.5 && deg < 22.5) return "E";
  if (deg >= 22.5 && deg < 67.5) return "SE";
  if (deg >= 67.5 && deg < 112.5) return "S";
  if (deg >= 112.5 && deg < 157.5) return "SW";
  if (deg >= 157.5 || deg < -157.5) return "W";
  if (deg >= -157.5 && deg < -112.5) return "NW";
  if (deg >= -112.5 && deg < -67.5) return "N";
  return "NE";
}

export function CatPet() {
  const catRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const availability = window.matchMedia(PET_MEDIA_QUERY);
    const onAvailabilityChange = () => {
      if (!availability.matches) setEnabled(false);
    };
    availability.addEventListener("change", onAvailabilityChange);
    return () => availability.removeEventListener("change", onAvailabilityChange);
  }, []);

  useEffect(() => {
    if (!enabled || !window.matchMedia(PET_MEDIA_QUERY).matches) return;

    let posX = window.innerWidth / 2;
    let posY = window.innerHeight / 2;
    let targetX = posX;
    let targetY = posY;
    let frame = 0;
    let idleTicks = 0;
    let alertActive = false;
    let alertTicks = 0;
    let rafId = 0;

    const SPEED = 3.5;
    const STOP_DIST = 72;
    const OFFSET = 16;

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    const setSprite = (name: string, index: number) => {
      const el = catRef.current;
      if (!el) return;
      const frames = SPRITES[name] || SPRITES.idle;
      const [col, row] = frames[index % frames.length];
      el.style.backgroundPosition = `${col * TILE_SIZE}px ${row * TILE_SIZE}px`;
    };

    const tick = () => {
      if (document.hidden) { rafId = 0; return; }
      frame++;
      const el = catRef.current;
      if (el) {
        const dx = targetX - posX;
        const dy = targetY - posY;
        const dist = Math.hypot(dx, dy);

        if (dist > 60 && idleTicks > 1) {
          if (!alertActive && idleTicks > 40) {
            alertActive = true;
            alertTicks = 10;
          }
          idleTicks = 0;
        }

        if (alertActive && alertTicks > 0) {
          alertTicks--;
          setSprite("alert", 0);
        } else if (dist > STOP_DIST) {
          alertActive = false;
          idleTicks = 0;
          const step = Math.min(SPEED, dist - STOP_DIST);
          posX += (dx / dist) * step;
          posY += (dy / dist) * step;
          const deg = Math.atan2(dy, dx) * (180 / Math.PI);
          setSprite(getDirection(deg), Math.floor(frame / 10));
        } else {
          idleTicks++;
          if (idleTicks < 30) setSprite("idle", 0);
          else if (idleTicks < 80)
            setSprite("scratchSelf", Math.floor((idleTicks - 30) / 10));
          else if (idleTicks < 120) setSprite("tired", 0);
          else setSprite("sleeping", Math.floor((idleTicks - 120) / 30));
        }

        el.style.transform = `translate3d(${posX + OFFSET}px, ${posY + OFFSET}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const resume = () => { if (!document.hidden && !rafId) rafId = window.requestAnimationFrame(tick); };
    document.addEventListener("visibilitychange", resume);
    rafId = window.requestAnimationFrame(tick);
    return () => {
      document.removeEventListener("visibilitychange", resume);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [enabled]);

  return (
    <>
      {enabled && (
        <div
          ref={catRef}
          aria-hidden="true"
          className="cursor-pet-sprite pointer-events-none fixed top-0 left-0 z-40 size-8 select-none"
          style={{
            backgroundImage: "url(/images/oneko.png)",
            imageRendering: "pixelated",
            backgroundRepeat: "no-repeat",
            willChange: "transform",
          }}
        />
      )}

      <button
        type="button"
        onClick={() => setEnabled((prev) => !prev && window.matchMedia(PET_MEDIA_QUERY).matches)}
        aria-label={enabled ? "Hide cursor cat pet" : "Show cursor cat pet"}
        aria-pressed={enabled}
        title={enabled ? "Hide cat pet" : "Show cat pet"}
        className={`cursor-pet-toggle group fixed bottom-4 left-4 z-50 size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${
          enabled ? "bg-muted text-foreground" : "bg-transparent text-muted-foreground"
        }`}
      >
        <PawPrint aria-hidden="true" className="size-[18px]" strokeWidth={2} />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-full ml-2 hidden rounded-md bg-zinc-900 px-2 py-1 font-mono text-[10.5px] whitespace-nowrap text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block dark:bg-zinc-100 dark:text-zinc-900"
        >
          {enabled ? "Hide pet" : "Show pet"}
        </span>
      </button>
    </>
  );
}
