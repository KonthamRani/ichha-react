import { cn } from "@/lib/utils";
import { useAdmin } from "./AdminContext";
import { defaultImages } from "./assets";
import { EditBadge, EditableText } from "./Editable";
import { Emblem } from "./Emblem";
import { ImageCarousel } from "./ImageCarousel";

/**
 * The stage. The carved proscenium photograph is laid out at a fixed aspect so the
 * ICHHA medallion can sit exactly inside the empty brass disc above the arch.
 */
export function Hero({ entered }: { entered: boolean }) {
  const { data, registerBrandClick } = useAdmin();
  const h = data.hero;
  const img = data.images;

  const fade = cn(
    "transition-all duration-[1400ms] ease-[var(--ease-soft)]",
    entered ? "opacity-100 translate-y-0 blur-0" : "opacity-0 translate-y-4 blur-[3px]",
  );

  return (
    <header
      id="game"
      data-section="THE GAME"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-night"
    >
      {/* landscape stage */}
      <div className="pointer-events-none absolute top-0 left-1/2 hidden aspect-[3/2] w-[max(100%,150svh)] -translate-x-1/2 landscape:block">
        <ImageCarousel
          label="Stage wide image"
          currentUrl={img.stageWide}
          defaultUrl={defaultImages.stageWide}
          gallerySlides={img.galleries["images.stageWide"] ?? []}
          intervalSeconds={img.slideIntervalSeconds}
          className="absolute inset-0"
          imageClassName="size-full object-cover"
          controlsClassName="bottom-28"
          allowFullScreenView={false}
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute left-[50.05%] top-[9.03%] aspect-square w-[7.6%] -translate-x-1/2 -translate-y-1/2">
          <Emblem variant="seal" awake={entered} className="size-full" />
        </div>
      </div>
      {/* portrait stage */}
      <div className="pointer-events-none absolute top-0 left-1/2 aspect-[733/1100] w-[max(100%,66.6svh)] -translate-x-1/2 portrait:block landscape:hidden">
        <ImageCarousel
          label="Stage tall image"
          currentUrl={img.stageTall}
          defaultUrl={defaultImages.stageTall}
          gallerySlides={img.galleries["images.stageTall"] ?? []}
          intervalSeconds={img.slideIntervalSeconds}
          className="absolute inset-0"
          imageClassName="size-full object-cover"
          controlsClassName="bottom-28"
          allowFullScreenView={false}
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute left-[49.9%] top-[6.55%] aspect-square w-[11.2%] -translate-x-1/2 -translate-y-1/2">
          <Emblem variant="seal" awake={entered} className="size-full" />
        </div>
      </div>

      {/* house lights dim to the stage */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_50%,oklch(0.11_0.01_40/.72),oklch(0.11_0.01_40/.35)_75%)] sm:bg-[radial-gradient(42%_48%_at_50%_55%,oklch(0.11_0.01_40/.55),transparent_75%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night to-transparent" />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pt-24 pb-8 text-center sm:px-6 sm:pt-[14svh]">
        <EditableText
          as="p"
          path="hero.kicker"
          value={h.kicker}
          label="Hero Kicker"
          className={cn("eyebrow text-brass-light", fade)}
        />
        <h1
          onClick={registerBrandClick}
          className={cn(
            "mt-4 select-none font-display text-[clamp(3.3rem,15vw,9.5rem)] leading-[0.9] font-bold tracking-[0.06em] brass-text drop-shadow-[0_6px_30px_oklch(0.8_0.14_70/.25)] landscape:text-[clamp(3.8rem,10vw,9.5rem)] sm:mt-5",
            fade,
          )}
          style={{ transitionDelay: "800ms" }}
        >
          ICHHA
        </h1>
        <div
          className={cn("mt-4 flex w-44 items-center gap-3 sm:mt-5 sm:w-56", fade)}
          style={{ transitionDelay: "1100ms" }}
          aria-hidden
        >
          <span className="h-px flex-1 bg-brass/60" />
          <Emblem className="size-6" />
          <span className="h-px flex-1 bg-brass/60" />
        </div>
        <EditableText
          as="p"
          multiline
          path="hero.leads.0"
          value={h.leads[0] ?? ""}
          label="Hero Lead 1"
          className={cn(
            "mt-5 max-w-xl lead-serif text-[clamp(1.2rem,4vw,1.9rem)] text-ivory sm:mt-6",
            fade,
          )}
        />
        <EditableText
          as="p"
          multiline
          path="hero.leads.1"
          value={h.leads[1] ?? ""}
          label="Hero Lead 2"
          className={cn(
            "mt-3 max-w-md text-[0.95rem] leading-relaxed text-ivory/80 sm:text-[1rem]",
            fade,
          )}
        />
        <EditableText
          as="p"
          path="hero.pill"
          value={h.pill}
          label="Hero Tagline"
          className={cn("mt-6 engraved text-[0.68rem] tracking-[0.28em] text-brass sm:mt-7 sm:text-[0.7rem] sm:tracking-[0.34em]", fade)}
        />
      </div>

      <div
        className={cn(
          "relative z-10 flex flex-col items-center gap-2 px-4 pb-6 text-center sm:pb-8",
          fade,
        )}
        style={{ transitionDelay: "2000ms" }}
      >
        <EditableText
          as="span"
          path="hero.mark"
          value={h.mark}
          label="Hero Bottom Mark"
          className="engraved text-[0.65rem] tracking-[0.34em] text-brass-light/80 sm:text-[0.68rem] sm:tracking-[0.42em]"
        />
        <div className="inline-flex items-center gap-2">
          <a
            href="#series"
            className="inline-flex min-h-11 items-center px-3 font-serif text-[1.05rem] italic text-ivory/75 transition-colors hover:text-ivory"
          >
            {h.scroll}
          </a>
          <EditBadge path="hero.scroll" value={h.scroll} label="Hero Scroll Link" />
        </div>
      </div>
    </header>
  );
}
