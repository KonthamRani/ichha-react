import { useId } from "react";
import { cn } from "@/lib/utils";

type EmblemProps = {
  className?: string;
  /** When true the medallion's light slowly wakes up (one time, never looping). */
  awake?: boolean;
  /** "full" = sunflower medallion; "seal" = inner disc only, for placing inside the carved frame. */
  variant?: "full" | "seal";
  title?: string;
};

const OUTER = Array.from({ length: 24 }, (_, i) => i * 15);
const INNER = Array.from({ length: 24 }, (_, i) => i * 15 + 7.5);
const DOTS = Array.from({ length: 36 }, (_, i) => i * 10);

/** The ICHHA insignia: a radiant sunflower medallion with a hash grid at its heart. */
export function Emblem({ className, awake = true, variant = "full", title }: EmblemProps) {
  const id = useId().replace(/:/g, "");
  const brass = `brass-${id}`;
  const disc = `disc-${id}`;
  const glow = `glow-${id}`;
  const vb = variant === "seal" ? "-52 -52 104 104" : "-100 -100 200 200";

  return (
    <svg
      viewBox={vb}
      className={cn("block", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={brass} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" style={{ stopColor: "var(--brass-light)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--brass)" }} />
          <stop offset="1" style={{ stopColor: "var(--brass-deep)" }} />
        </linearGradient>
        <radialGradient id={disc} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" style={{ stopColor: "var(--wood)" }} />
          <stop offset="1" style={{ stopColor: "var(--night)" }} />
        </radialGradient>
        <radialGradient id={glow} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: "var(--amber)", stopOpacity: 0.55 }} />
          <stop offset="1" style={{ stopColor: "var(--amber)", stopOpacity: 0 }} />
        </radialGradient>
      </defs>

      {/* the light that wakes */}
      <circle
        r={variant === "seal" ? 52 : 100}
        fill={`url(#${glow})`}
        style={{
          opacity: awake ? 1 : 0,
          transition: "opacity 3.2s cubic-bezier(.22,.7,.2,1) .4s",
        }}
      />

      <g
        style={{
          filter: awake ? "brightness(1)" : "brightness(.45)",
          transition: "filter 2.8s cubic-bezier(.22,.7,.2,1)",
        }}
      >
        {variant === "full" && (
          <>
            <g fill={`url(#${brass})`} stroke="var(--brass-deep)" strokeWidth="0.6" opacity="0.7">
              {INNER.map((a) => (
                <path key={a} d="M0 -86 Q9 -70 0 -54 Q-9 -70 0 -86Z" transform={`rotate(${a})`} />
              ))}
            </g>
            <g fill={`url(#${brass})`} stroke="var(--brass-deep)" strokeWidth="0.7">
              {OUTER.map((a) => (
                <g key={a} transform={`rotate(${a})`}>
                  <path d="M0 -97 Q11 -77 0 -56 Q-11 -77 0 -97Z" />
                  <path d="M0 -90 L0 -62" stroke="var(--brass-deep)" strokeWidth="0.8" fill="none" />
                </g>
              ))}
            </g>
          </>
        )}

        <circle r="51" fill={`url(#${disc})`} stroke={`url(#${brass})`} strokeWidth="3.2" />
        <circle r="45.5" fill="none" stroke="var(--brass)" strokeWidth="0.7" opacity="0.7" />
        <g fill="var(--brass)">
          {DOTS.map((a) => (
            <circle key={a} r="1.05" cx="0" cy="-41.5" transform={`rotate(${a})`} />
          ))}
        </g>
        <circle r="37" fill="none" stroke="var(--brass)" strokeWidth="0.6" opacity="0.55" />

        {/* the hash grid */}
        <g stroke={`url(#${brass})`} strokeWidth="5.2" strokeLinecap="square">
          <line x1="-11" y1="-26" x2="-11" y2="26" />
          <line x1="11" y1="-26" x2="11" y2="26" />
          <line x1="-26" y1="-11" x2="26" y2="-11" />
          <line x1="-26" y1="11" x2="26" y2="11" />
        </g>
        <path d="M0 -5 L5 0 L0 5 L-5 0Z" fill="var(--brass-light)" />
      </g>
    </svg>
  );
}
