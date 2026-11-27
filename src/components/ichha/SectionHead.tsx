import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type Props = {
  eyebrow: string;
  title: readonly string[];
  intro?: string;
  align?: "left" | "center" | "split";
  className?: string;
};

/** Act heading: numbered eyebrow, engraved display title, italic serif introduction. */
export function SectionHead({ eyebrow, title, intro, align = "left", className }: Props) {
  if (align === "split") {
    return (
      <div className={cn("grid gap-8 md:grid-cols-12 md:items-end", className)}>
        <Reveal className="md:col-span-7">
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-5 font-display text-[clamp(2.6rem,7vw,5.6rem)] max-[420px]:text-[2.25rem] leading-[0.95] font-semibold tracking-[0.04em] brass-text">
            {title.map((t) => (
              <span key={t} className="block">
                {t}
              </span>
            ))}
          </h2>
        </Reveal>
        {intro && (
          <Reveal delay={150} className="md:col-span-5 md:pb-3">
            <p className="lead-serif text-[clamp(1.3rem,2.2vw,1.65rem)] text-ivory/85">{intro}</p>
          </Reveal>
        )}
      </div>
    );
  }
  const centered = align === "center";
  return (
    <Reveal className={cn(centered && "mx-auto text-center", "max-w-4xl", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-5 font-display text-[clamp(2.6rem,7vw,5.6rem)] max-[420px]:text-[2.25rem] leading-[0.95] font-semibold tracking-[0.04em] brass-text">
        {title.map((t) => (
          <span key={t} className="block">
            {t}
          </span>
        ))}
      </h2>
      {intro && (
        <p
          className={cn(
            "mt-7 lead-serif text-[clamp(1.3rem,2.2vw,1.65rem)] text-ivory/85",
            centered ? "mx-auto max-w-2xl" : "max-w-2xl",
          )}
        >
          {intro}
        </p>
      )}
    </Reveal>
  );
}
