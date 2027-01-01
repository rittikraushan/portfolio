import { useEffect, useState } from "react";
import { Clock, MapPin } from "lucide-react";
import { PROFILE } from "../data/portfolio";
import { SocialButtons } from "./SocialHoverCards";
import { formatLocalTime } from "../utils/localTime";

export function Hero() {
  const [localTime, setLocalTime] = useState<ReturnType<typeof formatLocalTime> | null>(null);

  useEffect(() => {
    let clockTimer: number | undefined;
    const update = () => setLocalTime(formatLocalTime());
    const syncClock = () => {
      window.clearInterval(clockTimer);
      if (!document.hidden) {
        update();
        clockTimer = window.setInterval(update, 1000);
      }
    };
    syncClock();
    document.addEventListener("visibilitychange", syncClock);
    return () => {
      window.clearInterval(clockTimer);
      document.removeEventListener("visibilitychange", syncClock);
    };
  }, []);

  return (
    <section
      id="home"
      className="mx-auto w-full max-w-[var(--content-max-width)] px-4 pt-8 pb-8 sm:px-6 sm:pt-12 sm:pb-10"
    >
      {/* Top identity row */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Rounded-square framed avatar */}
        <div className="relative h-[95px] w-[95px] shrink-0 overflow-hidden rounded-[18px] bg-muted p-1 ring-1 ring-border ring-inset sm:h-[118px] sm:w-[118px]">
          <div className="relative size-full overflow-hidden rounded-xl outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10">
            <img
              src="/images/avatar/profile.jpg"
              alt={PROFILE.name}
              width={128}
              height={128}
              fetchPriority="high"
              decoding="async"
              className="size-full rounded-xl object-cover object-top"
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 pt-1.5 sm:pt-2">
          {/* Name row */}
          <h1 className="font-heading break-words text-2xl font-bold leading-tight tracking-[-0.03em] text-foreground sm:text-3xl">
            <span className="text-shimmer">{PROFILE.name}</span>
          </h1>

          <div className="overflow-hidden">
            <p
              className="inline-block font-mono text-xs tracking-tight text-muted-foreground sm:text-sm"
            >
              {PROFILE.roles[0]} · Python & AI/ML
            </p>
          </div>

          {/* Location + live time directly under rotating role (exact reference font split) */}
          <div className="mt-1 flex flex-wrap items-center gap-2.5 text-[11px] leading-none text-muted-foreground sm:text-[12px]">
            <span className="flex items-center gap-1">
              <MapPin className="size-3" strokeWidth={2} aria-hidden="true" />
              <span>{PROFILE.location}</span>
            </span>
            <span className="flex items-center gap-1 font-mono tabular-nums" title={localTime ? `Your local time (${localTime.timeZone})` : "Your local time"}>
              <Clock className="size-3" strokeWidth={2} aria-hidden="true" />
              <span>{localTime?.text ?? "Local time"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Short single-line intro bullets */}
      <div className="mt-6 max-w-full space-y-3">
        <ul className="space-y-1.5 pl-4">
          <li className="flex items-center gap-2.5 text-[13.5px] leading-relaxed text-muted-foreground sm:text-[15px]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground/50" />
            <span>
              I contribute to open-source projects used around the world.
            </span>
          </li>
          <li className="flex items-center gap-2.5 text-[13.5px] leading-relaxed text-muted-foreground sm:text-[15px]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground/50" />
            <span>
              Building tools with Python and web technologies while studying AI and ML.
            </span>
          </li>
        </ul>
      </div>

      {/* Socials */}
      <div className="mt-6">
        <p className="mb-2.5 text-[13px] font-medium text-muted-foreground">
          <span className="text-primary">Find me online</span>
        </p>
        <SocialButtons />
      </div>
    </section>
  );
}
