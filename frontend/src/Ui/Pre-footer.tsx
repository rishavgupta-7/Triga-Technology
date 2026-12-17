"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { PastelWaveSectionBackground } from "@/Components/Background";

const DEFAULT_MARQUEE_LABELS = [
  "MERN Development",
  "React & Next.js",
  "Shopify Solutions",
  "Mobile Apps",
  "E-Commerce Platforms",
  "Restaurant Websites",
  "Node.js & Express",
  "Interactive 3D & WebGL",
  "UI / UX Systems",
  "Scalable Cloud APIs",
];

const DEFAULT_MARQUEE_ITEMS: ReactNode[] = DEFAULT_MARQUEE_LABELS.map((label, idx) => (
  <div
    key={label}
    className="inline-flex items-center gap-2.5 rounded-full border border-white/85 bg-white/70 px-5 py-2.5 text-sm font-semibold tracking-tight text-[#16162c] shadow-[0_6px_18px_rgba(40,52,102,0.06)] backdrop-blur-md select-none"
  >
    <span
      className="h-2 w-2 rounded-full shrink-0"
      style={{ backgroundColor: idx % 2 === 0 ? "#6b88ff" : "#f49f77" }}
      aria-hidden="true"
    />
    <span className="whitespace-nowrap">{label}</span>
  </div>
));

export interface MarqueeProps {
  items?: ReactNode[];
  /** Scroll speed in px per second. */
  speed?: number;
  /** Speed while hovered, px per second. 0 glides to a stop; the change is eased, never abrupt. */
  hoverSpeed?: number;
  direction?: "left" | "right";
  /** Px between items. */
  gap?: number;
  /** Grow the hovered item. */
  scaleOnHover?: boolean;
  /** Fade out both edges. */
  fadeEdges?: boolean;
  /** Render the shared pastel wave background behind the marquee. Defaults to `true`. */
  showBackground?: boolean;
  /** Accessible name for the list. */
  ariaLabel?: string;
  className?: string;
}

export function Marquee({
  items = DEFAULT_MARQUEE_ITEMS,
  speed = 55,
  hoverSpeed = 0,
  direction = "left",
  gap = 28,
  scaleOnHover = true,
  fadeEdges = true,
  showBackground = true,
  ariaLabel = "Capabilities and technology stack",
  className = "",
}: MarqueeProps) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLUListElement>(null);
  // Enough copies to cover the container plus buffer, so the loop never shows a gap.
  const [copies, setCopies] = useState(3);
  const hovered = useRef(false);
  const loopWidthRef = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const measure = () => {
      const w = first.current?.getBoundingClientRect().width ?? 0;
      loopWidthRef.current = w;
      if (w > 0) {
        setCopies(Math.max(2, Math.ceil(el.clientWidth / w) + 2));
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (first.current) ro.observe(first.current);

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) measure();
    });

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [items, gap]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sign = direction === "left" ? -1 : 1;
    let offset = 0;
    let velocity = speed;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let stopped = false;

    const frame = (now: number) => {
      const t = track.current;
      const w = loopWidthRef.current || first.current?.getBoundingClientRect().width || 0;
      if (stopped || !t) {
        raf = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      // Ease toward the target speed so hover slows down and speeds up smoothly.
      const target = hovered.current ? hoverSpeed : speed;
      velocity += (target - velocity) * (1 - Math.exp(-dt * 6));

      if (w > 0) {
        offset = (offset + sign * velocity * dt) % w;
        if (offset > 0) offset -= w; // keep in [-w, 0)
        t.style.transform = `translate3d(${offset}px, 0, 0)`;
      }
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    };

    const start = () => {
      if (!raf && visible && !document.hidden && !stopped && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const onVisibility = () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        start();
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        start();
      }
    });

    io.observe(el);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [speed, hoverSpeed, direction]);

  const fade = "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)";

  return (
    <div
      ref={root}
      role="region"
      aria-label={ariaLabel}
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      onFocus={() => (hovered.current = true)}
      onBlur={() => (hovered.current = false)}
      className={`relative w-full overflow-hidden border-t border-white/75 py-4 sm:py-5 ${
        showBackground ? "bg-[#eef3ff]" : "bg-transparent"
      } ${className}`}
    >
      {showBackground ? <PastelWaveSectionBackground className="z-0" /> : null}

      <div
        className="relative z-10 w-full overflow-hidden"
        style={{
          // Room above and below so scaled items are not clipped.
          paddingBlock: scaleOnHover ? 12 : 0,
          maskImage: fadeEdges ? fade : undefined,
          WebkitMaskImage: fadeEdges ? fade : undefined,
        }}
      >
        <div
          ref={track}
          style={{
            display: "flex",
            width: "max-content",
            willChange: "transform",
            backfaceVisibility: "hidden",
          }}
        >
          {Array.from({ length: copies }, (_, copy) => (
            <ul
              key={copy}
              ref={copy === 0 ? first : undefined}
              aria-hidden={copy > 0 || undefined}
              style={{
                display: "flex",
                alignItems: "center",
                flexShrink: 0,
                gap,
                margin: 0,
                padding: `0 ${gap}px 0 0`,
                listStyle: "none",
              }}
            >
              {items.map((item, i) => (
                <li
                  key={i}
                  style={{ flexShrink: 0 }}
                  className={
                    scaleOnHover
                      ? "transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:scale-[1.12] motion-reduce:transition-none"
                      : undefined
                  }
                >
                  {item}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Marquee;
