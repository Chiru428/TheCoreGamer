/** The heading over a listing's main list, with its short gradient bar. */
export default function LatestHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-1">
      <div className="w-15 h-1.5 bg-linear-to-r from-[#ff4b4b] to-[#ff9033] mb-2" />
      <div className="gibson-label text-[24px] font-bold uppercase text-text-primary" style={{ fontFamily: "'Gibson', sans-serif" }}>
        {children}
      </div>
    </div>
  );
}
