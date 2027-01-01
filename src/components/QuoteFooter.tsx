import { PROFILE } from "../data/portfolio";

const CURRENT_YEAR = new Date().getFullYear();

export function QuoteSection() {
  return (
    <section className="mx-auto w-full max-w-[var(--content-max-width)] px-4 sm:px-6">
      <div className="border-t border-border py-6 text-center sm:py-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 text-center">
          <p className="font-serif text-xl leading-relaxed tracking-normal text-foreground/85 italic sm:text-2xl">
            “{PROFILE.quote.text}”
          </p>
          <div className="flex items-center gap-4">
            <span className="h-px w-10 bg-border" />
            <span className="font-mono text-[11px] font-medium tracking-[0.22em] text-muted-foreground uppercase">
              {PROFILE.quote.author}
            </span>
            <span className="h-px w-10 bg-border" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer({ footerRef }: { footerRef?: React.Ref<HTMLElement> }) {
  return (
    <footer ref={footerRef} className="mx-auto w-full max-w-[var(--content-max-width)] px-4 sm:px-6">
      <div className="border-t border-border py-10 pb-24 text-center md:pb-12">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-2.5 px-4">
          <p className="text-[13px] text-stone-700 dark:text-stone-200">
            Built by{" "}
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              {PROFILE.name}
            </a>
            . Also find me on{" "}
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              GitHub
            </a>
            .
          </p>
          <nav aria-label="More portfolio pages" className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
            <a href="/experience">All experience</a>
            <a href="/open-source">Open source</a>
            <a href="/certificates">All certificates</a>
            <a href="/projects">All projects</a>
          </nav>
          <a href={`mailto:${PROFILE.email}`} className="text-sm font-medium underline underline-offset-4">Contact me</a>
          <p className="font-mono text-[11px] tracking-wide text-stone-500 dark:text-stone-400">
            © {CURRENT_YEAR} {PROFILE.name} · All rights reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
