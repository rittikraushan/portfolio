interface SectionHeaderProps {
  title: string;
}

export function SectionHeader({ title }: SectionHeaderProps) {
  return (
    <div className="hatch-bar relative w-full border-t-[1.5px] border-b-[1.5px] border-[var(--pattern-border)]">
      <div className="relative z-10 mx-auto max-w-[var(--content-max-width)] px-4 py-3 sm:px-6">
        <h2 className="font-heading text-[22px] font-semibold tracking-[-0.025em] text-foreground sm:text-2xl">
          {title}
        </h2>
      </div>
    </div>
  );
}
