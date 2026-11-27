import { useEffect, useState } from "react";
import { ichha } from "@/content/ichha";
import { cn } from "@/lib/utils";
import { Emblem } from "./Emblem";

/** Navigation as a folded theatre programme: a small brass seal that opens the running order. */
export function Programme({ visible }: { visible: boolean }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("game");

  useEffect(() => {
    const els = ichha.nav.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const label = ichha.nav.find((n) => n.id === current)?.label ?? "";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className={cn(
          "fixed top-4 left-4 z-[60] flex items-center gap-3 border border-brass/40 bg-night/80 py-1.5 pr-4 pl-1.5 backdrop-blur-sm transition-all duration-700 hover:border-brass md:top-6 md:left-6",
          visible ? "opacity-100" : "pointer-events-none -translate-y-3 opacity-0",
        )}
      >
        <Emblem className="size-8" />
        <span className="font-display text-[0.66rem] font-semibold tracking-[0.26em] text-brass-light">{label}</span>
      </button>

      <div
        role="dialog"
        aria-modal="true"
        aria-label={ichha.menuKicker}
        className={cn("fixed inset-0 z-[70] transition-opacity duration-500", open ? "opacity-100" : "pointer-events-none opacity-0")}
      >
        <div className="absolute inset-0 bg-night/85" onClick={() => setOpen(false)} />
        <nav
          className={cn(
            "wood absolute inset-y-0 left-0 w-full max-w-md overflow-y-auto border-r border-brass/50 px-8 py-10 transition-transform duration-700 ease-[var(--ease-soft)]",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between">
            <p className="eyebrow">{ichha.menuKicker}</p>
            <button type="button" onClick={() => setOpen(false)} className="font-display text-[0.7rem] tracking-[0.26em] text-brass-light hover:text-ivory">CLOSE ✕</button>
          </div>
          <p className="mt-6 font-display text-4xl font-bold tracking-[0.1em] brass-text">ICHHA</p>
          <p className="mt-1 font-serif italic text-ivory/60">The running order</p>
          <ol className="mt-8 border-t border-brass/25">
            {ichha.nav.map((n) => (
              <li key={n.id} className="border-b border-brass/20">
                <a
                  href={`#${n.id}`}
                  onClick={() => setOpen(false)}
                  className={cn("flex items-baseline gap-5 py-4 transition-colors", current === n.id ? "text-ivory" : "text-ivory/60 hover:text-ivory")}
                >
                  <span className="font-display text-[0.8rem] text-brass">{n.no}</span>
                  <span className="font-display text-[0.95rem] font-semibold tracking-[0.2em]">{n.label}</span>
                  {current === n.id && <span className="ml-auto text-brass">✦</span>}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </>
  );
}
