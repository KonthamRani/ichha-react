import { useState } from "react";
import { ichha } from "@/content/ichha";
import { cn } from "@/lib/utils";
import { img } from "./assets";
import { Emblem } from "./Emblem";
import { ActDivider, Corners, Rule } from "./Ornament";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";

/* ---------------- 01 The Series ---------------- */
export function Series() {
  const s = ichha.series;
  return (
    <section id="series" data-section="THE SERIES" className="velvet-ground relative px-6 py-28 md:py-36">
      <div className="mx-auto grid max-w-6xl gap-14 md:grid-cols-[1.1fr_1fr] md:gap-20">
        <div>
          <SectionHead eyebrow={s.eyebrow} title={s.title} intro={s.intro} />
          <div className="mt-10 space-y-5 text-[1.05rem] leading-[1.8] text-ivory/80">
            {s.paragraphs.map((p, i) => (
              <Reveal as="p" key={i} delay={i * 80} className={i === 0 ? "drop-cap" : undefined}>{p}</Reveal>
            ))}
          </div>
        </div>
        <Reveal mode="light" className="wood relative self-start p-8 outline-1 outline-brass/40 outline-offset-[-8px] md:mt-24">
          <Corners />
          <p className="eyebrow text-center">Four stories</p>
          <ol className="mt-6 divide-y divide-brass/20">
            {s.stories.map((st) => (
              <li key={st.no} className="flex gap-5 py-5">
                <span className="font-display text-3xl font-bold brass-text">{st.no}</span>
                <div>
                  <p className="font-display text-[1.05rem] font-semibold tracking-[0.12em] text-ivory">{st.name}</p>
                  <p className="mt-1 lead-serif text-[1.1rem] text-ivory/70">{st.line}</p>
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
function Gate({ g, onEnter }: { g: { kicker: string; title: readonly string[]; note: string | null; button: string }; onEnter: () => void }) {
  return (
    <Reveal className="relative mx-auto mt-20 max-w-3xl overflow-hidden text-center">
      <div className="velvet-ground relative border-y border-brass/40 px-6 py-16">
        <Emblem className="mx-auto size-16" />
        <p className="eyebrow mt-6">{g.kicker}</p>
        <h3 className="mt-4 font-display text-[clamp(1.8rem,5vw,3rem)] leading-[1.05] font-bold tracking-[0.06em] brass-text">
          {g.title[0]}<br />{g.title[1]}
        </h3>
        {g.note && <p className="mx-auto mt-4 max-w-md lead-serif text-[1.15rem] text-ivory/75">{g.note}</p>}
        <button type="button" onClick={onEnter} className="brass-button mt-8">{g.button}</button>
      </div>
    </Reveal>
  );
}

function PartReveal({ p }: { p: { eyebrow: string; title: readonly string[]; intro: string; pill: string; lead: string; small: string | null } }) {
  return (
    <div className="curtain-rise mx-auto mt-20 max-w-4xl">
      <SectionHead eyebrow={p.eyebrow} title={p.title} intro={p.intro} align="center" />
      <div className="parchment relative mx-auto mt-10 max-w-2xl px-8 py-10 text-center">
        <p className="engraved text-[0.7rem] tracking-[0.3em] text-ink-soft">{p.pill}</p>
        <p className="mt-4 font-serif text-[1.3rem] leading-relaxed text-ink">{p.lead}</p>
        {p.small && (
          <p className="mt-6 inline-flex items-center gap-2 border border-ink/25 px-4 py-2 text-[0.85rem] text-ink-soft">
            <span aria-hidden>⌧</span> {p.small}
          </p>
        )}
      </div>
    </div>
  );
}

export function Episodes() {
  const e = ichha.episodic;
  const eps = e.episodes;
  const [i, setI] = useState(0);
  const [part, setPart] = useState(1);
  const ep = eps[i]!;
  const go = (n: number) => {
    setI(n);
    document.getElementById("folio")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="episodic" data-section="EPISODIC SYNOPSIS" className="relative bg-night px-5 py-28 md:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHead eyebrow={e.eyebrow} title={e.title} intro={e.intro} align="split" />
        <Reveal className="mt-14 border-l-2 border-brass/60 pl-6">
          <p className="engraved text-[0.7rem] tracking-[0.3em] text-brass">{e.part1.pill}</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-[0.1em] text-ivory">{e.part1.title}</p>
          <p className="mt-3 max-w-2xl lead-serif text-[1.2rem] text-ivory/75">{e.part1.lead}</p>
        </Reveal>

        <div id="folio" className="mt-12 grid scroll-mt-20 gap-6 md:grid-cols-[15rem_1fr]">
          {/* index of the archive */}
          <nav aria-label={ichha.episodesKicker} className="flex gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible">
            {eps.map((x, n) => (
              <button
                key={x.id}
                type="button"
                onClick={() => go(n)}
                aria-current={n === i}
                className={cn(
                  "shrink-0 border-l-2 px-4 py-3 text-left transition-colors",
                  n === i ? "border-brass bg-wood text-ivory" : "border-brass/15 text-ivory/55 hover:border-brass/50 hover:text-ivory",
                )}
              >
                <span className="block engraved text-[0.62rem] tracking-[0.28em] text-brass">{x.no}</span>
                <span className="mt-1 block font-serif text-[1.15rem] italic">{x.title}</span>
              </button>
            ))}
          </nav>

          {/* the folio page */}
          <article key={ep.id} className="folio-turn parchment relative px-6 py-10 shadow-[0_30px_80px_-30px_oklch(0_0_0/.9)] sm:px-12 md:px-16 md:py-14">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ink/20 pb-5">
              <p className="engraved text-[0.7rem] tracking-[0.32em] text-ink-soft">{ep.no} · {ep.tag}</p>
              <p className="font-display text-[0.7rem] tracking-[0.3em] text-ink-soft">{i + 1} / {eps.length}</p>
            </div>
            <h3 className="mt-6 font-display text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-tight tracking-[0.04em] text-ink">{ep.title}</h3>
            <div className="mt-7 space-y-5 font-serif text-[1.22rem] leading-[1.7] text-ink">
              {ep.paragraphs.map((p, n) => (
                <p key={n} className={n === 0 ? "drop-cap" : undefined}>{p}</p>
              ))}
            </div>
            <div className="mt-10 flex items-center justify-between gap-4 border-t border-ink/20 pt-6">
              <button type="button" disabled={i === 0} onClick={() => go(i - 1)} className="font-display text-[0.72rem] tracking-[0.24em] text-ink-soft hover:text-ink disabled:opacity-30">← PREVIOUS</button>
              <Emblem className="size-8 opacity-70" />
              <button type="button" disabled={i === eps.length - 1} onClick={() => go(i + 1)} className="font-display text-[0.72rem] tracking-[0.24em] text-ink-soft hover:text-ink disabled:opacity-30">NEXT →</button>
            </div>
          </article>
        </div>

        {part === 1 && <Gate g={e.gate1} onEnter={() => setPart(2)} />}
        {part >= 2 && <PartReveal p={e.part2} />}
        {part === 2 && <Gate g={e.gate2} onEnter={() => setPart(3)} />}
        {part >= 3 && <PartReveal p={e.part3} />}
      </div>
    </section>
  );
}

/* ---------------- 03 Characters ---------------- */
const TREE = ["PAPAIAH", "THRINADH & DHARANI", "KAMAL & JANU", "CHARITHA"];

export function Characters() {
  const c = ichha.characters;
  const [g, setG] = useState(0);
  const group = c.groups[g]!;
  const pick = (title: string) => setG(c.groups.findIndex((x) => x.title === title));
  const node = (title: string) => (
    <button
      type="button"
      onClick={() => pick(title)}
      aria-pressed={group.title === title}
      className={cn(
        "border px-4 py-2.5 font-display text-[0.72rem] font-semibold tracking-[0.2em] transition-colors sm:text-[0.8rem]",
        group.title === title ? "border-brass bg-brass/15 text-ivory" : "border-brass/30 text-brass-light/80 hover:border-brass",
      )}
    >
      {title}
    </button>
  );
  const stillIndex = [0, 1, 2, 3][g]!;

  return (
    <section id="characters" data-section="CHARACTERS" className="velvet-ground relative px-5 py-28 md:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHead eyebrow={c.eyebrow} title={c.title} intro={c.intro} align="center" />

        <Reveal className="mx-auto mt-14 max-w-3xl text-center">
          <p className="eyebrow">{c.family.eyebrow}</p>
          <p className="mt-2 font-display text-xl tracking-[0.2em] text-ivory">{c.family.title}</p>
          <div className="mt-8 flex flex-col items-center gap-0">
            {node(TREE[0]!)}
            <span className="h-8 w-px bg-brass/50" />
            {node(TREE[1]!)}
            <span className="h-8 w-px bg-brass/50" />
            <span className="h-px w-[min(22rem,70%)] bg-brass/50" />
            <div className="flex w-[min(26rem,100%)] justify-between">
              <div className="flex flex-col items-center"><span className="h-6 w-px bg-brass/50" />{node(TREE[2]!)}</div>
              <div className="flex flex-col items-center"><span className="h-6 w-px bg-brass/50" />{node(TREE[3]!)}</div>
            </div>
          </div>
          <p className="mt-4 lead-serif text-[1rem] text-ivory/60">{c.family.childrenNote}</p>
          <p className="mx-auto mt-3 max-w-xl text-[0.95rem] text-ivory/65">{c.family.note}</p>
        </Reveal>

        <div key={group.title} className="folio-turn mt-16 grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
          <figure className="frame-carved relative self-start">
            <img src={img.stills[stillIndex]} alt={img.stillAlts[stillIndex]} loading="lazy" className="aspect-[4/5] w-full object-cover" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/95 to-transparent p-6">
              <p className="eyebrow">{group.eyebrow}</p>
              <p className="mt-1 font-display text-2xl font-bold tracking-[0.1em] brass-text">{group.title}</p>
            </figcaption>
          </figure>
          <div>
            <p className="lead-serif text-[1.3rem] text-ivory/85">{group.desc}</p>
            <Rule className="my-8" />
            <div className="space-y-3">
              {group.profiles.map((p, n) => (
                <details key={p.name} open={n === 0} className="group wood border border-brass/25 open:border-brass/50">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5">
                    <span>
                      <span className="block font-display text-[1.1rem] font-semibold tracking-[0.16em] text-ivory">{p.name}</span>
                      <span className="mt-1 block font-serif text-[1.05rem] italic text-brass-light/80">{p.meta}</span>
                    </span>
                    <span aria-hidden className="font-display text-xl text-brass transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <div className="space-y-4 px-6 pb-6 text-[1rem] leading-[1.75] text-ivory/80">
                    {p.paragraphs.map((x, k) => (
                      <p key={k}>{"label" in x && x.label && <strong className="font-semibold text-brass-light">{x.label} </strong>}{x.text}</p>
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
  const m = ichha.mood;
  const last = m.worlds[m.worlds.length - 1]!;
  return (
    <section id="mood" data-section="MOOD BOARD" className="relative bg-night px-5 py-28 md:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHead eyebrow={m.eyebrow} title={m.title} intro={m.intro} align="split" />
        <div className="mt-16 space-y-20 md:space-y-28">
          {m.worlds.slice(0, 4).map((w, n) => (
            <Reveal key={w.pill} mode="light" className={cn("grid items-center gap-8 md:grid-cols-[1.4fr_1fr] md:gap-14", n % 2 && "md:grid-cols-[1fr_1.4fr]")}>
              <figure className={cn("frame-carved", n % 2 && "md:order-2")}>
                <img src={img.worlds[n]} alt={img.worldAlts[n]} loading="lazy" className="aspect-[3/2] w-full object-cover" />
              </figure>
              <div>
                <p className="eyebrow">{w.pill}</p>
                <h3 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-[1.05] font-bold tracking-[0.06em] text-ivory">{w.title[0]} <span className="brass-text">{w.title[1]}</span></h3>
                <p className="mt-5 text-[1.02rem] leading-[1.8] text-ivory/75">{w.text}</p>
                <div className="mt-6 flex gap-2" aria-hidden>
                  {w.swatches.map((c) => <span key={c} className="h-10 w-8 border border-brass/30" style={{ background: c }} />)}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-24 text-center">
          <p className="eyebrow">{last.pill}</p>
          <h3 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.8rem)] font-bold tracking-[0.06em] text-ivory">{last.title[0]} <span className="brass-text">{last.title[1]}</span></h3>
          <p className="mx-auto mt-5 max-w-2xl text-[1.02rem] leading-[1.8] text-ivory/75">{last.text}</p>
          <div className="mx-auto mt-10 flex h-28 max-w-4xl border border-brass/40 p-1.5" aria-hidden>
            {last.swatches.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}
          </div>
          <p className="mx-auto mt-8 max-w-xl font-serif text-[1rem] italic text-ivory/55">{m.note}</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- 05 Technicalities ---------------- */
export function Technical() {
  const t = ichha.technical;
  return (
    <section id="technical" data-section="TECHNICALITIES" className="velvet-ground relative px-5 py-28 md:py-36">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <SectionHead eyebrow={t.eyebrow} title={t.title} intro={t.intro} />
          <div className="mt-10 space-y-5 text-[1.03rem] leading-[1.8] text-ivory/80">
            {t.paragraphs.map((p, i) => <Reveal as="p" key={i}>{p}</Reveal>)}
          </div>
        </div>
        <div className="md:sticky md:top-24 md:self-start">
          <Reveal mode="light" className="wood relative mx-auto aspect-square w-full max-w-[26rem] rounded-full border border-brass/50 p-6 shadow-[0_30px_80px_-20px_oklch(0_0_0/.9)]">
            <div className="flex size-full flex-col items-center justify-center rounded-full border border-brass/30 text-center">
              <p className="engraved text-[0.65rem] tracking-[0.34em] text-brass">You give</p>
              <p className="font-display text-[clamp(2.6rem,8vw,3.6rem)] font-bold brass-text">15:00</p>
              <Emblem className="my-2 size-10" />
              <p className="engraved text-[0.65rem] tracking-[0.34em] text-brass">You live</p>
              <p className="font-display text-[clamp(2.6rem,8vw,3.6rem)] font-bold text-game">15:00:00</p>
            </div>
          </Reveal>
          <ol className="mt-12 space-y-0">
            {t.steps.map((s, n) => (
              <Reveal as="li" key={s.no} delay={n * 120} className="relative flex gap-5 border-l border-brass/40 pb-8 pl-6 last:pb-0">
                <span className="absolute -left-[7px] top-1 size-3.5 rotate-45 border border-brass bg-night" />
                <div>
                  <p className="font-display text-[0.95rem] font-semibold tracking-[0.18em] text-ivory"><span className="text-brass">{s.no}</span> · {s.name}</p>
                  <p className="mt-2 text-[0.98rem] leading-relaxed text-ivory/70">{s.text}</p>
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
function Reserved({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <Reveal className="relative border border-brass/25 p-7 transition-colors hover:border-brass/60">
      <p className="eyebrow">{eyebrow}</p>
      <p className="mt-3 font-display text-[1.15rem] font-semibold tracking-[0.16em] text-ivory">{title}</p>
      <p className="mt-3 font-serif text-[1.1rem] italic text-ivory/65">{text}</p>
      <p className="mt-5 engraved text-[0.6rem] tracking-[0.34em] text-brass/70">— Reserved —</p>
    </Reveal>
  );
}

export function DirectorNotes() {
  const d = ichha.directorNotes;
  return (
    <section id="director-notes" data-section="DIRECTOR NOTES" className="relative bg-night px-5 py-28 md:py-36">
      <div className="mx-auto max-w-5xl">
        <SectionHead eyebrow={d.eyebrow} title={d.title} intro={d.intro} align="center" />
        <Reveal className="parchment relative mx-auto mt-14 max-w-2xl px-8 py-12 text-center sm:px-14">
          <p className="engraved text-[0.7rem] tracking-[0.32em] text-ink-soft">{d.note.title}</p>
          <p className="mt-5 font-serif text-[1.3rem] italic leading-relaxed text-ink">{d.note.text}</p>
          <p className="mt-8 font-serif text-[1.6rem] italic text-ink-soft">— ✦ —</p>
        </Reveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          {d.prompts.map((p) => <Reserved key={p.title} {...p} />)}
        </div>
      </div>
    </section>
  );
}

export function Director() {
  const d = ichha.director;
  return (
    <section id="director" data-section="DIRECTOR" className="velvet-ground relative px-5 py-28 md:py-36">
      <div className="mx-auto grid max-w-6xl gap-14 md:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionHead eyebrow={d.eyebrow} title={d.title} intro={d.intro} />
          <Reveal mode="light" className="wood relative mt-10 flex aspect-[4/5] max-w-xs items-center justify-center border border-brass/40 outline-1 outline-brass/20 outline-offset-[-10px]">
            <Corners />
            <div className="text-center">
              <Emblem className="mx-auto size-16 opacity-60" />
              <p className="mt-4 engraved text-[0.62rem] tracking-[0.34em] text-brass/80">Portrait reserved</p>
            </div>
          </Reveal>
        </div>
        <div className="grid gap-5 self-end sm:grid-cols-2">
          {d.blocks.map((b) => <Reserved key={b.title} {...b} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 08 Ending ---------------- */
export function Ending() {
  const e = ichha.ending;
  return (
    <footer id="ending" data-section="ENDING" className="relative overflow-hidden bg-night px-5 py-32 text-center">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[18%] bg-cover bg-right opacity-80" style={{ backgroundImage: `url(${img.curtain})` }} />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[18%] bg-cover bg-left opacity-80" style={{ backgroundImage: `url(${img.curtain})` }} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_50%_at_50%_45%,oklch(0.8_0.14_70/.16),transparent_70%)]" />
      <Reveal mode="light" className="relative mx-auto max-w-xl">
        <Emblem className="mx-auto size-32" />
        <p className="eyebrow mt-8">{e.kicker}</p>
        <p className="mt-5 font-display text-[clamp(3rem,10vw,5.5rem)] font-bold tracking-[0.08em] brass-text">ICHHA</p>
        <p className="mt-5 lead-serif text-[1.25rem] text-ivory/80">{e.lead}</p>
        <p className="mt-6 engraved text-[0.68rem] tracking-[0.34em] text-brass">{e.pill}</p>
        <a href="#game" className="brass-button mt-10">{e.button}</a>
      </Reveal>
      <ActDivider className="relative mt-20" />
    </footer>
  );
}
