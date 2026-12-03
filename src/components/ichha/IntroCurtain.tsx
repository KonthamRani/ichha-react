import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useAdmin } from "./AdminContext";
import { defaultImages } from "./assets";
import { EditBadge, EditableText } from "./Editable";
import { Emblem } from "./Emblem";
import { ImageCarousel } from "./ImageCarousel";
import { Corners } from "./Ornament";

type Answer = "yes" | "no";
type Prompt = "initial" | "afterYes" | "afterNo" | "proceed";
type Outcome = "begin" | "noGoingBack";
type Phase = "question" | "answered" | "opening" | "gone";

/**
 * The opening: the house curtain is down. A brass plate asks the visitor a sequence of
 * questions; after completing it (or skipping) the velvet parts slowly reveal the stage.
 */
export function IntroCurtain({
  onOpen,
  forceShow = false,
  onForceClose,
}: {
  onOpen: (answer: Answer | null) => void;
  forceShow?: boolean;
  onForceClose?: () => void;
}) {
  const { data } = useAdmin();
  const [phase, setPhase] = useState<Phase>("question");
  const [prompt, setPrompt] = useState<Prompt>("initial");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [awake, setAwake] = useState(false);
  const plateScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (forceShow) {
      setPhase("question");
      setPrompt("initial");
      setAnswer(null);
      setOutcome(null);
    }
  }, [forceShow]);

  useEffect(() => {
    plateScrollRef.current?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [phase]);

  useEffect(() => {
    const t = setTimeout(() => setAwake(true), 250);
    if (phase !== "gone") {
      document.documentElement.classList.add("locked");
    }
    return () => {
      clearTimeout(t);
      document.documentElement.classList.remove("locked");
    };
  }, [phase]);

  const scrollPageTop = () => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  };

  const open = () => {
    setPhase("opening");
    document.documentElement.classList.remove("locked");
    scrollPageTop();
    onOpen(answer);
    onForceClose?.();
    requestAnimationFrame(scrollPageTop);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => {
      scrollPageTop();
      setPhase("gone");
    }, reduce ? 50 : 3000);
  };

  if (phase === "gone" && !forceShow) return null;
  const opening = phase === "opening";
  const a = data.intro;
  const ans = data.answers;
  const prompts = {
    initial: {
      question: a.question,
      questionPath: "intro.question",
      sub: a.sub,
      subPath: "intro.sub",
    },
    afterYes: {
      question: a.followUps.afterYes.question,
      questionPath: "intro.followUps.afterYes.question",
      sub: a.followUps.afterYes.sub,
      subPath: "intro.followUps.afterYes.sub",
    },
    afterNo: {
      question: a.followUps.afterNo.question,
      questionPath: "intro.followUps.afterNo.question",
      sub: a.followUps.afterNo.sub,
      subPath: "intro.followUps.afterNo.sub",
    },
    proceed: {
      question: a.followUps.proceed.question,
      questionPath: "intro.followUps.proceed.question",
      sub: a.followUps.proceed.sub,
      subPath: "intro.followUps.proceed.sub",
    },
  };
  const currentPrompt = prompts[prompt];
  const questionNumber = prompt === "initial" ? 1 : prompt === "proceed" ? 3 : 2;
  const progressWidth =
    phase === "answered" ? "100%" : prompt === "initial" ? "18%" : prompt === "proceed" ? "82%" : "50%";
  const outcomeContent =
    outcome === "begin"
      ? {
          text: a.outcomes.begin,
          path: "intro.outcomes.begin",
          label: "Intro Begin Outcome",
          subtext: a.outcomes.beginSub,
          subtextPath: "intro.outcomes.beginSub",
          subtextLabel: "Intro Begin Outcome Subtext",
        }
      : {
          text: a.outcomes.noGoingBack,
          path: "intro.outcomes.noGoingBack",
          label: "Intro No Going Back Outcome",
          subtext: a.outcomes.noGoingBackSub,
          subtextPath: "intro.outcomes.noGoingBackSub",
          subtextLabel: "Intro No Going Back Outcome Subtext",
        };

  const chooseAnswer = (choice: Answer) => {
    if (prompt === "initial") {
      setAnswer(choice);
      setPrompt(choice === "yes" ? "afterYes" : "afterNo");
      return;
    }

    if (prompt === "afterYes" || prompt === "afterNo") {
      if (choice === "yes") {
        setPrompt("proceed");
      } else {
        setOutcome("noGoingBack");
        setPhase("answered");
      }
      return;
    }

    setOutcome(choice === "yes" ? "begin" : "noGoingBack");
    setPhase("answered");
  };

  const panel =
    "absolute inset-y-0 w-1/2 bg-velvet-deep transition-transform duration-[2600ms] ease-[var(--ease-curtain)] will-change-transform";

  return (
    <div
      role="dialog"
      aria-modal={!opening}
      aria-label="Opening question"
      className={cn("fixed inset-0 z-[80]", opening && "pointer-events-none")}
    >
      <ImageCarousel
        label="Curtain texture"
        currentUrl={data.images.curtain}
        defaultUrl={defaultImages.curtain}
        gallerySlides={data.images.galleries["images.curtain"] ?? []}
        intervalSeconds={data.images.slideIntervalSeconds}
        allowFullScreenView={false}
        className="pointer-events-none absolute inset-0"
        controlsClassName="top-16 bottom-auto"
        renderSlide={({ url }) => (
          <>
            <div
              className={cn(panel, "left-0 origin-left", opening && "-translate-x-full scale-x-90")}
              style={{
                backgroundImage: `linear-gradient(90deg, transparent 80%, oklch(0 0 0 / .55)), url(${url})`,
                backgroundSize: "auto, auto 100%",
                backgroundPosition: "0 0, right bottom",
              }}
            />
            <div
              className={cn(panel, "right-0 origin-right", opening && "translate-x-full scale-x-90")}
              style={{
                backgroundImage: `linear-gradient(270deg, transparent 80%, oklch(0 0 0 / .55)), url(${url})`,
                backgroundSize: "auto, auto 100%",
                backgroundPosition: "0 0, left bottom",
              }}
            />
          </>
        )}
      />
      {/* pelmet: carved wood band with brass trim */}
      <div
        className={cn(
          "wood absolute inset-x-0 top-0 z-10 flex h-12 items-center justify-between border-b border-brass/60 px-3 shadow-[0_12px_30px_oklch(0_0_0/.6)] transition-transform duration-[1800ms] ease-[var(--ease-curtain)] sm:px-6 md:h-14",
          opening && "-translate-y-full",
        )}
      >
        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={open}
            className={cn(
              "inline-flex min-h-10 items-center px-2.5 py-1.5 font-display text-[0.68rem] font-semibold tracking-[0.22em] text-brass-light/90 transition-opacity hover:text-ivory sm:text-[0.72rem] sm:tracking-[0.28em]",
              opening && "opacity-0",
            )}
          >
            {a.skip}
          </button>
          <EditBadge path="intro.skip" value={a.skip} label="Skip Intro Button" />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-1.5 h-px bg-brass/30" />
      </div>

      {/* warm light from the footlights */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-[radial-gradient(70%_45%_at_50%_100%,oklch(0.8_0.14_70/.28),transparent_70%)] transition-opacity duration-1000",
          opening && "opacity-0",
        )}
      />

      {/* the question plate */}
      <div
        ref={plateScrollRef}
        className={cn(
          "absolute inset-0 flex items-center justify-center overflow-y-auto px-4 py-4 transition-all duration-700 sm:px-5 sm:pt-16 sm:pb-10",
          opening && "translate-y-3 opacity-0",
        )}
      >
        <div className="wood relative mx-auto my-auto w-full max-w-[34rem] px-5 pt-10 pb-8 text-center shadow-[0_40px_90px_-20px_oklch(0_0_0/.95)] outline-1 outline-brass/50 outline-offset-[-7px] sm:px-12 sm:pb-9">
          <Corners />
          <Emblem
            awake={awake}
            className="mx-auto -mt-20 size-20 drop-shadow-[0_10px_20px_oklch(0_0_0/.7)] sm:-mt-22 sm:size-28"
          />
          <EditableText
            as="p"
            path="intro.kicker"
            value={a.kicker}
            label="Intro Kicker"
            className="eyebrow mt-4"
          />
          <div className="mx-auto mt-4 h-px w-36 bg-brass/20 sm:w-40">
            <span
              className="block h-px bg-brass-light transition-all duration-700"
              style={{ width: progressWidth }}
            />
          </div>

          <div aria-live="polite" className="mt-5 sm:mt-6">
            {phase === "question" ? (
              <div key={prompt} className="animate-in fade-in duration-700">
                {prompt === "initial" && (
                  <EditableText
                    as="p"
                    path="intro.pill"
                    value={a.pill}
                    label="Intro Pill"
                    className="engraved text-[0.68rem] tracking-[0.26em] text-muted-foreground sm:text-[0.7rem] sm:tracking-[0.3em]"
                  />
                )}
                <EditableText
                  as="h1"
                  multiline
                  path={currentPrompt.questionPath}
                  value={currentPrompt.question}
                  label={`Intro Question ${questionNumber}`}
                  className={cn(
                    prompt === "initial" && "mt-4",
                    "lead-serif text-[clamp(1.65rem,6vw,2.75rem)] leading-[1.15] font-medium not-italic text-ivory",
                  )}
                />
                <EditableText
                  as="p"
                  multiline
                  path={currentPrompt.subPath}
                  value={currentPrompt.sub}
                  label={`Intro Question ${questionNumber} Subtext`}
                  className="mx-auto mt-4 max-w-sm text-[0.94rem] leading-relaxed text-muted-foreground sm:text-[0.98rem]"
                />
                <div className="mt-7 flex flex-wrap justify-center gap-3 sm:mt-8">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      className="brass-button min-w-28"
                      onClick={() => chooseAnswer("yes")}
                    >
                      {ans.yesLabel}
                    </button>
                    <EditBadge path="answers.yesLabel" value={ans.yesLabel} label="YES Button Label" />
                  </div>
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      className="ghost-button min-w-28"
                      onClick={() => chooseAnswer("no")}
                    >
                      {ans.noLabel}
                    </button>
                    <EditBadge path="answers.noLabel" value={ans.noLabel} label="NO Button Label" />
                  </div>
                </div>
              </div>
            ) : (
              <div key="outcome" className="animate-in fade-in slide-in-from-bottom-2 duration-700">
                <EditableText
                  as="p"
                  path={outcomeContent.path}
                  value={outcomeContent.text}
                  label={outcomeContent.label}
                  className="mt-4 font-display text-[clamp(1.45rem,5vw,2.3rem)] leading-tight font-semibold brass-text"
                />
                {outcome && (
                  <EditableText
                    as="p"
                    path={outcomeContent.subtextPath}
                    value={outcomeContent.subtext}
                    label={outcomeContent.subtextLabel}
                    className="mx-auto mt-3 max-w-sm lead-serif text-[1.12rem] text-ivory/85 sm:text-[1.2rem]"
                  />
                )}
                <div className="mt-7 flex flex-col items-center gap-3.5 sm:mt-8 sm:gap-4">
                  <div className="inline-flex items-center gap-2">
                    <button type="button" className="brass-button" onClick={open}>
                      {ans.enter}
                    </button>
                    <EditBadge path="answers.enter" value={ans.enter} label="Enter Game Button" />
                  </div>
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      className="min-h-10 px-3 py-1.5 font-display text-[0.7rem] tracking-[0.24em] text-muted-foreground transition-colors hover:text-brass-light"
                      onClick={() => {
                        setPhase("question");
                        setPrompt("initial");
                        setAnswer(null);
                        setOutcome(null);
                      }}
                    >
                      {a.change}
                    </button>
                    <EditBadge path="intro.change" value={a.change} label="Change Answer Button" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
