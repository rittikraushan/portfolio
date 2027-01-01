import { useEffect, useRef, useState } from "react";
import { Home } from "lucide-react";

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  const [imgState, setImgState] = useState<"loading" | "loaded" | "error">("loading");

  const imageRef = useRef<HTMLImageElement>(null);
  useEffect(() => { const frame = requestAnimationFrame(() => { if (imageRef.current?.complete) setImgState(imageRef.current.naturalWidth ? "loaded" : "error"); }); return () => cancelAnimationFrame(frame); }, []);
  return (
    <section className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-[var(--content-max-width)] flex-col items-center justify-center px-4 py-6 text-center sm:px-6 sm:py-8">
      {/* Stationary sad 404 cat with low-volume skeleton placeholder before load */}
      {imgState !== "error" && (
        <div className="relative aspect-[1140/470] w-full max-w-[420px] overflow-hidden rounded-2xl sm:max-w-[480px] dark:bg-white/95 dark:p-1.5 dark:shadow-card">
          {imgState === "loading" && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse rounded-2xl bg-muted/45 dark:bg-zinc-200/70"
            />
          )}

          <img
            ref={imageRef}
            src="/images/404-cat.webp"
            alt="A sad gray and white kitten beside a 404 sign"
            width={1140}
            height={470}
            onLoad={() => setImgState("loaded")}
            onError={() => setImgState("error")}
            className={`block h-full w-full select-none object-contain transition-opacity duration-300 ${
              imgState === "loaded" ? "opacity-100" : "opacity-0"
            }`}
          />

          {imgState === "loaded" && (
            <svg
              viewBox="0 0 1140 470"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full select-none dark:p-1.5"
            >
              {/* Subtle watery pupil catchlight glints (pixel-verified inside pupils) */}
              <circle
                cx="480"
                cy="326"
                r="6"
                fill="#ffffff"
                className="animate-cat-glint"
              />
              <circle
                cx="586"
                cy="307"
                r="8"
                fill="#ffffff"
                className="animate-cat-glint"
                style={{ animationDelay: "0.4s" }}
              />

              {/* Falling teardrops aligned along left & right tear trails */}
              <path
                d="M452 346 C456 355, 458 362, 452 367 C446 362, 448 355, 452 346 Z"
                fill="#93c5fd"
                className="animate-cat-tear-left"
              />
              <path
                d="M652 320 C656 329, 658 336, 652 341 C646 336, 648 329, 652 320 Z"
                fill="#93c5fd"
                className="animate-cat-tear-right"
                style={{ animationDelay: "1.1s" }}
              />
            </svg>
          )}
        </div>
      )}

      {/* Typography matching portfolio design system */}
      <p
        aria-hidden="true"
        className="mt-3 text-[58px] leading-none font-bold tracking-[0.04em] text-foreground select-none sm:text-[74px]"
        style={{ fontFamily: "'Doto', monospace" }}
      >
        404
      </p>

      <h1 className="font-heading mt-2 text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-3xl">
        Page Not Found
      </h1>

      <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-muted-foreground sm:text-[14.5px]">
        Oops! The page you are looking for might have been moved, deleted, or
        never existed.
      </p>

      <div className="mt-5">
        <a
          href="/"
          onClick={e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) { e.preventDefault(); onNavigate("/"); } }}
          className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-full bg-zinc-900 px-5 text-xs font-medium text-white shadow-[0_1px_0_0_rgba(255,255,255,0.2),0_2px_4px_0_rgba(0,0,0,0.08)] ring-2 ring-zinc-900/10 ring-offset-2 transition-[background-color,transform] hover:bg-zinc-800 active:scale-[0.96] dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-100/20 dark:ring-offset-black dark:hover:bg-zinc-200"
        >
          <Home className="size-3.5" aria-hidden="true" />
          <span>Go Back Home</span>
        </a>
      </div>
    </section>
  );
}
