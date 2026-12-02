import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useAdmin } from "./AdminContext";
import { EditBadge, EditableText } from "./Editable";
import { Emblem } from "./Emblem";

/** Navigation as a folded theatre programme: a small brass seal that opens the running order. */
export function Programme({ visible }: { visible: boolean }) {
  const { data, registerBrandClick } = useAdmin();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("game");

  useEffect(() => {
    const els = data.nav.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [data.nav]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const label = data.nav.find((n) => n.id === current)?.label ?? "";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className={cn(
          "fixed top-3 left-3 z-[60] flex max-w-[calc(100vw-1.5rem)] min-h-11 items-center gap-2.5 border border-brass/40 bg-night/85 py-1.5 pr-3.5 pl-1.5 backdrop-blur-sm transition-all duration-700 hover:border-brass md:top-6 md:left-6 md:gap-3 md:pr-4",
          visible ? "opacity-100" : "pointer-events-none -translate-y-3 opacity-0",
        )}
      >
        <Emblem className="size-8 shrink-0" />
        <span className="truncate font-display text-[0.62rem] font-semibold tracking-[0.22em] text-brass-light sm:text-[0.66rem] sm:tracking-[0.26em]">
          {label}
        </span>
      </button>

      <div
        role="dialog"
        aria-modal="true"
        aria-label={data.menuKicker}
        className={cn(
          "fixed inset-0 z-[70] transition-opacity duration-500",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div className="absolute inset-0 bg-night/85" onClick={() => setOpen(false)} />
        <nav
          className={cn(
            "wood absolute inset-y-0 left-0 w-full max-w-md overflow-y-auto border-r border-brass/50 px-6 py-8 transition-transform duration-700 ease-[var(--ease-soft)] sm:px-8 sm:py-10",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <EditableText
              as="p"
              path="menuKicker"
              value={data.menuKicker}
              label="Menu Kicker"
              className="eyebrow"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="min-h-10 px-2 font-display text-[0.7rem] tracking-[0.26em] text-brass-light hover:text-ivory"
            >
              CLOSE ✕
            </button>
          </div>
          <p
            onClick={registerBrandClick}
            className="mt-6 select-none font-display text-4xl font-bold tracking-[0.1em] brass-text"
          >
            ICHHA
          </p>
          <p className="mt-1 font-serif italic text-ivory/60">The running order</p>
          <ol className="mt-8 border-t border-brass/25">
            {data.nav.map((n, idx) => (
              <li key={n.id} className="flex items-center justify-between gap-2 border-b border-brass/20">
                <a
                  href={`#${n.id}`}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex flex-1 min-h-12 items-baseline gap-4 py-3.5 transition-colors sm:gap-5 sm:py-4",
                    current === n.id ? "text-ivory" : "text-ivory/60 hover:text-ivory",
                  )}
                >
                  <span className="font-display text-[0.8rem] text-brass">{n.no}</span>
                  <span className="font-display text-[0.88rem] font-semibold tracking-[0.18em] sm:text-[0.95rem] sm:tracking-[0.2em]">
                    {n.label}
                  </span>
                  {current === n.id && <span className="ml-auto text-brass">✦</span>}
                </a>
                <EditBadge path={`nav.${idx}.label`} value={n.label} label={`Nav Item ${n.no}`} />
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </>
  );
}
