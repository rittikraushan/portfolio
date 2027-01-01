import { ArrowUpRight, ChevronLeft } from "lucide-react";
import { PROJECTS } from "../data/portfolio";

interface ProjectsPageProps {
  onBackHome: () => void;
}

export function ProjectsPage({ onBackHome }: ProjectsPageProps) {
  return (
    <section className="mx-auto w-full max-w-[var(--content-max-width)] pb-10">
      {/* Exact sub-page header matching Experience & Certificates pages */}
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
              <span className="text-foreground/80">Projects</span>
            </nav>
            <h1 className="font-heading text-xl font-bold tracking-[-0.025em] text-foreground sm:text-2xl">
              All Projects
            </h1>
            <p className="mt-0.5 text-[13px] text-muted-foreground sm:text-sm">
              Ideas I couldn&apos;t leave in drafts.
            </p>
          </div>
        </div>
      </div>

      {/* All projects grid */}
      <div className="grid grid-cols-1 gap-4 px-4 pt-5 sm:px-6 md:grid-cols-2">
        {PROJECTS.map((project) => (
          <article
            key={project.id}
            className="flex flex-col justify-between rounded-[12px] bg-card p-4 sm:p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {project.index}
                  </span>
                  {project.logo && (
                    <span className="size-6 shrink-0 overflow-hidden rounded-md ring-1 ring-border/70 sm:size-7">
                      <img
                        src={project.logo}
                        alt=""
                        width={28}
                        height={28}
                        aria-hidden="true"
                        className="size-full object-cover"
                      />
                    </span>
                  )}
                  <h2 className="truncate font-heading text-base font-semibold tracking-tight text-foreground sm:text-lg">
                    {project.title}
                  </h2>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                  {project.year} · {project.status}
                </span>
              </div>

              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                {project.category}
              </p>

              {/* Compact 4-node flow preview */}
              <div className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {project.nodes.map((node) => (
                  <div
                    key={`${project.id}-${node.label}`}
                    className="flex flex-col items-center rounded-md border border-border bg-background px-1.5 py-1.5 text-center dark:bg-zinc-950"
                  >
                    <span className="w-full truncate font-mono text-[8px] tracking-wider text-muted-foreground uppercase">
                      {node.label}
                    </span>
                    <span className="mt-0.5 w-full truncate font-mono text-[10px] font-medium text-foreground">
                      {node.value}
                    </span>
                  </div>
                ))}
              </div>

              <ul className="mt-4 space-y-2">
                {project.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[13px] leading-relaxed text-muted-foreground"
                  >
                    <span
                      className="mt-2.5 h-px w-2.5 shrink-0 bg-muted-foreground/50"
                      aria-hidden="true"
                    />
                    <span>{bullet.replace(/^—\s*/, "")}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-3 font-mono text-[11px]">
              <span className="text-muted-foreground">{project.stack}</span>
              <div className="flex items-center gap-3">
                {project.sourceUrl && <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-foreground transition-opacity hover:opacity-70"
                >
                  Source
                  <ArrowUpRight className="size-3.5" />
                </a>}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-foreground transition-opacity hover:opacity-70"
                  >
                    View Project
                    <ArrowUpRight className="size-3.5" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
