import { cn } from "@/lib/utils";
import { EditableText } from "./Editable";
import { Reveal } from "./Reveal";

type Props = {
  eyebrow: string;
  title: readonly string[];
  intro?: string;
  align?: "left" | "center" | "split";
  className?: string;
  titleClassName?: string;
  eyebrowPath?: string;
  titlePath?: string;
  introPath?: string;
};

/** Act heading: numbered eyebrow, engraved display title, italic serif introduction. */
export function SectionHead({
  eyebrow,
  title,
  intro,
  align = "left",
  className,
  titleClassName,
  eyebrowPath,
  titlePath,
  introPath,
}: Props) {
  const renderEyebrow = () => {
    if (!eyebrow.trim()) return null;
    return eyebrowPath ? (
      <EditableText
        as="p"
        path={eyebrowPath}
        value={eyebrow}
        label="Section Eyebrow"
        className="eyebrow"
      />
    ) : (
      <p className="eyebrow">{eyebrow}</p>
    );
  };

  const renderTitleLines = () =>
    title.map((t, idx) =>
      titlePath ? (
        <EditableText
          key={idx}
          as="span"
          path={`${titlePath}.${idx}`}
          value={t}
          label={`Section Title (Line ${idx + 1})`}
          className="block"
        />
      ) : (
        <span key={idx} className="block">
          {t}
        </span>
      ),
    );

  if (align === "split") {
    return (
      <div className={cn("grid gap-6 md:grid-cols-12 md:items-end md:gap-8", className)}>
        <Reveal className="min-w-0 md:col-span-7">
          {renderEyebrow()}
          <h2
            className={cn(
              "mt-4 break-words font-display text-[clamp(1.75rem,7.2vw,5.6rem)] leading-[0.96] font-semibold tracking-[0.04em] brass-text sm:mt-5",
              titleClassName,
            )}
          >
            {renderTitleLines()}
          </h2>
        </Reveal>
        {intro && (
          <Reveal delay={150} className="min-w-0 md:col-span-5 md:pb-3">
            {introPath ? (
              <EditableText
                as="p"
                multiline
                path={introPath}
                value={intro}
                label="Section Intro"
                className="lead-serif text-[clamp(1.15rem,2.4vw,1.65rem)] text-ivory/85"
              />
            ) : (
              <p className="lead-serif text-[clamp(1.15rem,2.4vw,1.65rem)] text-ivory/85">{intro}</p>
            )}
          </Reveal>
        )}
      </div>
    );
  }
  const centered = align === "center";
  return (
    <Reveal className={cn(centered && "mx-auto text-center", "min-w-0 max-w-4xl", className)}>
      {renderEyebrow()}
      <h2
        className={cn(
          "mt-4 break-words font-display text-[clamp(1.75rem,7.2vw,5.6rem)] leading-[0.96] font-semibold tracking-[0.04em] brass-text sm:mt-5",
          titleClassName,
        )}
      >
        {renderTitleLines()}
      </h2>
      {intro &&
        (introPath ? (
          <EditableText
            as="p"
            multiline
            path={introPath}
            value={intro}
            label="Section Intro"
            className={cn(
              "mt-5 lead-serif text-[clamp(1.15rem,2.4vw,1.65rem)] text-ivory/85 sm:mt-7",
              centered ? "mx-auto max-w-2xl" : "max-w-2xl",
            )}
          />
        ) : (
          <p
            className={cn(
              "mt-5 lead-serif text-[clamp(1.15rem,2.4vw,1.65rem)] text-ivory/85 sm:mt-7",
              centered ? "mx-auto max-w-2xl" : "max-w-2xl",
            )}
          >
            {intro}
          </p>
        ))}
    </Reveal>
  );
}
