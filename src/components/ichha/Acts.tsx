import { useState } from "react";
import {
  Check,
  Copy,
  FileText,
  Instagram,
  Mail,
  Phone,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdmin } from "./AdminContext";
import { defaultImages } from "./assets";
import { EditBadge, EditableText, ImageEditButton } from "./Editable";
import { Emblem } from "./Emblem";
import { ActDivider, Corners, Rule } from "./Ornament";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";
import { ImageCarousel } from "./ImageCarousel";
import { TimeExchangeDial } from "./TimeExchangeDial";
import eiichiroOdaSignature from "@/assets/eiichiro-oda-signature.png";

/* ---------------- 01 The Series ---------------- */
export function Series() {
  const { data } = useAdmin();
  const s = data.series;

  return (
    <section
      id="series"
      data-section="THE SERIES"
      className="velvet-ground relative px-4 py-16 sm:px-6 sm:py-24 md:py-32"
    >
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.1fr_1fr] md:gap-20">
        <div className="min-w-0">
          <SectionHead
            eyebrow={s.eyebrow}
            title={s.title}
            intro={s.intro}
            eyebrowPath="series.eyebrow"
            titlePath="series.title"
            introPath="series.intro"
          />
          <div className="mt-8 space-y-5 text-[1rem] leading-[1.78] text-ivory/80 sm:mt-10 sm:text-[1.05rem] sm:leading-[1.8]">
            {s.paragraphs.map((p, i) => (
              <Reveal key={i} delay={i * 80}>
                <EditableText
                  as="p"
                  multiline
                  path={`series.paragraphs.${i}`}
                  value={p}
                  label={`Series Paragraph ${i + 1}`}
                  className={i === 0 ? "drop-cap" : undefined}
                />
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal
          mode="light"
          className="wood relative self-start p-5 outline-1 outline-brass/40 outline-offset-[-8px] sm:p-8 md:mt-24"
        >
          <Corners />
          <p className="eyebrow text-center">Four stories</p>
          <ol className="mt-5 divide-y divide-brass/20 sm:mt-6">
            {s.stories.map((st, idx) => (
              <li key={st.no} className="flex gap-4 py-4 sm:gap-5 sm:py-5">
                <EditableText
                  as="span"
                  path={`series.stories.${idx}.no`}
                  value={st.no}
                  label={`Story ${idx + 1} Number`}
                  className="shrink-0 font-display text-2xl font-bold brass-text sm:text-3xl"
                />
                <div className="min-w-0">
                  <EditableText
                    as="p"
                    path={`series.stories.${idx}.name`}
                    value={st.name}
                    label={`Story ${idx + 1} Name`}
                    className="font-display text-[1rem] font-semibold tracking-[0.1em] text-ivory sm:text-[1.05rem] sm:tracking-[0.12em]"
                  />
                  <EditableText
                    as="p"
                    multiline
                    path={`series.stories.${idx}.line`}
                    value={st.line}
                    label={`Story ${idx + 1} Tagline`}
                    className="mt-1 lead-serif text-[1.02rem] text-ivory/75 sm:text-[1.1rem]"
                  />
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- 02 Episodes ---------------- */
function Gate({
  g,
  basePath,
  onEnter,
}: {
  g: {
    kicker: string;
    title: readonly string[];
    note: string | null;
    button: string;
  };
  basePath: string;
  onEnter: () => void;
}) {
  return (
    <Reveal className="relative mx-auto mt-14 max-w-3xl overflow-hidden text-center sm:mt-20">
      <div className="velvet-ground relative border-y border-brass/40 px-4 py-12 sm:px-6 sm:py-16">
        <Emblem className="mx-auto size-14 sm:size-16" />
        <EditableText
          as="p"
          path={`${basePath}.kicker`}
          value={g.kicker}
          label="Gate Kicker"
          className="eyebrow mt-5 sm:mt-6"
        />
        <h3 className="mt-4 font-display text-[clamp(1.5rem,5vw,3rem)] leading-[1.08] font-bold tracking-[0.06em] brass-text">
          <EditableText
            as="span"
            path={`${basePath}.title.0`}
            value={g.title[0] ?? ""}
            label="Gate Title Line 1"
            className="block"
          />
          <EditableText
            as="span"
            path={`${basePath}.title.1`}
            value={g.title[1] ?? ""}
            label="Gate Title Line 2"
            className="block"
          />
        </h3>
        {g.note && (
          <EditableText
            as="p"
            multiline
            path={`${basePath}.note`}
            value={g.note}
            label="Gate Note"
            className="mx-auto mt-4 max-w-md lead-serif text-[1.08rem] text-ivory/75 sm:text-[1.15rem]"
          />
        )}
        <div className="mt-7 inline-flex items-center gap-2 sm:mt-8">
          <button type="button" onClick={onEnter} className="brass-button">
            {g.button}
          </button>
          <EditBadge
            path={`${basePath}.button`}
            value={g.button}
            label="Gate Button"
          />
        </div>
      </div>
    </Reveal>
  );
}

function PartReveal({
  p,
  basePath,
  pageTitleIndices,
}: {
  p: {
    eyebrow: string;
    title: readonly string[];
    intro: string;
    pill?: string;
    lead?: string;
    small?: string | null;
    pages?: readonly { pill: string; lead: string }[];
  };
  basePath: string;
  pageTitleIndices?: readonly [number, number];
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const title = pageTitleIndices
    ? [
        p.title[0] ?? "CHARITHA",
        "×",
        p.title[2] ?? p.title[1]?.replace(/^\s*×\s*/, "") ?? "PAPAIAH",
      ]
    : p.title;
  const currentTitleIndex = pageTitleIndices?.[pageIndex];
  const currentPage = p.pages?.[pageIndex];
  const contentPath = currentPage ? `${basePath}.pages.${pageIndex}` : basePath;
  const pill = currentPage?.pill ?? p.pill;
  const lead = currentPage?.lead ?? p.lead;
  const pageCount = p.pages?.length ?? 0;

  return (
    <div className="curtain-rise mx-auto mt-14 grid max-w-6xl gap-5 sm:mt-20 sm:gap-6 md:grid-cols-[15rem_1fr]">
      <div className="min-w-0 md:col-start-2">
        <SectionHead
          eyebrow={p.eyebrow}
          title={title}
          intro={p.intro}
          align="center"
          eyebrowPath={`${basePath}.eyebrow`}
          titlePath={`${basePath}.title`}
          introPath={`${basePath}.intro`}
        />
        <div className="parchment relative mt-8 w-full px-5 py-8 text-left sm:mt-10 sm:px-10 sm:py-12 md:px-16 md:py-14">
          {currentTitleIndex !== undefined && (
            <EditableText
              as="h3"
              path={`${basePath}.title.${currentTitleIndex}`}
              value={title[currentTitleIndex] ?? ""}
              label={`Part 2 Page ${pageIndex + 1} Heading`}
              className="text-center font-display text-[clamp(1.5rem,4vw,2.5rem)] font-bold tracking-[0.08em] text-ink"
            />
          )}
          {pill && (
            <EditableText
              as="p"
              path={`${contentPath}.pill`}
              value={pill}
              label="Part Pill"
              className="engraved text-[0.68rem] tracking-[0.26em] text-ink-soft sm:text-[0.7rem] sm:tracking-[0.3em]"
            />
          )}
          {lead && (
            <EditableText
              as="p"
              multiline
              path={`${contentPath}.lead`}
              value={lead}
              label="Part Lead"
              className="mt-4 font-serif text-[1.18rem] leading-relaxed text-ink sm:text-[1.3rem]"
            />
          )}
          {p.small && !pageTitleIndices && (
            <p className="mt-5 inline-flex items-center gap-2 border border-ink/25 px-3.5 py-2 text-[0.82rem] text-ink-soft sm:mt-6 sm:px-4 sm:text-[0.85rem]">
              <span aria-hidden>⌧</span>
              <EditableText
                as="span"
                multiline
                path={`${basePath}.small`}
                value={p.small}
                label="Part Footnote"
              />
            </p>
          )}
          {p.pages ? (
            <nav
              aria-label="Part 2 page navigation"
              className="mt-8 flex items-center justify-between gap-2 border-t border-ink/20 pt-5 sm:mt-10 sm:gap-4 sm:pt-6"
            >
              <button
                type="button"
                aria-label="Previous Part 2 page"
                disabled={pageIndex === 0}
                onClick={() =>
                  setPageIndex((current) => Math.max(0, current - 1))
                }
                className="min-h-11 min-w-28 border border-ink/25 bg-ink/5 px-3 py-2 font-display text-[0.7rem] font-semibold tracking-[0.16em] text-ink transition-colors hover:border-ink/50 hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-55 sm:text-[0.72rem] sm:tracking-[0.2em]"
              >
                ← PREVIOUS
              </button>
              <Emblem className="size-8 shrink-0 opacity-70" />
              <button
                type="button"
                aria-label="Next Part 2 page"
                disabled={pageIndex === pageCount - 1}
                onClick={() =>
                  setPageIndex((current) =>
                    Math.min(pageCount - 1, current + 1),
                  )
                }
                className="min-h-11 min-w-28 border border-ink/25 bg-ink/5 px-3 py-2 font-display text-[0.7rem] font-semibold tracking-[0.16em] text-ink transition-colors hover:border-ink/50 hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-55 sm:text-[0.72rem] sm:tracking-[0.2em]"
              >
                NEXT →
              </button>
            </nav>
          ) : (
            <footer className="mt-8 flex items-center justify-center border-t border-ink/20 pt-5 sm:mt-10 sm:pt-6">
              <Emblem className="size-8 shrink-0 opacity-70" />
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}

export function Episodes() {
  const { data } = useAdmin();
  const e = data.episodic;
  const eps = e.episodes;
  const [i, setI] = useState(0);
  const [part, setPart] = useState(1);
  const ep = eps[i]!;
  const go = (n: number) => {
    setI(n);
    document
      .getElementById("folio")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="episodic"
      data-section="STORIES"
      className="relative bg-night px-4 py-16 sm:px-6 sm:py-24 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead
          eyebrow={e.eyebrow}
          title={e.title}
          intro={e.intro}
          align="split"
          eyebrowPath="episodic.eyebrow"
          titlePath="episodic.title"
          introPath="episodic.intro"
        />
        <Reveal className="mt-10 border-l-2 border-brass/60 pl-4 sm:mt-14 sm:pl-6">
          <EditableText
            as="p"
            path="episodic.part1.pill"
            value={e.part1.pill}
            label="Part 1 Pill"
            className="engraved text-[0.68rem] tracking-[0.26em] text-brass sm:text-[0.7rem] sm:tracking-[0.3em]"
          />
          <EditableText
            as="p"
            path="episodic.part1.title"
            value={e.part1.title}
            label="Part 1 Title"
            className="mt-2 font-display text-xl font-semibold tracking-[0.08em] text-ivory sm:text-2xl sm:tracking-[0.1em]"
          />
          <EditableText
            as="p"
            multiline
            path="episodic.part1.lead"
            value={e.part1.lead}
            label="Part 1 Lead"
            className="mt-3 max-w-2xl lead-serif text-[1.08rem] text-ivory/75 sm:text-[1.2rem]"
          />
        </Reveal>

        <div
          id="folio"
          className="mt-10 grid scroll-mt-20 gap-5 sm:mt-12 sm:gap-6 md:grid-cols-[15rem_1fr]"
        >
          <div className="min-w-0">
            {/* index of the archive */}
            <p
              id="episode-swipe-hint"
              className="mb-2 flex items-center justify-between gap-3 border-l-2 border-brass/60 bg-brass/5 px-3 py-2 font-serif text-[0.92rem] italic text-brass-light md:hidden"
            >
              <span>Swipe to see all episodes</span>
              <span
                aria-hidden="true"
                className="font-display not-italic tracking-[0.2em] motion-safe:animate-pulse"
              >
                ← →
              </span>
            </p>
            <nav
              aria-label={data.episodesKicker}
              aria-describedby="episode-swipe-hint"
              className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible md:pb-0"
            >
              {eps.map((x, n) => (
                <div
                  key={x.id}
                  className="flex shrink-0 items-center gap-1 snap-start md:w-full"
                >
                  <button
                    type="button"
                    onClick={() => go(n)}
                    aria-current={n === i}
                    className={cn(
                      "min-w-[8.75rem] flex-1 border-b-2 px-3.5 py-2.5 text-left transition-colors md:min-w-0 md:border-b-0 md:border-l-2 md:px-4 md:py-3",
                      n === i
                        ? "border-brass bg-wood text-ivory"
                        : "border-brass/20 bg-wood-deep/40 text-ivory/60 hover:border-brass/50 hover:text-ivory md:bg-transparent",
                    )}
                  >
                    <span className="block engraved text-[0.6rem] tracking-[0.24em] text-brass sm:text-[0.62rem] sm:tracking-[0.28em]">
                      {x.no}
                    </span>
                    <span className="mt-0.5 block font-serif text-[1.05rem] italic sm:mt-1 sm:text-[1.15rem]">
                      {x.title}
                    </span>
                  </button>
                </div>
              ))}
            </nav>
          </div>

          {/* the folio page */}
          <article
            key={ep.id}
            className="folio-turn parchment relative min-w-0 px-5 py-8 shadow-[0_30px_80px_-30px_oklch(0_0_0/.9)] sm:px-10 sm:py-12 md:px-16 md:py-14"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/20 pb-4 sm:gap-3 sm:pb-5">
              <p className="engraved text-[0.66rem] tracking-[0.26em] text-ink-soft sm:text-[0.7rem] sm:tracking-[0.32em]">
                <EditableText
                  as="span"
                  path={`episodic.episodes.${i}.no`}
                  value={ep.no}
                  label="Episode Number"
                />{" "}
                ·{" "}
                <EditableText
                  as="span"
                  path={`episodic.episodes.${i}.tag`}
                  value={ep.tag}
                  label="Episode Tag"
                />
              </p>
              <p className="font-display text-[0.68rem] tracking-[0.26em] text-ink-soft sm:text-[0.7rem] sm:tracking-[0.3em]">
                {i + 1} / {eps.length}
              </p>
            </div>
            <EditableText
              as="h3"
              path={`episodic.episodes.${i}.title`}
              value={ep.title}
              label="Episode Title"
              className="mt-5 font-display text-[clamp(1.6rem,4.5vw,3rem)] font-bold leading-tight tracking-[0.04em] text-ink sm:mt-6"
            />
            <div className="mt-6 space-y-4 font-serif text-[1.08rem] leading-[1.7] text-ink sm:mt-7 sm:space-y-5 sm:text-[1.22rem]">
              {ep.paragraphs.map((p, n) => (
                <EditableText
                  key={n}
                  as="p"
                  multiline
                  path={`episodic.episodes.${i}.paragraphs.${n}`}
                  value={p}
                  label={`${ep.no} Paragraph ${n + 1}`}
                  className={n === 0 ? "drop-cap" : undefined}
                />
              ))}
            </div>
            <div className="mt-8 flex items-center justify-between gap-2 border-t border-ink/20 pt-5 sm:mt-10 sm:gap-4 sm:pt-6">
              <button
                type="button"
                disabled={i === 0}
                onClick={() => go(i - 1)}
                className="min-h-11 min-w-28 border border-ink/25 bg-ink/5 px-3 py-2 font-display text-[0.7rem] font-semibold tracking-[0.16em] text-ink transition-colors hover:border-ink/50 hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-55 sm:text-[0.72rem] sm:tracking-[0.2em]"
              >
                ← PREVIOUS
              </button>
              <Emblem className="size-8 shrink-0 opacity-70" />
              <button
                type="button"
                disabled={i === eps.length - 1}
                onClick={() => go(i + 1)}
                className="min-h-11 min-w-28 border border-ink/25 bg-ink/5 px-3 py-2 font-display text-[0.7rem] font-semibold tracking-[0.16em] text-ink transition-colors hover:border-ink/50 hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-55 sm:text-[0.72rem] sm:tracking-[0.2em]"
              >
                NEXT →
              </button>
            </div>
          </article>
        </div>

        {part === 1 && (
          <Gate
            g={e.gate1}
            basePath="episodic.gate1"
            onEnter={() => setPart(2)}
          />
        )}
        {part >= 2 && (
          <PartReveal
            p={e.part2}
            basePath="episodic.part2"
            pageTitleIndices={[0, 2]}
          />
        )}
        {part === 2 && (
          <Gate
            g={e.gate2}
            basePath="episodic.gate2"
            onEnter={() => setPart(3)}
          />
        )}
        {part >= 3 && <PartReveal p={e.part3} basePath="episodic.part3" />}
      </div>
    </section>
  );
}

/* ---------------- 03 Characters ---------------- */
const TREE_ORDER = [
  "PAPAIAH",
  "THRINADH & DHARANI",
  "KAMAL & JANU",
  "CHARITHA",
];

export function Characters() {
  const { data } = useAdmin();
  const c = data.characters;
  const img = data.images;
  const [g, setG] = useState(0);
  const group = c.groups[g]!;
  const groupIdxByTree = (treeIdx: number) => {
    const defaultTitle = TREE_ORDER[treeIdx]!;
    const match = c.groups.findIndex(
      (x) => x.title.toUpperCase() === defaultTitle,
    );
    return match >= 0 ? match : Math.min(treeIdx, c.groups.length - 1);
  };

  const node = (treeIdx: number) => {
    const targetIdx = groupIdxByTree(treeIdx);
    const label = c.groups[targetIdx]?.title ?? TREE_ORDER[treeIdx]!;
    const active = g === targetIdx;
    return (
      <button
        type="button"
        onClick={() => setG(targetIdx)}
        aria-pressed={active}
        aria-label={`Show details for ${label}`}
        aria-controls="character-details"
        className={cn(
          "flex min-h-12 w-full items-center gap-2 border px-3 py-2.5 font-display text-[0.74rem] font-semibold tracking-[0.06em] transition-colors sm:px-4 sm:text-[0.8rem] sm:tracking-[0.1em]",
          active
            ? "border-brass bg-brass/15 text-ivory"
            : "border-brass/30 text-brass-light/85 hover:border-brass",
        )}
      >
        <span className="min-w-0 flex-1 text-center leading-tight">
          {label}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full border text-sm leading-none",
            active
              ? "border-brass bg-brass text-night"
              : "border-brass/35 text-brass-light",
          )}
        >
          {active ? "↓" : "›"}
        </span>
      </button>
    );
  };
  const stillIndex = [0, 1, 2, 3][g] ?? 0;

  return (
    <section
      id="characters"
      data-section="THE PEOPLE"
      className="velvet-ground relative px-4 py-16 sm:px-6 sm:py-24 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead
          eyebrow={c.eyebrow}
          title={c.title}
          intro={c.intro}
          align="center"
          eyebrowPath="characters.eyebrow"
          titlePath="characters.title"
          introPath="characters.intro"
        />

        <Reveal className="mx-auto mt-10 max-w-3xl text-center sm:mt-14">
          <EditableText
            as="p"
            path="characters.family.eyebrow"
            value={c.family.eyebrow}
            label="Family Tree Eyebrow"
            className="eyebrow"
          />
          <EditableText
            as="p"
            path="characters.family.title"
            value={c.family.title}
            label="Family Tree Title"
            className="mt-2 font-display text-lg tracking-[0.18em] text-ivory sm:text-xl sm:tracking-[0.2em]"
          />
          <div className="mt-6 flex w-full flex-col items-center sm:mt-8">
            <div className="flex w-full max-w-[26rem] flex-col items-center">
              {node(0)}
              <span className="h-5 w-px bg-brass/50 sm:h-7" />
              {node(1)}
              <span className="h-5 w-px bg-brass/50 sm:h-7" />
              <div className="w-full">
                <div className="mx-auto h-px w-1/2 bg-brass/50" />
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                  <div className="flex flex-col items-center">
                    <span className="h-4 w-px bg-brass/50 sm:h-6" />
                    {node(2)}
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="h-4 w-px bg-brass/50 sm:h-6" />
                    {node(3)}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <EditableText
            as="p"
            path="characters.family.childrenNote"
            value={c.family.childrenNote}
            label="Family Children Note"
            className="mt-4 lead-serif text-[0.98rem] text-ivory/65 sm:text-[1rem]"
          />
          <EditableText
            as="p"
            multiline
            path="characters.family.note"
            value={c.family.note}
            label="Family Note"
            className="mx-auto mt-3 max-w-xl text-[0.92rem] text-ivory/70 sm:text-[0.95rem]"
          />
        </Reveal>

        <div
          key={group.title}
          id="character-details"
          className="folio-turn mt-10 grid gap-7 sm:mt-16 sm:gap-8 md:grid-cols-[0.9fr_1.1fr] md:gap-10"
        >
          <figure className="frame-carved relative self-start">
            <ImageEditButton
              label={`${group.title} Still Image`}
              urlPath={`images.stills.${stillIndex}`}
              currentUrl={img.stills[stillIndex] ?? ""}
              defaultUrl={defaultImages.stills[stillIndex] ?? ""}
              className="absolute top-4 right-4"
            />
            <ImageCarousel
              label={`${group.title} still`}
              currentUrl={img.stills[stillIndex] ?? ""}
              currentAlt={img.stillAlts[stillIndex] ?? ""}
              defaultUrl={defaultImages.stills[stillIndex] ?? ""}
              gallerySlides={img.galleries[`images.stills.${stillIndex}`] ?? []}
              intervalSeconds={img.slideIntervalSeconds}
              maintainMaxSlideHeight
              className="w-full"
              imageClassName="w-full object-contain"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/95 via-night/70 to-transparent p-4 sm:p-6">
              <EditableText
                as="p"
                path={`characters.groups.${g}.title`}
                value={group.title}
                label="Character Group Title"
                className="font-display text-xl font-bold tracking-[0.08em] brass-text sm:text-2xl sm:tracking-[0.1em]"
              />
            </figcaption>
          </figure>
          <div className="min-w-0">
            <EditableText
              as="p"
              multiline
              path={`characters.groups.${g}.desc`}
              value={group.desc}
              label="Character Group Description"
              className="lead-serif text-[1.15rem] text-ivory/85 sm:text-[1.3rem]"
            />
            <Rule className="my-6 sm:my-8" />
            <div className="space-y-3">
              {group.profiles.map((p, n) => (
                <details
                  key={p.name + n}
                  open={n === 0}
                  className="group wood border border-brass/25 open:border-brass/50"
                >
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
                    <span className="min-w-0">
                      <EditableText
                        as="span"
                        path={`characters.groups.${g}.profiles.${n}.name`}
                        value={p.name}
                        label="Character Name"
                        className="block font-display text-[1.02rem] font-semibold tracking-[0.1em] text-ivory sm:text-[1.1rem] sm:tracking-[0.16em]"
                      />
                      <EditableText
                        as="span"
                        path={`characters.groups.${g}.profiles.${n}.meta`}
                        value={p.meta}
                        label="Character Meta"
                        className="mt-1 block font-serif text-[1rem] italic text-brass-light/80 sm:text-[1.05rem]"
                      />
                    </span>
                    <span
                      aria-hidden
                      className="shrink-0 font-display text-xl text-brass transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <div className="space-y-3.5 px-4 pb-5 text-[0.96rem] leading-[1.72] text-ivory/80 sm:space-y-4 sm:px-6 sm:pb-6 sm:text-[1rem] sm:leading-[1.75]">
                    {p.paragraphs.map((x, k) => (
                      <p key={k}>
                        {"label" in x && x.label && (
                          <EditableText
                            as="strong"
                            path={`characters.groups.${g}.profiles.${n}.paragraphs.${k}.label`}
                            value={x.label}
                            label="Paragraph Label"
                            className="mr-1 font-semibold text-brass-light"
                          />
                        )}
                        <EditableText
                          as="span"
                          multiline
                          path={`characters.groups.${g}.profiles.${n}.paragraphs.${k}.text`}
                          value={x.text}
                          label={`${p.name} Paragraph ${k + 1}`}
                        />
                      </p>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 04 Mood ---------------- */
export function Mood() {
  const { data } = useAdmin();
  const m = data.mood;
  const img = data.images;

  return (
    <section
      id="mood"
      data-section="THE WORLD"
      className="relative bg-night px-4 py-16 sm:px-6 sm:py-24 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead
          eyebrow={m.eyebrow}
          title={m.title}
          titleClassName="whitespace-nowrap"
          intro={m.intro}
          align="split"
          eyebrowPath="mood.eyebrow"
          titlePath="mood.title"
          introPath="mood.intro"
        />
        <div className="mt-12 space-y-14 sm:mt-16 sm:space-y-20 md:space-y-28">
          {m.worlds.slice(0, 3).map((w, n) => (
            <Reveal
              key={w.pill + n}
              mode="light"
              className={cn(
                "grid items-center gap-7 md:grid-cols-[1.4fr_1fr] md:gap-14",
                n % 2 && "md:grid-cols-[1fr_1.4fr]",
              )}
            >
              <figure
                className={cn("frame-carved relative", n % 2 && "md:order-2")}
              >
                <ImageEditButton
                  label={`Mood World ${n + 1} Image`}
                  urlPath={`images.worlds.${n}`}
                  currentUrl={img.worlds[n] ?? ""}
                  defaultUrl={defaultImages.worlds[n] ?? ""}
                  className="absolute top-4 right-4"
                />
                <ImageCarousel
                  label={`Mood world ${n + 1}`}
                  currentUrl={img.worlds[n] ?? ""}
                  currentAlt={img.worldAlts[n] ?? ""}
                  defaultUrl={defaultImages.worlds[n] ?? ""}
                  gallerySlides={img.galleries[`images.worlds.${n}`] ?? []}
                  intervalSeconds={img.slideIntervalSeconds}
                  className="aspect-[3/2] w-full"
                  imageClassName="size-full object-cover"
                />
              </figure>
              <div className="min-w-0">
                <h3 className="font-display text-[clamp(1.55rem,4vw,2.8rem)] leading-[1.06] font-bold tracking-[0.06em] text-ivory">
                  <EditableText
                    as="span"
                    path={`mood.worlds.${n}.title.0`}
                    value={w.title[0] ?? ""}
                    label={`World ${n + 1} Title Word 1`}
                  />{" "}
                  <EditableText
                    as="span"
                    path={`mood.worlds.${n}.title.1`}
                    value={w.title[1] ?? ""}
                    label={`World ${n + 1} Title Word 2`}
                    className="brass-text"
                  />
                </h3>
                <EditableText
                  as="p"
                  multiline
                  path={`mood.worlds.${n}.text`}
                  value={w.text}
                  label={`World ${n + 1} Description`}
                  className="mt-4 text-[0.98rem] leading-[1.76] text-ivory/75 sm:mt-5 sm:text-[1.02rem] sm:leading-[1.8]"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 05 Technicalities ---------------- */
export function Technical() {
  const { data } = useAdmin();
  const t = data.technical;

  return (
    <section
      id="technical"
      data-section="GAME's CURRENCY"
      className="velvet-ground relative px-4 py-16 sm:px-6 sm:py-24 md:py-32"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16">
        <div className="min-w-0">
          <SectionHead
            eyebrow={t.eyebrow}
            title={t.title}
            intro={t.intro}
            titleClassName="text-[clamp(1.75rem,6.4vw,5.6rem)] tracking-[0.02em] md:text-[clamp(1.75rem,7.2vw,5.6rem)]"
            eyebrowPath="technical.eyebrow"
            titlePath="technical.title"
            introPath="technical.intro"
          />
          <div className="mt-8 space-y-5 text-[0.98rem] leading-[1.76] text-ivory/80 sm:mt-10 sm:text-[1.03rem] sm:leading-[1.8]">
            {t.paragraphs.map((p, i) => (
              <Reveal key={i}>
                <EditableText
                  as="p"
                  multiline
                  path={`technical.paragraphs.${i}`}
                  value={p}
                  label={`Technical Paragraph ${i + 1}`}
                />
              </Reveal>
            ))}
          </div>
        </div>
        <div className="md:sticky md:top-24 md:self-start">
          <TimeExchangeDial />
          <ol className="mt-10 space-y-0 sm:mt-12">
            {t.steps.map((s, n) => (
              <Reveal
                as="li"
                key={s.no}
                delay={n * 120}
                className="relative flex gap-4 border-l border-brass/40 pb-7 pl-5 last:pb-0 sm:gap-5 sm:pb-8 sm:pl-6"
              >
                <span className="absolute -left-[7px] top-1 size-3.5 rotate-45 border border-brass bg-night" />
                <div className="min-w-0">
                  <p className="font-display text-[0.9rem] font-semibold tracking-[0.15em] text-ivory sm:text-[0.95rem] sm:tracking-[0.18em]">
                    <EditableText
                      as="span"
                      path={`technical.steps.${n}.no`}
                      value={s.no}
                      label={`Step ${n + 1} Number`}
                      className="text-brass"
                    />{" "}
                    ·{" "}
                    <EditableText
                      as="span"
                      path={`technical.steps.${n}.name`}
                      value={s.name}
                      label={`Step ${n + 1} Name`}
                    />
                  </p>
                  <EditableText
                    as="p"
                    multiline
                    path={`technical.steps.${n}.text`}
                    value={s.text}
                    label={`Step ${n + 1} Text`}
                    className="mt-1.5 text-[0.94rem] leading-relaxed text-ivory/75 sm:mt-2 sm:text-[0.98rem]"
                  />
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 06 Director notes / 07 Director ---------------- */
function Reserved({
  eyebrow,
  title,
  text,
  basePath,
}: {
  eyebrow: string;
  title: string;
  text: string;
  basePath: string;
}) {
  return (
    <Reveal className="relative border border-brass/25 p-5 transition-colors hover:border-brass/60 sm:p-7">
      <EditableText
        as="p"
        path={`${basePath}.eyebrow`}
        value={eyebrow}
        label="Block Eyebrow"
        className="eyebrow"
      />
      <EditableText
        as="p"
        path={`${basePath}.title`}
        value={title}
        label="Block Title"
        className="mt-2.5 font-display text-[1.08rem] font-semibold tracking-[0.14em] text-ivory sm:mt-3 sm:text-[1.15rem] sm:tracking-[0.16em]"
      />
      <EditableText
        as="p"
        multiline
        path={`${basePath}.text`}
        value={text}
        label="Block Text"
        className="mt-2.5 font-serif text-[1.05rem] italic text-ivory/70 sm:mt-3 sm:text-[1.1rem]"
      />
      <p className="mt-4 engraved text-[0.6rem] tracking-[0.3em] text-brass/70 sm:mt-5 sm:tracking-[0.34em]">
        — Reserved —
      </p>
    </Reveal>
  );
}

export function DirectorNotes() {
  const { data, isAdmin, applyFieldUpdate } = useAdmin();
  const d = data.directorNotes;
  const [copyFeedback, setCopyFeedback] = useState<{
    index: number;
    message: string;
  } | null>(null);
  const swaContactIndex = d.contacts.findIndex(
    (contact) => contact.type === "swa-id",
  );
  const swaContact = d.contacts[swaContactIndex] ?? null;
  const scriptContactIndex = d.contacts.findIndex(
    (contact) => contact.type === "script-reference",
  );
  const scriptContact = d.contacts[scriptContactIndex] ?? null;
  const identificationDetails = [
    { contact: swaContact, index: swaContactIndex },
    { contact: scriptContact, index: scriptContactIndex },
  ];
  const portraitUrl = data.images.directorPortrait;
  const portraitSlides = data.images.galleries["images.directorPortrait"] ?? [];

  return (
    <section
      id="my-ichha"
      data-section="ABOUT ME AND MY ICHHĀ"
      className="velvet-ground relative px-4 py-16 sm:px-6 sm:py-24 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead
          eyebrow={d.eyebrow}
          title={d.title}
          intro={d.intro}
          align="center"
          eyebrowPath="directorNotes.eyebrow"
          titlePath="directorNotes.title"
          introPath="directorNotes.intro"
        />
        <div className="mt-10 grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-14">
          <div className="mx-auto w-full max-w-[16rem] space-y-4 sm:max-w-xs md:mx-0">
            <Reveal
              mode="light"
              className="frame-carved relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden border border-brass/40 p-3"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-[7px] z-30 border border-brass/55"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-[11px] z-30 border border-brass/20"
              />
              <ImageEditButton
                label="Director Portrait Image"
                urlPath="images.directorPortrait"
                currentUrl={portraitUrl}
                defaultUrl=""
                className="absolute top-3 right-3"
              />
              {portraitUrl || portraitSlides.length > 0 ? (
                <ImageCarousel
                  label="Director portrait"
                  currentUrl={portraitUrl}
                  currentAlt="Director portrait"
                  gallerySlides={portraitSlides}
                  intervalSeconds={data.images.slideIntervalSeconds}
                  className="size-full"
                  imageClassName="size-full object-cover"
                />
              ) : (
                <>
                  <Corners />
                  <div className="text-center">
                    <Emblem className="mx-auto size-14 opacity-60 sm:size-16" />
                    <p className="mt-4 engraved text-[0.62rem] tracking-[0.34em] text-brass/80">
                      Portrait reserved
                    </p>
                  </div>
                </>
              )}
            </Reveal>
            <div className="border border-brass/30 bg-wood-deep/70 px-2 shadow-[inset_0_0_0_1px_oklch(0.73_0.11_78/.08)]">
              {d.contacts.map((contact, index) => {
                if (
                  contact.type === "script-reference" ||
                  contact.type === "swa-id" ||
                  (!isAdmin && !contact.value.trim())
                ) {
                  return null;
                }

                const href =
                  contact.type === "phone"
                    ? `tel:${contact.value.replace(/[^\d+]/g, "")}`
                    : contact.type === "instagram"
                      ? `https://www.instagram.com/${encodeURIComponent(contact.value.trim().replace(/^@/, ""))}/`
                      : contact.type === "email"
                        ? `mailto:${contact.value}`
                        : null;
                const Icon =
                  contact.type === "phone"
                    ? Phone
                    : contact.type === "instagram"
                      ? Instagram
                      : contact.type === "email"
                        ? Mail
                        : FileText;
                const icon = (
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-brass/45 bg-night/55 text-brass-light">
                    <Icon aria-hidden size={17} />
                  </span>
                );
                const copied = copyFeedback?.index === index;

                return (
                  <div
                    key={`${contact.type}-${index}`}
                    className="flex min-h-14 items-center gap-3 border-b border-brass/15 py-2 last:border-b-0"
                  >
                    {href && contact.value ? (
                      <a
                        href={href}
                        aria-label={`Open ${contact.label}`}
                        className="transition-colors hover:brightness-125"
                      >
                        {icon}
                      </a>
                    ) : (
                      icon
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-display text-xs font-semibold tracking-[0.08em] text-brass-light sm:text-[0.82rem]">
                          {contact.label}
                        </p>
                        <EditBadge
                          path={`directorNotes.contacts.${index}.label`}
                          value={contact.label}
                          label={`${contact.label} label`}
                          className="border-brass/35 px-1 py-0.5 text-[0.5rem]"
                        />
                      </div>
                      {href && contact.value ? (
                        <a
                          href={href}
                          aria-label={`Open ${contact.label}: ${contact.value}`}
                          className="block break-all font-display text-[0.78rem] font-semibold tracking-[0.05em] text-ivory/90 transition-colors hover:text-brass-light sm:text-[0.86rem]"
                        >
                          {contact.value}
                        </a>
                      ) : (
                        <p className="break-all font-display text-[0.78rem] font-semibold tracking-[0.05em] text-ivory/90 sm:text-[0.86rem]">
                          {contact.value || (isAdmin ? "Not set" : "")}
                        </p>
                      )}
                      <EditBadge
                        path={`directorNotes.contacts.${index}.value`}
                        value={contact.value}
                        label={contact.label}
                        className="mt-1 border-brass/35 px-1 py-0.5 text-[0.5rem]"
                      />
                    </div>
                    <button
                      type="button"
                      aria-label={copied ? `${contact.label} copied` : `Copy ${contact.label}`}
                      title={`Copy ${contact.label}`}
                      disabled={!contact.value}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(contact.value);
                          setCopyFeedback({
                            index,
                            message: `${contact.label} copied.`,
                          });
                        } catch {
                          setCopyFeedback({
                            index,
                            message: `Could not copy ${contact.label}.`,
                          });
                        }
                      }}
                      className="grid size-9 shrink-0 place-items-center rounded-full border border-brass/35 text-brass-light transition-colors hover:border-brass hover:bg-brass/10 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      {copied ? <Check aria-hidden size={16} /> : <Copy aria-hidden size={16} />}
                    </button>
                  </div>
                );
              })}
              {copyFeedback &&
                d.contacts[copyFeedback.index]?.type !== "script-reference" && (
                <p
                  role="status"
                  aria-live="polite"
                  className="pb-2 font-serif text-xs text-brass-light/80"
                >
                  {copyFeedback.message}
                </p>
                )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    void applyFieldUpdate("directorNotes.contacts", [
                      ...d.contacts,
                      { type: "custom", label: "New detail", value: "" },
                    ]);
                  }}
                  className="my-2 inline-flex min-h-9 items-center gap-2 rounded border border-brass/35 px-3 font-display text-[0.62rem] font-semibold tracking-[0.12em] text-brass-light transition-colors hover:border-brass hover:bg-brass/10"
                >
                  <Plus aria-hidden size={14} />
                  Add contact detail
                </button>
              )}
            </div>
            {identificationDetails.some(
              ({ contact }) => contact && (isAdmin || contact.value.trim()),
            ) && (
              <div
                data-testid="identity-details"
                className="space-y-4 border border-brass/35 bg-wood-deep/70 p-4 shadow-[inset_0_0_0_1px_oklch(0.73_0.11_78/.08)]"
              >
                {identificationDetails.map(({ contact, index }) => {
                  if (!contact || (!isAdmin && !contact.value.trim())) return null;

                  return (
                    <div
                      key={contact.type}
                      className={cn(
                        "flex flex-col items-center text-center",
                        contact.type === "script-reference" &&
                          "border-t border-brass/20 pt-4",
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <h3 className="font-display text-xs font-semibold tracking-[0.08em] text-brass-light sm:text-[0.82rem]">
                            {contact.label}
                          </h3>
                          <EditBadge
                            path={`directorNotes.contacts.${index}.label`}
                            value={contact.label}
                            label={`${contact.label} label`}
                            className="border-brass/35 px-1 py-0.5 text-[0.5rem]"
                          />
                        </div>
                        <p className="break-all font-display text-[0.78rem] font-semibold tracking-[0.05em] text-ivory/90 sm:text-[0.86rem]">
                          {contact.value || (isAdmin ? "Not set" : "")}
                        </p>
                        <EditBadge
                          path={`directorNotes.contacts.${index}.value`}
                          value={contact.value}
                          label={contact.label}
                          className="mt-1 border-brass/35 px-1 py-0.5 text-[0.5rem]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div className="space-y-5 text-[1rem] leading-[1.78] text-ivory/80 sm:text-[1.05rem] sm:leading-[1.8]">
            {d.paragraphs.map((paragraph, index) => (
              <Reveal key={index} delay={index * 80}>
                <EditableText
                  as="p"
                  multiline
                  path={`directorNotes.paragraphs.${index}`}
                  value={paragraph}
                  label={`My ICHHA Paragraph ${index + 1}`}
                  className={index === 0 ? "drop-cap" : undefined}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 08 Ending ---------------- */
export function Ending() {
  const { data, isAdmin, registerBrandClick } = useAdmin();
  const e = data.ending;
  const curtainUrl = data.images.curtain || defaultImages.curtain;

  return (
    <footer
      id="ending"
      data-section="ENDING"
      className={cn(
        "relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-night px-4 py-20 text-center sm:px-6 sm:py-28 md:py-32",
        isAdmin && "pb-32 sm:pb-36",
      )}
    >
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-[12%] bg-cover bg-right opacity-40 sm:w-[18%] sm:opacity-80"
        style={{ backgroundImage: `url(${curtainUrl})` }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-[12%] bg-cover bg-left opacity-40 sm:w-[18%] sm:opacity-80"
        style={{ backgroundImage: `url(${curtainUrl})` }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_50%_at_50%_45%,oklch(0.8_0.14_70/.16),transparent_70%)]" />
      <Reveal mode="light" className="relative mx-auto max-w-xl">
        <Emblem className="mx-auto size-24 sm:size-32" />
        <EditableText
          as="p"
          path="ending.kicker"
          value={e.kicker}
          label="Ending Kicker"
          className="eyebrow mt-6 sm:mt-8"
        />
        <p
          onClick={registerBrandClick}
          className="mt-4 select-none font-display text-[clamp(2.6rem,11vw,5.5rem)] font-bold tracking-[0.08em] brass-text sm:mt-5"
        >
          THE END
        </p>
        <blockquote className="wood relative mx-auto mt-5 w-full max-w-2xl px-5 py-5 shadow-[0_30px_70px_-25px_oklch(0_0_0/.9)] outline-1 outline-brass/50 outline-offset-[-7px] sm:mt-7 sm:px-7 sm:py-6">
          <Corners />
          <div className="relative z-10">
            <EditableText
              as="p"
              multiline
              path="tribute.quote"
              value={data.tribute.quote}
              label="Ending Quote"
              className="font-serif text-[clamp(1.35rem,3vw,2rem)] italic leading-[1.45] text-ivory"
            />
            <p className="mt-3 flex items-center justify-end gap-3 text-brass/80 sm:mt-4">
              <span aria-hidden="true" className="font-serif text-[1.05rem] text-brass/80">—</span>
              <img
                src={eiichiroOdaSignature}
                alt="Eiichiro Oda signature"
                className="mt-1 h-10 w-auto object-contain sm:h-12"
              />
            </p>
          </div>
        </blockquote>
        <EditableText
          as="p"
          multiline
          path="ending.lead"
          value={e.lead}
          label="Ending Lead"
          className="mt-5 max-w-2xl px-5 py-4 engraved text-[0.82rem] leading-[1.8] text-brass/85 sm:mt-7 sm:px-7 sm:py-5 sm:text-[0.88rem]"
        />
        <EditableText
          as="p"
          multiline
          path="ending.closingLine"
          value={e.closingLine}
          label="Ending Closing Line"
          className="mt-6 font-serif text-[clamp(1.35rem,3.2vw,2.1rem)] font-semibold italic leading-[1.35] text-brass-light drop-shadow-[0_0_22px_oklch(0.88_0.12_70/.55)] sm:mt-8"
        />
        <div className="mt-5 inline-flex items-center gap-2 sm:mt-6">
          <a href="#game" className="brass-button">
            {e.button}
          </a>
          <EditBadge
            path="ending.button"
            value={e.button}
            label="Back to Top Button"
          />
        </div>
      </Reveal>
      <ActDivider className="absolute inset-x-4 bottom-8 sm:relative sm:inset-auto sm:mt-20 md:absolute md:inset-x-4 md:bottom-8 md:mt-0" />
    </footer>
  );
}
