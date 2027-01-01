import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, MapPin } from "lucide-react";
import { PROFILE } from "../data/portfolio";
import { fetchGitHubContributions } from "../utils/githubContributions";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";

const SOCIAL_HOVER_QUERY = "(min-width: 768px) and (hover: hover) and (pointer: fine)";

const DAYS_COUNT = 56; // 4 rows × 14 cols (compact mini heatmap, fits cleanly below navbar)


// Real official GitHub contribution heatmap colors
const GRID_COLOR = [
  "bg-[#ebedf0] dark:bg-[#161b22]",
  "bg-[#9be9a8] dark:bg-[#0e4429]",
  "bg-[#40c463] dark:bg-[#006d32]",
  "bg-[#30a14e] dark:bg-[#26a641]",
  "bg-[#216e39] dark:bg-[#39d353]",
];

const SOCIAL_BTN_CLASSES =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-white min-h-10 py-1.5 pl-2 pr-2.5 text-[13px] font-medium text-foreground/70 shadow-[0_0_0_1px_rgba(9,9,11,0.07),0_1px_2px_0_rgba(9,9,11,0.05),0_2px_5px_-1px_rgba(9,9,11,0.04)] transition-[color,background-color] hover:bg-muted hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none dark:border-transparent dark:bg-muted/60 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.07),0_1px_2px_0_rgba(0,0,0,0.45)]";

export function SocialButtons() {
  const [hovered, setHovered] = useState<"github" | "linkedin" | "email" | null>(
    null
  );
  const closeTimerRef = useRef<number | null>(null);

  const openCard = (key: "github" | "linkedin" | "email") => {
    if (!window.matchMedia(SOCIAL_HOVER_QUERY).matches) return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setHovered(key);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setHovered(null), 120);
  };

  useEffect(() => {
    const query = window.matchMedia(SOCIAL_HOVER_QUERY);
    const onChange = () => {
      if (!query.matches) {
        if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
        setHovered(null);
      }
    };
    query.addEventListener("change", onChange);
    return () => {
      query.removeEventListener("change", onChange);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [miniGrid, setMiniGrid] = useState<number[]>([]);
  const [gridStatus, setGridStatus] = useState("Loading contribution data…");
  const [ghAvatarSrc, setGhAvatarSrc] = useState("/images/avatar/profile.jpg");

  useEffect(() => {
    let active = true;
    if (hovered !== "github") return;
    fetchGitHubContributions(PROFILE.githubUsername).then((result) => {
      if (!active) return;
      if (!result?.contributions.length) { setMiniGrid([]); setGridStatus("Contribution data unavailable."); return; }
      setGridStatus(`${result.source === "snapshot" ? "Saved" : result.stale ? "Cached" : "Updated"}: ${new Date(result.updatedAt).toLocaleDateString()}`);
      const recent = result.contributions.slice(-DAYS_COUNT).map((c) => {
        if (typeof c.level === "number") return Math.min(4, Math.max(0, c.level));
        if (c.count <= 0) return 0;
        if (c.count <= 2) return 1;
        if (c.count <= 5) return 2;
        if (c.count <= 9) return 3;
        return 4;
      });
      setMiniGrid(recent);
    });
    return () => {
      active = false;
    };
  }, [hovered]);

  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try { await navigator.clipboard.writeText(PROFILE.email); setCopied(true); setCopyFailed(false); }
    catch { setCopied(false); setCopyFailed(true); }
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-wrap items-center gap-2" onKeyDown={e => { if (e.key === "Escape") setHovered(null); }}>
      {/* 1. GitHub with real GitHub-style profile hover card */}
      <div
        className="relative"
        onPointerEnter={e => { if (e.pointerType === "mouse") openCard("github"); }}
        onPointerLeave={scheduleClose}
        onFocus={e => { if (e.target.matches(":focus-visible")) openCard("github"); }}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) scheduleClose(); }}
      >
        <a
          href={PROFILE.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={SOCIAL_BTN_CLASSES}
        >
          <GitHubIcon className="size-3.5 shrink-0" />
          <span>GitHub</span>
        </a>

        {hovered === "github" && (
          <div className="social-hover-card role-enter pointer-events-none absolute bottom-full left-0 z-30 mb-2 w-[252px] overflow-hidden rounded-xl border border-zinc-200 bg-white text-zinc-900 shadow-2xl dark:border-zinc-800 dark:bg-[#0d1117] dark:text-zinc-100">
            <div className="p-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={ghAvatarSrc}
                  alt=""
                  width={32}
                  height={32}
                  onError={() => setGhAvatarSrc("/images/avatar/profile.jpg")}
                  className="size-8 rounded-full border border-zinc-200 object-cover object-top dark:border-zinc-700"
                />
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold leading-tight">
                    {PROFILE.name}
                  </p>
                  <p className="truncate font-mono text-[10.5px] text-zinc-500 dark:text-zinc-400">
                    @{PROFILE.githubUsername}
                  </p>
                </div>
              </div>

              <p className="mt-2 line-clamp-2 text-[11px] leading-snug text-zinc-600 dark:text-zinc-300">
                Open-source contributor building Python tools and web apps.
              </p>

              {/* Compact GitHub-style 14×4 mini contribution heatmap */}
              <div className="mt-2 rounded-md border border-zinc-100 bg-zinc-50/70 p-1.5 dark:border-zinc-800/80 dark:bg-[#090d13]">
                {miniGrid.length ? <div className="mx-auto grid w-fit grid-cols-[repeat(14,12px)] gap-[3px]" aria-label="Recent GitHub contributions">
                  {miniGrid.map((lvl, i) => (
                    <span
                      key={i}
                      className={`size-[12px] rounded-[2px] ${GRID_COLOR[lvl]}`}
                    />
                  ))}
                </div> : <p className="text-xs">{gridStatus}</p>}
                <div className="mt-1.5 flex items-center justify-end gap-1 font-mono text-[8.5px] text-zinc-400">
                  <span>Less</span>
                  {GRID_COLOR.map((c, i) => (
                    <span key={i} className={`size-[6.5px] rounded-[1.5px] ${c}`} />
                  ))}
                  <span>More</span>
                </div>
              </div>

              {miniGrid.length > 0 && <p className="mt-1 text-xs">{gridStatus}</p>}
              <div className="mt-2 flex items-center justify-between border-t border-zinc-100 pt-2 font-mono text-[10px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <span>github.com/{PROFILE.githubUsername}</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Profile
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. LinkedIn with real LinkedIn-style profile preview card */}
      <div
        className="relative"
        onPointerEnter={e => { if (e.pointerType === "mouse") openCard("linkedin"); }}
        onPointerLeave={scheduleClose}
        onFocus={e => { if (e.target.matches(":focus-visible")) openCard("linkedin"); }}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) scheduleClose(); }}
      >
        <a
          href={PROFILE.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={SOCIAL_BTN_CLASSES}
        >
          <LinkedInIcon className="size-3.5 shrink-0" />
          <span>LinkedIn</span>
        </a>

        {hovered === "linkedin" && (
          <div className="social-hover-card role-enter pointer-events-none absolute bottom-full left-0 z-30 mb-2 w-[264px] overflow-hidden rounded-xl border border-zinc-200 bg-white text-zinc-900 shadow-2xl dark:border-zinc-800 dark:bg-[#1b1f23] dark:text-zinc-100">
            {/* Real LinkedIn banner image (preloaded for instant hover) */}
            <img
              src="/images/avatar/linkedin-banner.webp"
              alt=""
              width={264}
              height={56}
              className="h-14 w-full object-cover object-center"
            />

            <div className="px-3.5 pb-3.5">
              <div className="-mt-6 flex items-end justify-between">
                <img
                  src="/images/avatar/profile.jpg"
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 rounded-full border-2 border-white object-cover object-top dark:border-[#1b1f23]"
                />
                <span className="rounded-full bg-[#0A66C2]/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0A66C2] dark:bg-[#0A66C2]/25 dark:text-[#70b5f9]">
                  Connect
                </span>
              </div>

              <div className="mt-2 flex items-center gap-1.5">
                <p className="text-[13px] font-semibold leading-tight">
                  {PROFILE.name}
                </p>
              </div>

              <p className="mt-1 text-[11.5px] leading-snug text-zinc-600 dark:text-zinc-300">
                B.Tech CSE (AI &amp; ML) at CGC University
              </p>

              <p className="mt-2 inline-flex items-center gap-1 text-[10.5px] text-zinc-500 dark:text-zinc-400">
                <MapPin className="size-3" />
                {PROFILE.location}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 3. Email contact preview with direct email and copy actions */}
      <div
        className="relative"
        onPointerEnter={e => { if (e.pointerType === "mouse") openCard("email"); }}
        onPointerLeave={scheduleClose}
        onFocus={e => { if (e.target.matches(":focus-visible")) openCard("email"); }}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) scheduleClose(); }}
      >
        <a
          href={`mailto:${PROFILE.email}`}
          className={SOCIAL_BTN_CLASSES}
        >
          <Mail className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>Email</span>
        </a>

        {hovered === "email" && (
          <div className="social-hover-card absolute bottom-full left-0 z-30 pb-2">
            <div className="role-enter w-[280px] rounded-xl border border-zinc-200 bg-white p-3.5 text-zinc-900 shadow-2xl dark:border-zinc-800 dark:bg-[#111113] dark:text-zinc-100">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
                  <Mail className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold leading-tight">Get in touch</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">Projects, collaborations, or opportunities.</p>
                </div>
              </div>

              <p className="mt-3 break-all rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-2 font-mono text-[11.5px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                {PROFILE.email}
              </p>

              <div className="mt-2.5 flex items-center gap-2">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex min-h-8 flex-1 items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-2.5 text-[11.5px] font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                >
                  Send email
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={copied ? "Email copied" : "Copy email address"}
                  className="inline-flex min-h-8 min-w-[78px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-zinc-200 px-2 text-[11.5px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {copied ? (
                    <>
                      <Check className="size-3.5 text-emerald-500" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              {copyFailed && <p className="mt-2 text-[11px] text-zinc-600 dark:text-zinc-400">Copy failed. Select the address to copy it manually.</p>}
            </div>
          </div>
        )}
      </div>
      <button type="button" onClick={handleCopyEmail} className={`${SOCIAL_BTN_CLASSES} social-copy-email`} aria-label="Copy email address">{copied ? "Copied" : "Copy email"}</button>
      <span className="sr-only" role="status">{copied ? "Email copied" : copyFailed ? "Copy failed. Use the email link instead." : ""}</span>
    </div>
  );
}
