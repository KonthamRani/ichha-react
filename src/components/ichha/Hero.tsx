import { ichha } from "@/content/ichha";
import { cn } from "@/lib/utils";
import { img } from "./assets";
import { Emblem } from "./Emblem";

/**
 * The stage. The carved proscenium photograph is laid out at a fixed aspect so the
 * ICHHA medallion can sit exactly inside the empty brass disc above the arch.
 */
export function Hero({ entered }: { entered: boolean }) {
  const h = ichha.hero;
  const fade = cn(
    "transition-all duration-[1400ms] ease-[var(--ease-soft)]",
    entered ? "opacity-100 translate-y-0 blur-0" : "opacity-0 translate-y-4 blur-[3px]",
  );

  return (
    <header id="game" data-section="THE GAME" className="relative h-[100svh] min-h-[640px] overflow-hidden bg-night">
      {/* landscape stage */}
      <div className="absolute top-0 left-1/2 hidden aspect-[3/2] w-[max(100%,150svh)] -translate-x-1/2 landscape:block">
        <img src={img.stageWide} alt="" className="absolute inset-0 size-full object-cover" fetchPriority="high" />
        <div className="absolute left-[50.05%] top-[9.03%] aspect-square w-[7.6%] -translate-x-1/2 -translate-y-1/2">
          <Emblem variant="seal" awake={entered} className="size-full" />
        </div>
      </div>
      {/* portrait stage */}
      <div className="absolute top-0 left-1/2 aspect-[733/1100] w-[max(100%,66.6svh)] -translate-x-1/2 portrait:block landscape:hidden">
        <img src={img.stageTall} alt="" className="absolute inset-0 size-full object-cover" fetchPriority="high" />
        <div className="absolute left-[49.9%] top-[6.55%] aspect-square w-[11.2%] -translate-x-1/2 -translate-y-1/2">
          <Emblem variant="seal" awake={entered} className="size-full" />
        </div>
      </div>

      {/* house lights dim to the stage */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(42%_48%_at_50%_55%,oklch(0.11_0.01_40/.55),transparent_75%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night to-transparent" />

      <div className="relative flex h-full flex-col items-center justify-center px-6 pt-[14svh] text-center">
        <p className={cn("eyebrow text-brass-light", fade)} style={{ transitionDelay: "500ms" }}>{h.kicker}</p>
        <h1
          className={cn(
            "mt-5 font-display text-[clamp(4.2rem,15vw,9.5rem)] leading-[0.9] font-bold tracking-[0.06em] brass-text drop-shadow-[0_6px_30px_oklch(0.8_0.14_70/.25)] landscape:text-[clamp(4.2rem,10vw,9.5rem)]",
            fade,
          )}
          style={{ transitionDelay: "800ms" }}
        >
          ICHHA
        </h1>
        <div className={cn("mt-5 flex w-56 items-center gap-3", fade)} style={{ transitionDelay: "1100ms" }} aria-hidden>
          <span className="h-px flex-1 bg-brass/60" />
          <Emblem className="size-6" />
          <span className="h-px flex-1 bg-brass/60" />
        </div>
        <p className={cn("mt-6 max-w-xl lead-serif text-[clamp(1.35rem,3.2vw,1.9rem)] text-ivory", fade)} style={{ transitionDelay: "1300ms" }}>
          {h.leads[0]}
        </p>
        <p className={cn("mt-3 max-w-md text-[1rem] leading-relaxed text-ivory/75", fade)} style={{ transitionDelay: "1500ms" }}>{h.leads[1]}</p>
        <p className={cn("mt-7 engraved text-[0.7rem] tracking-[0.34em] text-brass", fade)} style={{ transitionDelay: "1700ms" }}>{h.pill}</p>
      </div>

      <div className={cn("absolute inset-x-0 bottom-6 flex flex-col items-center gap-2 text-center", fade)} style={{ transitionDelay: "2000ms" }}>
        <span className="engraved text-[0.68rem] tracking-[0.42em] text-brass-light/80">{h.mark}</span>
        <a
          href="#series"
          className="font-serif text-[1.05rem] italic text-ivory/70 transition-colors hover:text-ivory"
        >
          {h.scroll}
        </a>
      </div>
    </header>
  );
}
