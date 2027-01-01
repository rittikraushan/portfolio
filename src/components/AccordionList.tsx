import { useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { AccordionEntry } from "../data/portfolio";

interface AccordionItemProps {
  entry: AccordionEntry;
  defaultOpen?: boolean;
  actionLabel?: string;
  actionHref?: string;
}

function AccordionItem({
  entry,
  defaultOpen = false,
  actionLabel,
  actionHref,
}: AccordionItemProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="overflow-hidden rounded-[12px] bg-card">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={`accordion-${entry.id}`}
        id={`accordion-trigger-${entry.id}`}
        className={`flex w-full cursor-pointer flex-col gap-2 p-3 text-left ring-offset-background transition-colors outline-none hover:bg-muted/30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:p-4 md:p-5 ${open ? "rounded-t-[12px]" : "rounded-[12px]"
          }`}
      >
        <div className="flex w-full items-center justify-between gap-3 sm:min-w-0 sm:flex-1 sm:justify-start">
          {/* Exact reference logo container */}
          <div
            className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-white/80 font-mono text-xs font-bold tracking-tight shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_2px_1px_0_rgba(0,0,0,0.04)] sm:size-12 dark:border-white/10 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_2px_1px_0_rgba(0,0,0,0.12)]"
            style={{ backgroundColor: entry.logoBg, color: entry.logoFg }}
            aria-hidden="true"
          >
            {entry.logoImage ? (
              <img
                src={entry.logoImage}
                alt=""
                className={entry.logoImageClass ?? "size-full object-cover"}
                loading="lazy"
              />
            ) : (
              entry.logoText
            )}
          </div>

          {/* Exact reference 2-line stacked heading */}
          <div className="min-w-0 flex-1">
            <span className="font-heading block text-sm font-semibold tracking-tight text-foreground sm:text-[15px]">
              {entry.title}
            </span>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground sm:text-[13px]">
              <span>{entry.duration}</span>
              <span>·</span>
              <span className="inline-flex items-center rounded-md border border-neutral-300 bg-neutral-200/60 px-1.5 py-0.5 text-xs font-semibold text-neutral-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                {entry.type}
              </span>
            </div>
          </div>
        </div>

        {/* Right-aligned date/location + far-right chevron (exact reference) */}
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <div className="flex flex-col text-left font-mono text-[11px] tabular-nums text-muted-foreground sm:text-xs">
            <span>{entry.dateRange}</span>
            <span className="text-muted-foreground/75">{entry.location}</span>
          </div>

          <div className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors">
            <ChevronDown
              className={`size-4 transition-transform duration-300 ease-out ${open ? "rotate-180" : "rotate-0"
                }`}
              aria-hidden="true"
            />
          </div>
        </div>
      </button>

      {/* Pure CSS grid accordion animation */}
      <div
        role="region"
        id={`accordion-${entry.id}`}
        aria-labelledby={`accordion-trigger-${entry.id}`}
        inert={!open}
        className={`grid transition-all duration-300 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 px-3 pt-1 pb-3 sm:px-4 sm:pt-2 sm:pb-4 md:px-5 md:pb-5">
            <ul className="space-y-2 text-[13px] text-foreground/80 sm:text-[13.5px]">
              {entry.bullets.map((bullet, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 leading-relaxed"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-muted-foreground/50" />
                  <span className="min-w-0 flex-1">
                    {bullet.prefix}
                    {bullet.highlight && (
                      <strong className="font-semibold text-foreground">
                        {bullet.highlight}
                      </strong>
                    )}
                    {bullet.suffix}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <p className="mb-2 text-[11px] font-semibold text-muted-foreground">
                Skills &amp; Technologies
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                  {entry.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[8px] bg-white px-2 py-1 text-[11px] font-medium text-foreground shadow-card dark:bg-card"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {(entry.links?.length || (actionLabel && actionHref)) && (
                  <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-3">
                    {entry.links?.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex shrink-0 items-center gap-1 font-mono text-[11.5px] font-medium text-foreground/80 underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    ))}

                    {actionLabel && actionHref && (
                      <a
                        href={actionHref}
                        className="group relative inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-md bg-zinc-900 px-3 text-[11.5px] font-medium text-white shadow-[0_1px_0_0_rgba(255,255,255,0.2),0_2px_4px_0_rgba(0,0,0,0.08)] ring-2 ring-zinc-900/10 ring-offset-2 transition-[background-color] hover:bg-zinc-800 active:scale-[0.96] dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-100/20 dark:ring-offset-black dark:hover:bg-zinc-200"
                      >
                        <span>{actionLabel}</span>
                        <ArrowUpRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AccordionListProps {
  entries: AccordionEntry[];
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  entryActions?: Record<string, { label: string; href: string }>;
}

export function AccordionList({
  entries,
  ctaLabel,
  ctaHref,
  onCtaClick,
  entryActions,
}: AccordionListProps) {
  return (
    <div className="mx-auto w-full max-w-[var(--content-max-width)] space-y-3 px-4 pt-3 pb-0 sm:px-6 sm:pt-4">
      {entries.map((entry, idx) => {
        const action = entryActions?.[entry.id];
        return (
          <AccordionItem
            key={entry.id}
            entry={entry}
            defaultOpen={idx === 0}
            actionLabel={action?.label}
            actionHref={action?.href}
          />
        );
      })}

      {ctaLabel && (onCtaClick || ctaHref) && (
        <div className="flex justify-center pt-5">
          {onCtaClick ? (
            <button
              type="button"
              onClick={onCtaClick}
              className="group relative inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-3.5 text-xs font-medium text-white ring-2 ring-zinc-900/10 ring-offset-2 transition-[background-color] hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-100/20 dark:ring-offset-black dark:hover:bg-zinc-200"
            >
              <span>{ctaLabel}</span>
              <span className="relative h-4 w-4 overflow-hidden">
                <ArrowUpRight className="cta-icon size-4" />
              </span>
            </button>
          ) : (
            <a
              href={ctaHref}
              className="group relative inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-3.5 text-xs font-medium text-white ring-2 ring-zinc-900/10 ring-offset-2 transition-[background-color] hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-100/20 dark:ring-offset-black dark:hover:bg-zinc-200"
            >
              <span>{ctaLabel}</span>
              <span className="relative h-4 w-4 overflow-hidden">
                <ArrowUpRight className="cta-icon size-4" />
              </span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
