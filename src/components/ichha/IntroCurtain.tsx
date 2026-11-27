import { useEffect, useState } from "react";
import { ichha } from "@/content/ichha";
import { cn } from "@/lib/utils";
import { img } from "./assets";
import { Emblem } from "./Emblem";
import { Corners } from "./Ornament";

type Answer = "yes" | "no";
type Phase = "question" | "answered" | "opening" | "gone";

/**
 * The opening: the house curtain is down. A brass plate asks the visitor the question;
 * after answering (or skipping) the velvet parts slowly to reveal the stage.
 */
export function IntroCurtain({ onOpen }: { onOpen: (answer: Answer | null) => void }) {
  const [phase, setPhase] = useState<Phase>("question");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [awake, setAwake] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAwake(true), 250);
    document.documentElement.classList.add("locked");
    return () => {
      clearTimeout(t);
      document.documentElement.classList.remove("locked");
    };
  }, []);

  const open = () => {
    setPhase("opening");
    document.documentElement.classList.remove("locked");
    onOpen(answer);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => setPhase("gone"), reduce ? 50 : 3000);
  };

  if (phase === "gone") return null;
  const opening = phase === "opening";
  const a = ichha.intro;
  const ans = ichha.answers;

  const panel =
    "absolute inset-y-0 w-1/2 bg-velvet-deep transition-transform duration-[2600ms] ease-[var(--ease-curtain)] will-change-transform";

  return (
    <div
      role="dialog"
      aria-modal={!opening}
      aria-label="Opening question"
      className={cn("fixed inset-0 z-[80]", opening && "pointer-events-none")}
    >
      {/* two halves of the house curtain */}
      <div
        className={cn(panel, "left-0 origin-left", opening && "-translate-x-full scale-x-90")}
        style={{
          backgroundImage: `linear-gradient(90deg, transparent 80%, oklch(0 0 0 / .55)), url(${img.curtain})`,
          backgroundSize: "auto, auto 100%",
          backgroundPosition: "0 0, right bottom",
        }}
      />
      <div
        className={cn(panel, "right-0 origin-right", opening && "translate-x-full scale-x-90")}
        style={{
          backgroundImage: `linear-gradient(270deg, transparent 80%, oklch(0 0 0 / .55)), url(${img.curtain})`,
          backgroundSize: "auto, auto 100%",
          backgroundPosition: "0 0, left bottom",
        }}
      />
      {/* pelmet: carved wood band with brass trim */}
      <div
        className={cn(
          "wood absolute inset-x-0 top-0 h-10 border-b border-brass/60 shadow-[0_12px_30px_oklch(0_0_0/.6)] transition-transform duration-[1800ms] ease-[var(--ease-curtain)] md:h-14",
          opening && "-translate-y-full",
        )}
      >
        <div className="absolute inset-x-0 bottom-1.5 h-px bg-brass/30" />
      </div>
      {/* warm light from the footlights */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-[radial-gradient(70%_45%_at_50%_100%,oklch(0.8_0.14_70/.28),transparent_70%)] transition-opacity duration-1000",
          opening && "opacity-0",
        )}
      />

      <button
        type="button"
        onClick={open}
        className={cn(
          "absolute top-14 right-4 z-10 px-3 py-2 font-display text-[0.72rem] font-semibold tracking-[0.28em] text-brass-light/90 transition-opacity hover:text-ivory md:top-20 md:right-8",
          opening && "opacity-0",
        )}
      >
        {a.skip}
      </button>

      {/* the question plate */}
      <div
        className={cn(
          "absolute inset-0 flex items-center justify-center px-5 transition-all duration-700",
          opening && "translate-y-3 opacity-0",
        )}
      >
        <div className="wood relative w-full max-w-[34rem] px-6 pt-10 pb-9 text-center shadow-[0_40px_90px_-20px_oklch(0_0_0/.95)] outline-1 outline-brass/50 outline-offset-[-7px] sm:px-12">
          <Corners />
          <Emblem awake={awake} className="mx-auto -mt-20 size-24 drop-shadow-[0_10px_20px_oklch(0_0_0/.7)] sm:size-28" />
          <p className="eyebrow mt-4">{a.kicker}</p>
          <div className="mx-auto mt-4 h-px w-40 bg-brass/20">
            <span
              className="block h-px bg-brass-light transition-all duration-700"
              style={{ width: phase === "answered" ? "100%" : "18%" }}
            />
          </div>

          <div aria-live="polite" className="mt-6">
            {phase === "question" ? (
              <div key="q" className="animate-in fade-in duration-700">
                <p className="engraved text-[0.7rem] tracking-[0.3em] text-muted-foreground">{a.pill}</p>
                <h1 className="mt-4 lead-serif text-[clamp(1.9rem,6vw,2.75rem)] leading-[1.12] text-ivory not-italic font-medium">
                  {a.question}
                </h1>
                <p className="mx-auto mt-4 max-w-sm text-[0.98rem] leading-relaxed text-muted-foreground">{a.sub}</p>
                <div className="mt-8 flex justify-center gap-3">
                  <button
                    type="button"
                    className="brass-button min-w-28"
                    onClick={() => {
                      setAnswer("yes");
                      setPhase("answered");
                    }}
                  >
                    {ans.yesLabel}
                  </button>
                  <button
                    type="button"
                    className="ghost-button min-w-28"
                    onClick={() => {
                      setAnswer("no");
                      setPhase("answered");
                    }}
                  >
                    {ans.noLabel}
                  </button>
                </div>
              </div>
            ) : (
              <div key="a" className="animate-in fade-in slide-in-from-bottom-2 duration-700">
                <p className="engraved text-[0.7rem] tracking-[0.3em] text-muted-foreground">{ans.label}</p>
                <p className="mt-4 font-display text-[clamp(1.6rem,5vw,2.3rem)] leading-tight font-semibold brass-text">
                  {answer === "yes" ? ans.yes.title : ans.no.title}
                </p>
                <p className="mx-auto mt-4 max-w-sm lead-serif text-[1.2rem] text-ivory/85">
                  {answer === "yes" ? ans.yes.text : ans.no.text}
                </p>
                <div className="mt-8 flex flex-col items-center gap-4">
                  <button type="button" className="brass-button" onClick={open} autoFocus>
                    {ans.enter}
                  </button>
                  <button
                    type="button"
                    className="font-display text-[0.7rem] tracking-[0.26em] text-muted-foreground transition-colors hover:text-brass-light"
                    onClick={() => {
                      setAnswer(null);
                      setPhase("question");
                    }}
                  >
                    {a.change}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
