import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  Quote,
  Star,
} from "lucide-react";
import {
  CONTRIBUTED_ORGS,
  GITHUB_ACHIEVEMENTS,
  MAINTAINER_QUOTES,
  MERGED_PRS,
  OSS_SUMMARY,
  type HardcodedPr,
} from "../data/openSource";
import { PROFILE } from "../data/portfolio";

type LangFilter = "All" | "Python" | "C++" | "C" | "Other";

const LANG_FILTERS: LangFilter[] = ["All", "Python", "C++", "C", "Other"];

const summaryUpdatedDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(OSS_SUMMARY.lastUpdated));

const LANG_ICON: Record<string, { src: string; invert?: boolean }> = {
  Python: { src: "/icons/python.svg" },
  "C++": { src: "/icons/cpp.svg" },
  C: { src: "/icons/c.svg" },
  TypeScript: { src: "/icons/typescript.svg" },
  JavaScript: { src: "/icons/js.svg" },
  Rust: { src: "/icons/rust.svg", invert: true },
  Swift: { src: "/icons/swift.svg" },
};

// Official GitHub Octicon: git-merge-16
function GitHubMergedIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-label="Merged pull request"
    >
      <path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z" />
    </svg>
  );
}

// Official GitHub Octicon: git-pull-request-closed-16
function GitHubClosedIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-label="Closed pull request (accepted upstream)"
    >
      <path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z" />
    </svg>
  );
}

function formatStars(count: number) {
  if (count >= 1000) return `${(count / 1000).toFixed(count >= 100000 ? 0 : 1)}k`;
  return String(count);
}

function formatPrDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function matchesLang(pr: HardcodedPr, filter: LangFilter) {
  if (filter === "All") return true;
  if (filter === "Other") {
    return pr.language !== "Python" && pr.language !== "C++" && pr.language !== "C";
  }
  return pr.language === filter;
}

function PrCard({ pr, stars }: { pr: HardcodedPr; stars?: number }) {
  const isClosedAccepted = pr.status === "closed-accepted";

  return (
    <a
      href={pr.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group flex flex-col gap-2 rounded-[12px] bg-card p-3.5 transition-colors hover:bg-muted/40 sm:flex-row sm:items-start sm:justify-between sm:p-4 ${
        pr.featured ? "ring-1 ring-border" : ""
      }`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg ${
            isClosedAccepted
              ? "bg-[#cf222e]/12 text-[#cf222e] dark:bg-[#f85149]/15 dark:text-[#f85149]"
              : "bg-[#8250df]/12 text-[#8250df] dark:bg-[#a371f7]/15 dark:text-[#a371f7]"
          }`}
        >
          {isClosedAccepted ? (
            <GitHubClosedIcon className="size-4" />
          ) : (
            <GitHubMergedIcon className="size-4" />
          )}
        </span>

        <div className="min-w-0">
          <p className="font-heading text-sm font-semibold leading-snug tracking-tight text-foreground group-hover:underline group-hover:underline-offset-4 sm:text-[14.5px]">
            {pr.title}
          </p>

          {/* Plain human impact line */}
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
            {pr.impact}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground">
            <span className="rounded bg-background px-1.5 py-0.5 text-foreground/80 shadow-card">
              {pr.repo}
            </span>
            {typeof stars === "number" && (
              <span className="inline-flex items-center gap-0.5 rounded bg-background px-1.5 py-0.5 text-foreground/75 shadow-card">
                <Star className="size-2.5 fill-amber-500 text-amber-500" />
                {formatStars(stars)}
              </span>
            )}
            {LANG_ICON[pr.language] ? (
              <span className="inline-flex items-center gap-1 rounded bg-background px-1.5 py-0.5 text-foreground/75 shadow-card">
                <img
                  src={LANG_ICON[pr.language].src}
                  alt=""
                  width={12}
                  height={12}
                  aria-hidden="true"
                  className={`size-3 shrink-0 object-contain ${
                    LANG_ICON[pr.language].invert ? "dark:invert" : ""
                  }`}
                />
                {pr.language}
              </span>
            ) : (
              <span className="rounded bg-background px-1.5 py-0.5 text-foreground/75 shadow-card">
                {pr.language}
              </span>
            )}
            {typeof pr.additions === "number" && typeof pr.deletions === "number" && (
              <span className="inline-flex items-center gap-1 rounded bg-background px-1.5 py-0.5 shadow-card">
                <span className="text-emerald-600 dark:text-emerald-400">
                  +{pr.additions}
                </span>
                <span className="text-red-500 dark:text-red-400">
                  -{pr.deletions}
                </span>
              </span>
            )}
            <span className="ml-0.5">#{pr.number}</span>
            <span>·</span>
            <span>{formatPrDate(pr.date)}</span>
          </div>

          {pr.note && (
            <p className="mt-1.5 font-mono text-[10.5px] text-muted-foreground/85">
              ↳ {pr.note}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2 pl-10 sm:pl-0">
        {pr.featured && (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/12 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
            <Star className="size-2.5 fill-current" />
            Featured
          </span>
        )}
        <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
      </div>
    </a>
  );
}

interface OpenSourcePageProps {
  onBackHome: () => void;
}

export function OpenSourcePage({ onBackHome }: OpenSourcePageProps) {
  const [langFilter, setLangFilter] = useState<LangFilter>("All");
  const [repoStars, setRepoStars] = useState<Record<string, number>>({});

  const uniqueRepos = useMemo(
    () => Array.from(new Set(MERGED_PRS.map((pr) => pr.repo))),
    []
  );

  useEffect(() => {
    let active = true;
    fetch("/stars.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stars?: Record<string, number> } | null) => {
        if (!active || !data?.stars || typeof data.stars !== "object") return;
        setRepoStars(data.stars);
      })
      .catch(() => {
        // Keep star badges cleanly hidden if stars.json is unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  const mergedPrsCount = MERGED_PRS.filter(
    (pr) => pr.status !== "closed-accepted"
  ).length;
  const acceptedUpstreamCount = MERGED_PRS.length - mergedPrsCount;
  const totalRepos = uniqueRepos.length;

  const mergedRepos = useMemo(
    () =>
      Array.from(
        new Set(
          MERGED_PRS.filter((pr) => pr.status !== "closed-accepted").map(
            (pr) => pr.repo
          )
        )
      ),
    []
  );

  const combinedMergedStars = useMemo(() => {
    const allLoaded = mergedRepos.every(
      (repo) => typeof repoStars[repo] === "number"
    );
    if (!allLoaded) return null;
    return mergedRepos.reduce((sum, repo) => sum + repoStars[repo], 0);
  }, [mergedRepos, repoStars]);

  const filterCounts = useMemo(() => {
    const map: Record<LangFilter, number> = {
      All: MERGED_PRS.length,
      Python: 0,
      "C++": 0,
      C: 0,
      Other: 0,
    };
    for (const pr of MERGED_PRS) {
      if (pr.language === "Python") map.Python++;
      else if (pr.language === "C++") map["C++"]++;
      else if (pr.language === "C") map.C++;
      else map.Other++;
    }
    return map;
  }, []);

  const { highlighted, others } = useMemo(() => {
    const visible = MERGED_PRS.filter((pr) => matchesLang(pr, langFilter));
    return {
      highlighted: visible.filter((pr) => pr.featured),
      others: visible.filter((pr) => !pr.featured),
    };
  }, [langFilter]);

  return (
    <section className="mx-auto w-full max-w-[var(--content-max-width)] pb-12">
      {/* Sub-page header */}
      <div className="flex flex-col gap-4 border-b border-border px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-7">
        <div className="flex items-center gap-4">
          <a
            href="/"
            onClick={e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) { e.preventDefault(); onBackHome(); } }}
            className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white shadow-[0_1px_0_0_rgba(255,255,255,0.2),0_2px_4px_0_rgba(0,0,0,0.08),0_4px_8px_0_rgba(0,0,0,0.04)] ring-2 ring-zinc-900/10 ring-offset-2 transition-[background-color] hover:bg-zinc-800 active:scale-[0.96] dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-100/20 dark:ring-offset-black dark:hover:bg-zinc-200"
          >
            <ChevronLeft className="size-3.5" />
            <span>Home</span>
          </a>

          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="mb-1 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onBackHome();
                }}
                className="transition-colors hover:text-foreground"
              >
                Home
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-foreground/80">Open Source PRs</span>
            </nav>
            <h1 className="font-heading text-xl font-bold tracking-[-0.025em] text-foreground sm:text-2xl">
              Open Source Pull Requests
            </h1>
            <p className="mt-0.5 text-[13px] text-muted-foreground sm:text-sm">
              Code fixes accepted by open-source project maintainers.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6 px-4 pt-5 sm:px-6">
        {/* 1. Stats strip */}
        <div className="grid grid-cols-2 gap-4 rounded-[12px] bg-card p-4 sm:grid-cols-[auto_auto_auto_1fr] sm:items-center sm:gap-6 sm:p-5">
          <div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              Merged PRs
            </p>
            <p className="mt-0.5 font-heading text-2xl font-bold tabular-nums text-foreground">
              {mergedPrsCount}
            </p>
          </div>
          <div className="sm:border-l sm:border-border sm:pl-6">
            <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              Accepted Fixes
            </p>
            <p className="mt-0.5 font-heading text-2xl font-bold tabular-nums text-foreground">
              {acceptedUpstreamCount}
            </p>
          </div>
          <div className="sm:border-l sm:border-border sm:pl-6">
            <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              Repositories
            </p>
            <p className="mt-0.5 font-heading text-2xl font-bold tabular-nums text-foreground">
              {totalRepos}
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1 sm:border-l sm:border-border sm:pl-6">
            <p className="font-heading text-sm font-semibold tracking-tight text-foreground sm:text-[15px]">
              {OSS_SUMMARY.title}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
              {OSS_SUMMARY.description}
            </p>
            {typeof combinedMergedStars === "number" && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2 py-0.5 font-mono text-[10.5px] font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                <Star className="size-2.5 fill-amber-500 text-amber-500" />
                Merged into projects with{" "}
                {Math.floor(combinedMergedStars / 1000).toLocaleString("en-US")}
                k+ combined stars
              </p>
            )}
            <p className="mt-2 text-right font-mono text-[10px] text-muted-foreground">
              Last updated: <time dateTime={OSS_SUMMARY.lastUpdated}>{summaryUpdatedDate}</time>
            </p>
          </div>
        </div>

        {/* 2. Contributed to organizations strip */}
        <div>
          <p className="mb-2.5 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Contributed To Organizations
          </p>
          <div className="flex flex-wrap gap-2">
            {CONTRIBUTED_ORGS.map((org) => (
              <a
                key={org.name}
                href={org.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[8px] bg-white px-3 py-1.5 shadow-card transition-colors hover:bg-muted/50 dark:bg-card dark:hover:bg-muted/40"
              >
                <img
                  src={org.icon}
                  alt=""
                  width={18}
                  height={18}
                  loading="lazy"
                  className="size-[18px] shrink-0 rounded-[4px] object-cover"
                  aria-hidden="true"
                />
                <span className="font-heading text-[13px] font-semibold text-foreground">
                  {org.name}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* 3. GitHub Achievements + 6. Maintainer Thanks */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.2fr_1fr]">
          <div className="rounded-[12px] bg-card p-4">
            <p className="mb-2.5 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              GitHub Achievements
            </p>
            <div className="flex flex-wrap gap-3 sm:gap-4">
              {GITHUB_ACHIEVEMENTS.map((badge) => (
                <a
                  key={badge.title}
                  href={`https://github.com/${PROFILE.githubUsername}?tab=achievements`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-muted/50"
                  title={`${badge.title}${badge.count ? ` ${badge.count}` : ""} — ${badge.subtitle}`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={badge.image}
                      alt={badge.title}
                      width={48}
                      height={48}
                      className="size-11 rounded-full object-contain sm:size-12"
                    />
                    {badge.count && (
                      <span className="absolute -right-1 -bottom-0.5 rounded-full border border-background bg-amber-200 px-1.5 py-px font-mono text-[9.5px] font-bold leading-tight text-amber-950 shadow-xs">
                        {badge.count}
                      </span>
                    )}
                  </div>
                  <div className="leading-snug">
                    <p className="font-heading text-[12.5px] font-semibold text-foreground">
                      {badge.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                      {badge.subtitle}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col rounded-[12px] bg-card p-4">
            <p className="mb-2 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              A Word From Maintainers
            </p>
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              {MAINTAINER_QUOTES.map((q) => (
                <a
                  key={`${q.repo}#${q.prNumber}`}
                  href={q.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <p className="flex items-center justify-center gap-2 font-serif text-xl leading-snug text-foreground italic sm:text-2xl">
                    <Quote className="size-4 shrink-0 text-muted-foreground/60" />
                    <span>&ldquo;{q.quote}&rdquo;</span>
                  </p>
                  <p className="mt-1.5 font-mono text-[10.5px] text-muted-foreground transition-colors group-hover:text-foreground">
                    — {q.repo} #{q.prNumber} ↗
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Language Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            {LANG_FILTERS.map((lang) => {
              const active = langFilter === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLangFilter(lang)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 transition-colors ${
                    active
                      ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {lang}
                  <span className="ml-1.5 text-[10.5px] opacity-70">
                    {filterCounts[lang]}
                  </span>
                </button>
              );
            })}
          </div>

          <a
            href={`https://github.com/search?q=author%3A${PROFILE.githubUsername}+is%3Apr+is%3Amerged+-user%3A${PROFILE.githubUsername}&type=pullrequests`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          >
            Verify on GitHub
            <ArrowUpRight className="size-3" />
          </a>
        </div>

        {/* 5. Cards with plain impact lines + verified diff stats */}
        {highlighted.length === 0 && others.length === 0 ? (
          <div className="rounded-[12px] bg-card p-6 text-center font-mono text-xs text-muted-foreground">
            No {langFilter} primary-language repositories yet — check C++ or Python above!
          </div>
        ) : (
          <>
            {highlighted.length > 0 && (
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  Featured Contributions ({highlighted.length})
                </p>
                {highlighted.map((pr) => (
                  <PrCard key={pr.id} pr={pr} stars={repoStars[pr.repo]} />
                ))}
              </div>
            )}

            {others.length > 0 && (
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  More Pull Requests ({others.length})
                </p>
                {others.map((pr) => (
                  <PrCard key={pr.id} pr={pr} stars={repoStars[pr.repo]} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
