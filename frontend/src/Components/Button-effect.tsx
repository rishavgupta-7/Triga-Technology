"use client";

import React, {
  useId,
  useRef,
  useEffect,
  useLayoutEffect,
  useState,
  useCallback,
  forwardRef,
  memo,
} from "react";
import { LiquidMetal as LiquidMetalShader } from "@paper-design/shaders-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// ============================================================================
// 1. LiquidMetal Border Layer
// ============================================================================

export interface LiquidMetalConfig {
  /** Base background color of the liquid metal border */
  colorBack?: string;
  /** Tint/highlight color for the chrome effect */
  colorTint?: string;
  /** Animation speed (0.1 - 2.0 recommended) */
  speed?: number;
  /** Pattern complexity/repetition (1 - 10) */
  repetition?: number;
  /** Wave distortion amount (0 - 1) */
  distortion?: number;
  /** Texture scale */
  scale?: number;
}

const LiquidMetalBorder = memo(function LiquidMetalBorder({
  colorBack = "#888888",
  colorTint = "#ffffff",
  speed = 0.45,
  repetition = 4,
  distortion = 0.15,
  scale = 1,
}: LiquidMetalConfig) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-full">
      <LiquidMetalShader
        colorBack={colorBack}
        colorTint={colorTint}
        speed={speed}
        repetition={repetition}
        distortion={distortion}
        softness={0}
        shiftRed={0.3}
        shiftBlue={-0.3}
        angle={45}
        shape="none"
        scale={scale}
        fit="cover"
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
});

// ============================================================================
// 2. Variants & Props
// ============================================================================

export const liquidMetalInkVariants = cva(
  [
    "group relative isolate inline-flex items-center justify-center rounded-full",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "cursor-pointer [-webkit-tap-highlight-color:transparent]",
    "transition-[transform,box-shadow] duration-150 ease-out",
    "hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.28)]",
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#615fff]",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        default:
          "[--liquid-bg:#ffffff] dark:[--liquid-bg:#0a0a0c] [--liquid-fill:#111111] dark:[--liquid-fill:#ffffff] [--liquid-text:#111111] dark:[--liquid-text:#ffffff] [--liquid-active-text:#ffffff] dark:[--liquid-active-text:#111111]",
        dark:
          "[--liquid-bg:#0e101d] [--liquid-fill:#ffffff] [--liquid-text:#ffffff] [--liquid-active-text:#0e101d]",
        accent:
          "[--liquid-bg:#ffffff] dark:[--liquid-bg:#0e101d] [--liquid-fill:#615fff] [--liquid-text:#181931] dark:[--liquid-text:#ffffff] [--liquid-active-text:#ffffff]",
        coral:
          "[--liquid-bg:#fff8f5] [--liquid-fill:#f49f77] [--liquid-text:#181931] [--liquid-active-text:#ffffff]",
      },
      size: {
        sm: "min-h-9 px-4 py-1.5 text-xs gap-2",
        default: "min-h-12 px-7 py-2.5 text-sm gap-2.5",
        lg: "min-h-14 px-9 py-3.5 text-base gap-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface LiquidMetalInkButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof liquidMetalInkVariants> {
  children?: React.ReactNode;
  /** Optional leading icon badge (from LiquidMetalButton) */
  icon?: React.ReactNode;
  /** Thickness of the outer animated Liquid Metal rim in px */
  borderWidth?: number;
  /** Shader settings for the outer Liquid Metal border */
  metalConfig?: LiquidMetalConfig;
  /** Inner pill background color before hover fill */
  surfaceColor?: string;
  /** Hover liquid ink fill color */
  fillColor?: string;
  /** Idle label & icon color */
  textColor?: string;
  /** Label & icon color revealed over the liquid ink fill */
  activeTextColor?: string;
  /** SVG feTurbulence baseFrequency (e.g. "0.035 0.08") */
  noiseFrequency?: string;
}

// ============================================================================
// 3. Noise & Inverted Text Cloning Helpers
// ============================================================================

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const DEFAULT_NOISE_FREQUENCY = { baseX: 0.035, baseY: 0.08 } as const;

const isValidFrequency = (value: number) => Number.isFinite(value) && value >= 0;

function parseNoiseFrequency(value: string | undefined | null) {
  if (value == null) return { ...DEFAULT_NOISE_FREQUENCY };
  const tokens = String(value).trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return { ...DEFAULT_NOISE_FREQUENCY };

  const [x, y] = tokens.map(Number);
  if (tokens.length === 1) {
    return isValidFrequency(x) ? { baseX: x, baseY: x } : { ...DEFAULT_NOISE_FREQUENCY };
  }
  return {
    baseX: isValidFrequency(x) ? x : DEFAULT_NOISE_FREQUENCY.baseX,
    baseY: isValidFrequency(y) ? y : DEFAULT_NOISE_FREQUENCY.baseY,
  };
}

function cloneInvertedContent(source: HTMLElement, dest: HTMLElement) {
  const fragment = document.createDocumentFragment();
  source.childNodes.forEach((node) => {
    const clone = node.cloneNode(true);
    if (clone instanceof Element) {
      clone.removeAttribute("id");
      clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    }
    fragment.append(clone);
  });

  fragment.normalize();
  fragment.querySelectorAll("svg title, svg desc").forEach((el) => el.remove());

  const walker = document.createTreeWalker(fragment, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);

  for (const text of textNodes) {
    if (!text.data.trim() || text.parentNode instanceof SVGElement) continue;
    const label = document.createElement("span");
    label.setAttribute("data-liquid-text", text.data);
    text.replaceWith(label);
  }

  dest.replaceChildren(fragment);
}

// ============================================================================
// 4. Combined LiquidMetalInkButton Component
// ============================================================================

export const LiquidMetalInkButton = forwardRef<
  HTMLButtonElement,
  LiquidMetalInkButtonProps
>(
  (
    {
      children,
      icon,
      borderWidth = 3.5,
      metalConfig,
      surfaceColor,
      fillColor,
      textColor,
      activeTextColor,
      noiseFrequency = "0.035 0.08",
      variant,
      size,
      className,
      style,
      disabled,
      onPointerEnter,
      onPointerMove,
      onPointerLeave,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      onFocus,
      onBlur,
      ...rest
    },
    forwardedRef
  ) => {
    const rawId = useId();
    const instanceId = `liquid-metal-ink-${rawId.replace(/[^a-zA-Z0-9-_]/g, "")}`;
    const filterId = `${instanceId}-filter`;
    const clipPathId = `${instanceId}-clip`;

    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const innerPillRef = useRef<HTMLDivElement | null>(null);
    const svgRef = useRef<SVGSVGElement | null>(null);
    const blobRef = useRef<SVGEllipseElement | null>(null);
    const clipEllipseRef = useRef<SVGEllipseElement | null>(null);
    const displacementRef = useRef<SVGFEDisplacementMapElement | null>(null);
    const turbulenceRef = useRef<SVGFETurbulenceElement | null>(null);
    const rippleRef = useRef<SVGCircleElement | null>(null);

    const contentRef = useRef<HTMLSpanElement | null>(null);
    const invertedRef = useRef<HTMLSpanElement | null>(null);

    const [isPressed, setIsPressed] = useState(false);

    const parsedFreq = parseNoiseFrequency(noiseFrequency);
    const parsedFreqRef = useRef(parsedFreq);
    parsedFreqRef.current = parsedFreq;

    const stateRef = useRef({
      x: 0,
      y: 0,
      radius: 0,
      radiusVelocity: 0,
      pointerActive: false,
      focusActive: false,
      targetSpeed: 0,
      speed: 0,
      targetAngle: 0,
      angle: 0,
      stretch: 1,
      frame: 0,
      lastFrame: 0,
      lastPointerTime: 0,
      lastPointerX: 0,
      lastPointerY: 0,
      disabled: Boolean(disabled),
      time: 0,
      unstableJitterX: 0,
      unstableJitterY: 0,
      randomSeed: 8,
      ringProgress: 0,
      ringPhase: 0,
      ringX: 0,
      ringY: 0,
      ringEscapeAngle: 0,
      ringPeakScale: 0.58,
      ringDipRatio: 0.86,
      ringSpeedMult: 1.0,
    });

    stateRef.current.disabled = Boolean(disabled);

    // Measure the inner pill so the SVG blob and clipPath match exact CSS pixels
    const getDimensions = useCallback(() => {
      const svg = svgRef.current;
      const pill = innerPillRef.current;
      if (!svg || !pill) return { width: 0, height: 0, rect: null };
      const rect = svg.getBoundingClientRect();
      return { width: pill.clientWidth, height: pill.clientHeight, rect };
    }, []);

    const toLocalPoint = useCallback(
      (clientX: number, clientY: number) => {
        const { rect, width, height } = getDimensions();
        if (!rect || width <= 0 || height <= 0 || rect.width <= 0 || rect.height <= 0) {
          return null;
        }
        return {
          x: clamp(((clientX - rect.left) * width) / rect.width, 0, width),
          y: clamp(((clientY - rect.top) * height) / rect.height, 0, height),
          width,
          height,
        };
      },
      [getDimensions]
    );

    const setShapeAttributes = useCallback(
      (element: SVGEllipseElement | null, rx: number, ry: number, angle: number) => {
        if (!element) return;
        const s = stateRef.current;
        const renderX = s.x + s.unstableJitterX;
        const renderY = s.y + s.unstableJitterY;

        element.setAttribute("cx", String(renderX));
        element.setAttribute("cy", String(renderY));
        element.setAttribute("rx", String(Math.max(0, rx)));
        element.setAttribute("ry", String(Math.max(0, ry)));
        element.setAttribute("transform", `rotate(${angle} ${renderX} ${renderY})`);
      },
      []
    );

    const renderShape = useCallback(() => {
      const { width, height } = getDimensions();
      if (width <= 0 || height <= 0) return;
      const s = stateRef.current;

      const axisScale = Math.sqrt(s.stretch);
      const rx = s.radius * axisScale;
      const ry = s.radius / axisScale;

      setShapeAttributes(blobRef.current, rx, ry, s.angle);
      setShapeAttributes(clipEllipseRef.current, rx, ry, s.angle);

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (turbulenceRef.current && !prefersReducedMotion) {
        const breathingFactor = 1 + Math.sin(s.time * 2.5) * 0.12;
        const { baseX, baseY } = parsedFreqRef.current;
        turbulenceRef.current.setAttribute(
          "baseFrequency",
          `${(baseX * breathingFactor).toFixed(4)} ${(baseY * (2 - breathingFactor)).toFixed(4)}`
        );
      }

      const livingFluidShimmer = Math.sin(s.time * 4) * 1.5;
      const ringTurbulence = s.ringPhase > 0 ? (1 - s.ringProgress) * 18 : 0;
      const displacementScale = prefersReducedMotion
        ? 0
        : 4.5 + s.speed * 18 + livingFluidShimmer + ringTurbulence;
      displacementRef.current?.setAttribute("scale", displacementScale.toFixed(2));

      if (rippleRef.current) {
        if (s.ringPhase > 0) {
          const baseDimension = Math.min(width, height);
          const peakRadius = baseDimension * s.ringPeakScale;
          const recoilDipRadius = peakRadius * s.ringDipRatio;
          let currentRadius = 0;
          let currentOpacity = 0;
          let currentStroke = 2.4;

          if (s.ringPhase === 1) {
            const easeOut = 1 - Math.pow(1 - s.ringProgress, 3);
            currentRadius = easeOut * peakRadius;
            currentOpacity = 0.95 - s.ringProgress * 0.12;
            currentStroke = 2.6 - s.ringProgress * 0.3;
          } else if (s.ringPhase === 2) {
            const recoilFactor = Math.sin(s.ringProgress * Math.PI);
            currentRadius = peakRadius - recoilFactor * (peakRadius - recoilDipRadius);
            currentOpacity = 0.88;
            currentStroke = 2.3;
          } else if (s.ringPhase === 3) {
            const p = s.ringProgress;
            currentRadius = recoilDipRadius + p * Math.max(width, height) * 0.85;
            currentOpacity = Math.max(0, 0.88 * (1 - p));
            currentStroke = Math.max(1, 2.3 * (1 - p * 0.6));
          }

          rippleRef.current.setAttribute("cx", String(s.ringX + s.unstableJitterX * 0.5));
          rippleRef.current.setAttribute("cy", String(s.ringY + s.unstableJitterY * 0.5));
          rippleRef.current.setAttribute("r", String(Math.max(0, currentRadius)));
          rippleRef.current.setAttribute("opacity", String(Math.max(0, currentOpacity)));
          rippleRef.current.style.strokeWidth = `${currentStroke.toFixed(2)}px`;
          rippleRef.current.style.display = "block";
        } else {
          rippleRef.current.style.display = "none";
        }
      }
    }, [getDimensions, setShapeAttributes]);

    const maxCornerDistance = (width: number, height: number, x: number, y: number) =>
      Math.max(
        Math.hypot(x, y),
        Math.hypot(width - x, y),
        Math.hypot(x, height - y),
        Math.hypot(width - x, height - y)
      );

    const tickRef = useRef<(now: number) => void>(() => {});

    const scheduleFrame = useCallback(() => {
      const s = stateRef.current;
      if (s.frame === 0) {
        s.frame = window.requestAnimationFrame((now) => tickRef.current(now));
      }
    }, []);

    tickRef.current = (now: number) => {
      const s = stateRef.current;
      s.frame = 0;

      const dt =
        s.lastFrame === 0
          ? 1 / 60
          : clamp((now - s.lastFrame) / 1000, 1 / 240, 1 / 30);
      s.lastFrame = now;
      s.time += dt;

      const { width, height } = getDimensions();
      if (width <= 0 || height <= 0) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        s.unstableJitterX = 0;
        s.unstableJitterY = 0;
        s.ringPhase = 0;
        s.ringProgress = 0;
      } else {
        const t = s.time;
        s.unstableJitterX =
          Math.sin(t * 3.7) * 2.2 +
          Math.sin(t * 7.1 + 1.2) * 1.4 +
          Math.cos(t * 11.3) * 0.8;
        s.unstableJitterY =
          Math.cos(t * 3.1) * 1.8 +
          Math.sin(t * 6.3 + 2.4) * 1.2 +
          Math.sin(t * 13.1) * 0.6;
      }

      const speedLerp = 1 - Math.exp(-dt / 0.105);
      s.speed += (s.targetSpeed - s.speed) * speedLerp;
      s.targetSpeed = 0;

      const breathingStretch = prefersReducedMotion ? 0 : Math.sin(s.time * 2.8) * 0.04;
      const desiredStretch = 1 + s.speed * 0.55 + (s.pointerActive ? breathingStretch : 0);
      s.stretch += (desiredStretch - s.stretch) * (1 - Math.exp(-dt / 0.08));

      const angleDelta = ((s.targetAngle - s.angle + 540) % 360) - 180;
      s.angle += angleDelta * (1 - Math.exp(-dt / 0.075));

      if (!prefersReducedMotion) {
        if (s.ringPhase === 1) {
          s.ringProgress += dt * 3.8 * s.ringSpeedMult;
          if (s.ringProgress >= 1) {
            s.ringPhase = 2;
            s.ringProgress = 0;
          }
        } else if (s.ringPhase === 2) {
          s.ringProgress += dt * 7.8 * s.ringSpeedMult;
          if (s.ringProgress >= 1) {
            s.ringPhase = 3;
            s.ringProgress = 0;
          }
        } else if (s.ringPhase === 3) {
          s.ringProgress += dt * 3.5 * s.ringSpeedMult;
          const glideSpeed = Math.max(width, height) * 1.55 * dt * s.ringSpeedMult;
          s.ringX += Math.cos(s.ringEscapeAngle) * glideSpeed;
          s.ringY += Math.sin(s.ringEscapeAngle) * glideSpeed;
          if (s.ringProgress >= 1) {
            s.ringPhase = 0;
            s.ringProgress = 0;
          }
        }
      }

      const active = (s.pointerActive || s.focusActive) && !s.disabled;
      const targetRadius = active
        ? maxCornerDistance(width, height, s.x, s.y) * Math.sqrt(s.stretch) * 1.14
        : 0;

      if (prefersReducedMotion) {
        s.radius = targetRadius;
        s.radiusVelocity = 0;
      } else {
        const spring = 150;
        const damping = 24;
        const acceleration =
          (targetRadius - s.radius) * spring - s.radiusVelocity * damping;
        s.radiusVelocity += acceleration * dt;
        s.radius += s.radiusVelocity * dt;
      }

      if (s.radius < 0) {
        s.radius = 0;
        s.radiusVelocity = 0;
      }

      renderShape();

      if (active || s.ringPhase > 0 || Math.abs(s.radius) > 0.1) {
        s.frame = window.requestAnimationFrame((next) => tickRef.current(next));
      } else {
        s.lastFrame = 0;
        s.radius = 0;
        s.radiusVelocity = 0;
        s.stretch = 1;
        s.speed = 0;
        s.ringPhase = 0;
        renderShape();
      }
    };

    const setOrigin = useCallback(
      (clientX: number, clientY: number) => {
        const point = toLocalPoint(clientX, clientY);
        if (!point) return;
        const s = stateRef.current;
        s.x = point.x;
        s.y = point.y;
        renderShape();
      },
      [toLocalPoint, renderShape]
    );

    const triggerClickImpulse = useCallback(
      (clientX: number, clientY: number) => {
        const point = toLocalPoint(clientX, clientY);
        if (!point) return;
        const { x: posX, y: posY, width, height } = point;
        const s = stateRef.current;

        s.ringX = posX;
        s.ringY = posY;
        s.ringPhase = 1;
        s.ringProgress = 0;

        s.randomSeed = Math.floor(Math.random() * 9999) + 1;
        if (turbulenceRef.current) {
          turbulenceRef.current.setAttribute("seed", String(s.randomSeed));
        }

        s.ringPeakScale = 0.56 + Math.random() * 0.09;
        s.ringDipRatio = 0.82 + Math.random() * 0.08;
        s.ringSpeedMult = 0.92 + Math.random() * 0.22;

        const dx = posX - width / 2;
        const dy = posY - height / 2;
        const baseAngle = Math.hypot(dx, dy) > 2 ? Math.atan2(dy, dx) : -Math.PI / 2;
        s.ringEscapeAngle = baseAngle + (Math.random() - 0.5) * 0.85;
        s.radiusVelocity += 130 + Math.random() * 50;

        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          try {
            navigator.vibrate(10);
          } catch {
            // ignore
          }
        }

        scheduleFrame();
      },
      [toLocalPoint, scheduleFrame]
    );

    const syncSize = useCallback(() => {
      const { width, height } = getDimensions();
      if (width <= 0 || height <= 0) return;
      const s = stateRef.current;
      if (s.x === 0 && s.y === 0) {
        s.x = width / 2;
        s.y = height / 2;
      }
      renderShape();
    }, [getDimensions, renderShape]);

    const updatePointerVelocity = (event: React.PointerEvent<HTMLButtonElement>) => {
      const now = performance.now();
      const s = stateRef.current;
      if (s.lastPointerTime > 0) {
        const elapsed = Math.max(8, now - s.lastPointerTime);
        const dx = event.clientX - s.lastPointerX;
        const dy = event.clientY - s.lastPointerY;
        const pixelsPerMs = Math.hypot(dx, dy) / elapsed;
        s.targetSpeed = clamp(pixelsPerMs / 1.65, 0, 1);

        if (Math.hypot(dx, dy) > 0.5) {
          s.targetAngle = Math.atan2(dy, dx) * (180 / Math.PI);
        }
      }
      s.lastPointerTime = now;
      s.lastPointerX = event.clientX;
      s.lastPointerY = event.clientY;
    };

    useEffect(() => {
      const pill = innerPillRef.current;
      if (!pill) return;

      syncSize();

      if (typeof ResizeObserver !== "undefined") {
        const observer = new ResizeObserver(() => {
          syncSize();
          scheduleFrame();
        });
        observer.observe(pill);
        return () => observer.disconnect();
      } else {
        const handleResize = () => {
          syncSize();
          scheduleFrame();
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
      }
    }, [syncSize, scheduleFrame]);

    useEffect(() => {
      const handleWindowBlur = () => {
        stateRef.current.pointerActive = false;
        stateRef.current.focusActive = false;
        stateRef.current.lastPointerTime = 0;
        setIsPressed(false);
        scheduleFrame();
      };

      const handleWindowFocus = () => {
        const btn = buttonRef.current;
        if (btn && btn.matches(":focus-visible") && !disabled) {
          stateRef.current.focusActive = true;
          scheduleFrame();
        }
      };

      window.addEventListener("blur", handleWindowBlur);
      window.addEventListener("focus", handleWindowFocus);
      return () => {
        window.removeEventListener("blur", handleWindowBlur);
        window.removeEventListener("focus", handleWindowFocus);
      };
    }, [disabled, scheduleFrame]);

    useEffect(() => {
      return () => {
        const s = stateRef.current;
        if (s.frame !== 0) {
          window.cancelAnimationFrame(s.frame);
          s.frame = 0;
        }
      };
    }, []);

    useLayoutEffect(() => {
      const source = contentRef.current;
      const dest = invertedRef.current;
      if (!source || !dest) return;

      const syncInvertedLayer = () => cloneInvertedContent(source, dest);
      syncInvertedLayer();

      const observer = new MutationObserver(syncInvertedLayer);
      observer.observe(source, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
      });
      return () => observer.disconnect();
    }, []);

    const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerEnter?.(e);
      if (disabled || e.pointerType === "touch") return;
      stateRef.current.pointerActive = true;
      setOrigin(e.clientX, e.clientY);
      updatePointerVelocity(e);
      scheduleFrame();
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(e);
      if (disabled || e.pointerType === "touch") return;
      setOrigin(e.clientX, e.clientY);
      updatePointerVelocity(e);
      scheduleFrame();
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType !== "touch") setOrigin(e.clientX, e.clientY);
      stateRef.current.pointerActive = false;
      stateRef.current.lastPointerTime = 0;
      setIsPressed(false);
      scheduleFrame();
      onPointerLeave?.(e);
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (disabled) return;
      stateRef.current.pointerActive = true;
      setIsPressed(true);
      setOrigin(e.clientX, e.clientY);
      triggerClickImpulse(e.clientX, e.clientY);
      onPointerDown?.(e);
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
      setIsPressed(false);
      if (e.pointerType === "touch") {
        stateRef.current.pointerActive = false;
        scheduleFrame();
      }
      onPointerUp?.(e);
    };

    const handlePointerCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
      stateRef.current.pointerActive = false;
      stateRef.current.lastPointerTime = 0;
      setIsPressed(false);
      scheduleFrame();
      onPointerCancel?.(e);
    };

    const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
      const btn = buttonRef.current;
      const focusVisible = btn?.matches(":focus-visible") && !disabled;
      stateRef.current.focusActive = !!focusVisible;
      if (focusVisible) {
        const { width, height } = getDimensions();
        stateRef.current.x = width / 2;
        stateRef.current.y = height / 2;
        renderShape();
        scheduleFrame();
      }
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLButtonElement>) => {
      stateRef.current.focusActive = false;
      scheduleFrame();
      onBlur?.(e);
    };

    const assignRef = useCallback(
      (element: HTMLButtonElement | null) => {
        buttonRef.current = element;
        if (typeof forwardedRef === "function") {
          forwardedRef(element);
        } else if (forwardedRef) {
          (forwardedRef as React.MutableRefObject<HTMLButtonElement | null>).current =
            element;
        }
      },
      [forwardedRef]
    );

    const customVars: React.CSSProperties = {
      ...(surfaceColor ? { "--liquid-bg": surfaceColor } : {}),
      ...(fillColor ? { "--liquid-fill": fillColor } : {}),
      ...(textColor ? { "--liquid-text": textColor } : {}),
      ...(activeTextColor ? { "--liquid-active-text": activeTextColor } : {}),
      "--liquid-clip": `url(#${clipPathId})`,
      ...style,
    } as React.CSSProperties;

    // Extract outer layout classes vs inner padding classes cleanly
    const innerPaddingBySize = {
      sm: icon ? "py-1.5 pl-1.5 pr-4 gap-2 text-xs" : "min-h-9 px-4 py-1.5 text-xs gap-1.5",
      default: icon ? "py-2 pl-2.5 pr-6 gap-3 text-sm" : "min-h-12 px-7 py-2.5 text-sm gap-2",
      lg: icon ? "py-2.5 pl-3 pr-8 gap-3.5 text-base" : "min-h-14 px-9 py-3.5 text-base gap-2.5",
    }[size ?? "default"];

    const iconBadgeSize = {
      sm: "w-6 h-6",
      default: "w-8 h-8",
      lg: "w-10 h-10",
    }[size ?? "default"];

    return (
      <button
        ref={assignRef}
        type="button"
        data-liquid-metal-ink-button
        className={cn(
          liquidMetalInkVariants({ variant, size }),
          "p-0 bg-transparent border-0 shadow-[0_14px_34px_-10px_rgba(24,25,49,0.22)]",
          isPressed && "scale-[0.96] translate-y-0 duration-75",
          className
        )}
        style={{
          ...customVars,
          padding: borderWidth,
        }}
        disabled={disabled}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...rest}
      >
        {/* LAYER 1: Animated Liquid Metal Border Rim */}
        <LiquidMetalBorder
          colorBack={metalConfig?.colorBack ?? "#8c96b8"}
          colorTint={metalConfig?.colorTint ?? "#ffffff"}
          speed={metalConfig?.speed ?? 0.45}
          repetition={metalConfig?.repetition ?? 4}
          distortion={metalConfig?.distortion ?? 0.15}
          scale={metalConfig?.scale ?? 1}
        />

        {/* LAYER 2: Inner Pill Surface + Liquid Ink Turbulence & ClipPath */}
        <div
          ref={innerPillRef}
          className={cn(
            "relative z-10 inline-flex items-center justify-center rounded-full overflow-hidden",
            "bg-[var(--liquid-bg)] transition-colors duration-200",
            innerPaddingBySize
          )}
        >
          {/* SVG Liquid Ink Blob + Click Ripple */}
          <svg
            ref={svgRef}
            className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <filter
                id={filterId}
                x="-35%"
                y="-45%"
                width="170%"
                height="190%"
                colorInterpolationFilters="sRGB"
              >
                <feTurbulence
                  ref={turbulenceRef}
                  type="fractalNoise"
                  baseFrequency={`${parsedFreq.baseX} ${parsedFreq.baseY}`}
                  numOctaves={2}
                  seed={8}
                  result="liquid-noise"
                />
                <feDisplacementMap
                  ref={displacementRef}
                  in="SourceGraphic"
                  in2="liquid-noise"
                  scale={5}
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
              <clipPath id={clipPathId} clipPathUnits="userSpaceOnUse">
                <ellipse ref={clipEllipseRef} cx={0} cy={0} rx={0} ry={0} />
              </clipPath>
            </defs>

            <ellipse
              ref={blobRef}
              filter={`url(#${filterId})`}
              className="fill-[var(--liquid-fill)]"
              cx={0}
              cy={0}
              rx={0}
              ry={0}
            />

            <circle
              ref={rippleRef}
              filter={`url(#${filterId})`}
              cx={0}
              cy={0}
              r={0}
              className="fill-none stroke-current"
              style={{
                stroke: "var(--liquid-active-text)",
                strokeWidth: "2.4px",
                display: "none",
              }}
            />
          </svg>

          {/* Base Content Layer */}
          <span
            ref={contentRef}
            data-liquid-content
            className={cn(
              "pointer-events-none relative z-10 inline-flex items-center justify-center gap-2.5 text-[var(--liquid-text)] transition-transform duration-100",
              isPressed && "scale-[0.98]"
            )}
          >
            {icon && (
              <span
                className={cn(
                  "inline-flex items-center justify-center rounded-full bg-black/[0.06] dark:bg-white/10",
                  iconBadgeSize
                )}
              >
                {icon}
              </span>
            )}
            {children}
          </span>

          {/* Clipped Inverted Content Layer */}
          <span
            ref={invertedRef}
            data-liquid-inverted
            className={cn(
              "pointer-events-none absolute inset-0 z-20 inline-flex items-center justify-center gap-2.5 px-[inherit] text-[var(--liquid-active-text)] transition-transform duration-100 [&_[data-liquid-text]]:before:content-[attr(data-liquid-text)]",
              isPressed && "scale-[0.98]"
            )}
            style={{
              clipPath: `var(--liquid-clip)`,
              WebkitClipPath: `var(--liquid-clip)`,
            }}
            aria-hidden="true"
          />
        </div>
      </button>
    );
  }
);

LiquidMetalInkButton.displayName = "LiquidMetalInkButton";
export default LiquidMetalInkButton;