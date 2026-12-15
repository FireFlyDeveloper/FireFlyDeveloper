import Image from "next/image";

export default function PortraitFrame() {
  return (
    <div className="relative">
      {/* Outer paper frame (the "outer shell" of the double-bezel) */}
      <div
        className="relative overflow-hidden rounded-[1.75rem] border border-[var(--color-line)] bg-[var(--color-paper-2)] p-2 shadow-[0_40px_80px_-40px_oklch(0.18_0.005_240_/_0.28)]"
        style={{ transform: "rotate(-1.5deg)" }}
      >
        {/* Inner mount (the "inner core") */}
        <div className="relative aspect-square w-full overflow-hidden rounded-[1.25rem] border border-[var(--color-line)] bg-[var(--color-ash)] shadow-[inset_0_1px_0_oklch(1_0_0_/_0.6)]">
          <Image
            src="/portrait/hero.jpg"
            alt="Self-portrait, oil on canvas, 2026"
            fill
            sizes="(min-width: 768px) 28vw, 100vw"
            className="object-cover"
          />
          {/* Subtle warm vignette to honor the painterly palette */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, transparent 55%, oklch(0.18 0.005 240 / 0.18) 100%)",
            }}
          />
        </div>
      </div>

      {/* Floating mono tag, top-right */}
      <div className="absolute -top-3 right-4 z-10 flex items-center gap-2 rounded-full border border-[var(--color-line)] bg-[var(--color-paper)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink)] shadow-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
        portrait · v1
      </div>

      {/* Caption strip underneath */}
      <div className="mt-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-mute-2)]">
        <span>Kim Eduard Saludes</span>
        <span>Balayan, PH</span>
      </div>
    </div>
  );
}