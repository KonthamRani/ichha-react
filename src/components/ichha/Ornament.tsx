import { cn } from "@/lib/utils";
import { Emblem } from "./Emblem";

/** Carved divider between acts: brass hairlines, lotus buds and the small medallion. */
export function ActDivider({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex items-center justify-center gap-4 py-2", className)} aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-brass/60" />
      <Bud flip />
      <Emblem className="size-9 md:size-11" />
      <Bud />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-brass/60" />
    </div>
  );
}

function Bud({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 60 16" className={cn("h-3 w-12 text-brass", flip && "-scale-x-100")}>
      <path d="M0 8 H34" stroke="currentColor" strokeWidth="1" />
      <path d="M34 8 Q44 0 58 8 Q44 16 34 8Z" fill="currentColor" opacity="0.85" />
      <circle cx="28" cy="8" r="2" fill="currentColor" />
    </svg>
  );
}

/** A thin engraved double rule. */
export function Rule({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-[3px]", className)} aria-hidden>
      <span className="h-px w-full bg-brass/55" />
      <span className="h-px w-full bg-brass/20" />
    </div>
  );
}

/** Small corner flourish for framed plates. */
export function Corner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("pointer-events-none absolute size-7 text-brass", className)} aria-hidden>
      <path d="M2 38 V10 Q2 2 10 2 H38" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7 38 V14 Q7 7 14 7 H38" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
      <circle cx="10" cy="10" r="2" fill="currentColor" />
    </svg>
  );
}

export function Corners() {
  return (
    <>
      <Corner className="top-2 left-2" />
      <Corner className="top-2 right-2 rotate-90" />
      <Corner className="bottom-2 right-2 rotate-180" />
      <Corner className="bottom-2 left-2 -rotate-90" />
    </>
  );
}
