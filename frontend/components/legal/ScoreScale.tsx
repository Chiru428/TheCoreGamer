import { getScoreColor, getScoreLabel } from '@/lib/utils';

// Floor of each band. Names and colours come from the same helpers the reviews use.
const BANDS = [
  { min: 10, range: '10', text: 'A landmark. Essential if you care about the genre.' },
  { min: 9, range: '9.0 – 9.9', text: 'Outstanding, with only small blemishes.' },
  { min: 8, range: '8.0 – 8.9', text: 'Strongly recommended, with minor shortcomings.' },
  { min: 7, range: '7.0 – 7.9', text: 'Solid and worth playing, despite clear flaws.' },
  { min: 6, range: '6.0 – 6.9', text: 'Real positives, but too uneven to recommend freely.' },
  { min: 5, range: '5.0 – 5.9', text: 'Some merit, but significant problems.' },
  { min: 4, range: '4.0 – 4.9', text: 'Forgettable. The flaws outweigh what works.' },
  { min: 3, range: '3.0 – 3.9', text: 'Serious problems throughout.' },
  { min: 2, range: '2.0 – 2.9', text: 'Flawed in almost every way.' },
  { min: 0, range: 'Below 2', text: 'Broken, or impossible to finish or judge fairly.' },
];

export default function ScoreScale() {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border">
      {BANDS.map(({ min, range, text }) => (
        <div key={range} className="flex flex-col gap-1 border-border px-4 py-3 not-first:border-t sm:flex-row sm:items-center sm:gap-4">
          <div className="flex shrink-0 items-center gap-3 sm:w-56">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: getScoreColor(min) }} aria-hidden />
            <span className="w-20 text-[15px] text-text-dim">{range}</span>
            <strong className="text-[15px]">{getScoreLabel(min)}</strong>
          </div>
          <span className="text-[15px] leading-snug">{text}</span>
        </div>
      ))}
    </div>
  );
}
