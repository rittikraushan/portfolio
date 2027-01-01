import { ChevronLeft } from "lucide-react";
import { EXPERIENCE } from "../data/portfolio";
import { AccordionList } from "./AccordionList";

interface ExperiencePageProps {
  onBackHome: () => void;
}

export function ExperiencePage({
  onBackHome,
}: ExperiencePageProps) {
  return (
    <section className="mx-auto w-full max-w-[var(--content-max-width)] pb-10">
      {/* Exact sub-page header matching reference screenshot */}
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
              <span className="text-foreground/80">Experience</span>
            </nav>
            <h1 className="font-heading text-xl font-bold tracking-[-0.025em] text-foreground sm:text-2xl">
              All Experience
            </h1>
            <p className="mt-0.5 text-[13px] text-muted-foreground sm:text-sm">
              Where I&apos;ve learned, contributed to open source, and kept growing.
            </p>
          </div>
        </div>
      </div>

      {/* Full experience list */}
      <div className="pt-2">
        <AccordionList
          entries={EXPERIENCE}
          entryActions={{
            "open-source-contributor": {
              label: "View PRs",
              href: "/open-source",
            },
          }}
        />
      </div>
    </section>
  );
}
