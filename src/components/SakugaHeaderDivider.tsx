interface SakugaHeaderDividerProps {
  cutNumber: string;
  label: string;
  accent?: string;
}

export function SakugaHeaderDivider({
  cutNumber,
  label,
  accent = 'var(--sig-crimson)',
}: SakugaHeaderDividerProps) {
  return (
    <div className="relative z-10 border-t border-[var(--line)] bg-[var(--surface)]/45 py-2.5">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
        {/* Japanese Animation Paper Peg-Bar Holes (○ ▭ ○) */}
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full border border-[var(--line-strong)]" />
          <span className="h-2 w-4 rounded-sm border border-[var(--line-strong)]" />
          <span className="h-2 w-2 rounded-full border border-[var(--line-strong)]" />
          <span className="ml-2 font-mono-code text-[10px] tracking-[0.22em] text-[var(--muted)]">
            CUT {cutNumber} // 24FPS // {label}
          </span>
        </div>

        {/* Slanted Tokyo Pop Accent Slash */}
        <div className="flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-6 -skew-x-[24deg]"
            style={{ backgroundColor: accent }}
          />
          <span
            className="inline-block h-2.5 w-2 -skew-x-[24deg]"
            style={{ backgroundColor: 'var(--sig-cyan)' }}
          />
        </div>
      </div>
    </div>
  );
}
