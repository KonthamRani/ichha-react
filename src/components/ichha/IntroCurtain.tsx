import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useAdmin } from "./AdminContext";
import { defaultImages } from "./assets";
import { EditBadge, EditableText } from "./Editable";
import { Emblem } from "./Emblem";
import { ImageCarousel } from "./ImageCarousel";
import { Corners } from "./Ornament";

type Answer = "yes" | "no";
type Phase = "question" | "answered" | "opening" | "gone";

/**
 * The opening: the house curtain is down. A brass plate asks the visitor the question;
 * after answering (or skipping) the velvet parts slowly to reveal the stage.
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
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [awake, setAwake] = useState(false);
  const plateScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (forceShow) {
      setPhase("question");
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
        <div className="flex items-center gap-1.5">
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
          "absolute inset-0 overflow-y-auto px-4 pt-24 pb-10 transition-all duration-700 sm:flex sm:items-center sm:justify-center sm:px-5 sm:pt-16",
          opening && "translate-y-3 opacity-0",
        )}
      >
        <div className="wood relative mx-auto mt-6 w-full max-w-[34rem] px-5 pt-10 pb-8 text-center shadow-[0_40px_90px_-20px_oklch(0_0_0/.95)] outline-1 outline-brass/50 outline-offset-[-7px] sm:mt-0 sm:px-12 sm:pb-9">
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
              style={{ width: phase === "answered" ? "100%" : "18%" }}
            />
          </div>

          <div aria-live="polite" className="mt-5 sm:mt-6">
            {phase === "question" ? (
              <div key="q" className="animate-in fade-in duration-700">
                <EditableText
                  as="p"
                  path="intro.pill"
                  value={a.pill}
                  label="Intro Pill"
                  className="engraved text-[0.68rem] tracking-[0.26em] text-muted-foreground sm:text-[0.7rem] sm:tracking-[0.3em]"
                />
                <EditableText
                  as="h1"
                  multiline
                  path="intro.question"
                  value={a.question}
                  label="Intro Question"
                  className="mt-4 lead-serif text-[clamp(1.65rem,6vw,2.75rem)] leading-[1.15] font-medium not-italic text-ivory"
                />
                <EditableText
                  as="p"
                  multiline
                  path="intro.sub"
                  value={a.sub}
                  label="Intro Subtext"
                  className="mx-auto mt-4 max-w-sm text-[0.94rem] leading-relaxed text-muted-foreground sm:text-[0.98rem]"
                />
                <div className="mt-7 flex flex-wrap justify-center gap-3 sm:mt-8">
                  <div className="inline-flex items-center gap-1.5">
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
                    <EditBadge path="answers.yesLabel" value={ans.yesLabel} label="YES Button Label" />
                  </div>
                  <div className="inline-flex items-center gap-1.5">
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
                    <EditBadge path="answers.noLabel" value={ans.noLabel} label="NO Button Label" />
                  </div>
                </div>
              </div>
            ) : (
              <div key="a" className="animate-in fade-in slide-in-from-bottom-2 duration-700">
                <EditableText
                  as="p"
                  path="answers.label"
                  value={ans.label}
                  label="Answer Label"
                  className="engraved text-[0.68rem] tracking-[0.28em] text-muted-foreground sm:text-[0.7rem]"
                />
                <EditableText
                  as="p"
                  path={answer === "yes" ? "answers.yes.title" : "answers.no.title"}
                  value={answer === "yes" ? ans.yes.title : ans.no.title}
                  label="Answer Response Title"
                  className="mt-4 font-display text-[clamp(1.45rem,5vw,2.3rem)] leading-tight font-semibold brass-text"
                />
                <EditableText
                  as="p"
                  multiline
                  path={answer === "yes" ? "answers.yes.text" : "answers.no.text"}
                  value={answer === "yes" ? ans.yes.text : ans.no.text}
                  label="Answer Response Text"
                  className="mx-auto mt-4 max-w-sm lead-serif text-[1.12rem] text-ivory/85 sm:text-[1.2rem]"
                />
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
                        setAnswer(null);
                        setPhase("question");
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
