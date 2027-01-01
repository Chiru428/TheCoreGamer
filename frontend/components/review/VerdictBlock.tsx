interface VerdictBlockProps {
  verdict: string;
}

const GIBSON = { fontFamily: "'Gibson', sans-serif" };

/** Closing verdict, in the same panel style as the homepage feature cards. */
export default function VerdictBlock({ verdict }: VerdictBlockProps) {
  return (
    <div className="relative mt-2 mb-8 overflow-hidden rounded-2xl border border-border bg-white px-5 py-6 dark:bg-(--bg2) md:my-8 md:px-8 md:py-7">
      <div className="absolute inset-x-0 top-0 h-0.75 bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />
      <h3 className="mb-3 text-[19px] font-bold leading-snug text-text-primary sm:text-[24px]" style={GIBSON}>
        The Verdict
      </h3>
      <p className="text-[17px] leading-relaxed text-text-muted md:text-[18px]">{verdict}</p>
    </div>
  );
}
