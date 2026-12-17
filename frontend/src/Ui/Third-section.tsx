"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { PastelWaveSectionBackground } from "@/Components/Background";

export interface ProjectItem {
  id: string | number;
  tabTitle: string;
  title: string;
  description: string;
  image: string;
  link?: string;
  primaryButtonLabel?: string;
  secondaryButtonLabel?: string;
  secondaryButtonHref?: string;
  serviceName?: string;
  color: string;
  textColor?: string;
}

export interface ThirdSectionConfigPayload {
  showTopBar: boolean;
  topBarTitle: string;
  showTopBarHint: boolean;
  topBarHint: string;
  showIntro: boolean;
  title: string;
  subtitle: string;
  showScrollPill: boolean;
  scrollIndicatorText: string;
  showPrimaryButton: boolean;
  primaryButtonLabel: string;
  showSecondaryButton: boolean;
  secondaryButtonLabel: string;
  secondaryButtonHref: string;
  emptyStateText: string;
  showBackgroundWave: boolean;
  showFooter: boolean;
  footerTitle: string;
  footerSubtitle: string;
  enableLenis: boolean;
  backgroundColor: string;
  textColor: string;
  subtitleColor: string;
  primaryButtonBg: string;
  primaryButtonTextColor: string;
  projects: ProjectItem[];
}

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: "nepalhotspot-website",
    tabTitle: "01 · Nepalhotspot Web",
    title: "Nepalhotspot Website",
    description:
      "A discovery and local guide platform built to help travelers and locals explore destinations, spots, and experiences across Nepal with fast search and clean editorial navigation.",
    image:
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1600&q=80",
    link: "https://nepalhotspot.com",
    primaryButtonLabel: "",
    secondaryButtonLabel: "",
    secondaryButtonHref: "",
    serviceName: "Custom Website Development",
    color: "#DCE6FF",
    textColor: "#16162c",
  },
  {
    id: "himalayannuts-ecommerce",
    tabTitle: "02 · HimalayanNuts",
    title: "Himalayannuts Ecommerse website",
    description:
      "An e-commerce storefront crafted for Himalayan nuts and specialty goods, featuring structured product catalogs, clear trust hierarchy, and a smooth mobile-first buying journey.",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=80",
    link: "https://himalayannuts.com",
    primaryButtonLabel: "",
    secondaryButtonLabel: "",
    secondaryButtonHref: "",
    serviceName: "Ecommerce Website Development",
    color: "#F7D1CD",
    textColor: "#16162c",
  },
  {
    id: "chat-app",
    tabTitle: "03 · Chat App",
    title: "Chat App",
    description:
      "A real-time messaging application engineered for instant conversations, responsive state updates, and clean thread readability across desktop and mobile screens.",
    image:
      "https://images.unsplash.com/photo-1611746872915-64382b5c76da?auto=format&fit=crop&w=1600&q=80",
    link: "#chat-app",
    primaryButtonLabel: "",
    secondaryButtonLabel: "",
    secondaryButtonHref: "",
    serviceName: "App Development",
    color: "#C9DFF5",
    textColor: "#16162c",
  },
  {
    id: "nepal-hotspot-app",
    tabTitle: "04 · Nepal Hotspot App",
    title: "Nepal Hotspot App",
    description:
      "A mobile companion app bringing curated places, location-aware discovery, and quick saved lists into a snappy, thumb-friendly experience on the go.",
    image:
      "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1600&q=80",
    link: "#nepal-hotspot-app",
    primaryButtonLabel: "",
    secondaryButtonLabel: "",
    secondaryButtonHref: "",
    serviceName: "App Development",
    color: "#C8EBD8",
    textColor: "#16162c",
  },
  {
    id: "astra-ecommerce",
    tabTitle: "05 · Astra Ecommerse",
    title: "Astra Ecommerse",
    description:
      "A high-converting online retail experience designed around crisp merchandising grids, fast collection browsing, and streamlined cart-to-checkout conversion flows.",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=80",
    link: "#astra-ecommerce",
    primaryButtonLabel: "",
    secondaryButtonLabel: "",
    secondaryButtonHref: "",
    serviceName: "Ecommerce Website Development",
    color: "#F7E0C8",
    textColor: "#16162c",
  },
  {
    id: "kashyap-restaurant",
    tabTitle: "06 · Kashyap Resturent",
    title: "Kashyap Resturent",
    description:
      "A warm, inviting restaurant web experience showcasing signature dishes, menu highlights, table inquiries, and instant mobile access for hungry guests.",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80",
    link: "#kashyap-restaurant",
    primaryButtonLabel: "",
    secondaryButtonLabel: "",
    secondaryButtonHref: "",
    serviceName: "Restaurants Website Development",
    color: "#DDD4F2",
    textColor: "#16162c",
  },
];

export const DEFAULT_THIRD_SECTION: ThirdSectionConfigPayload = {
  showTopBar: true,
  topBarTitle: "Selected Work",
  showTopBarHint: true,
  topBarHint: "Scroll to explore · Click any build to preview",
  showIntro: true,
  title: "Our Projects",
  subtitle:
    "Real web, e-commerce, and mobile builds crafted by Triga Technology for growing brands.",
  showScrollPill: true,
  scrollIndicatorText: "Scroll to explore",
  showPrimaryButton: true,
  primaryButtonLabel: "View Website",
  showSecondaryButton: true,
  secondaryButtonLabel: "Buy Service",
  secondaryButtonHref: "#contact",
  emptyStateText: "Add at least one project to display the portfolio deck.",
  showBackgroundWave: true,
  showFooter: false,
  footerTitle: "Triga Technology",
  footerSubtitle: "Web · E-commerce · Mobile Apps · Restaurants",
  enableLenis: true,
  backgroundColor: "#eef3ff",
  textColor: "#16162c",
  subtitleColor: "#3a3d56",
  primaryButtonBg: "#16162c",
  primaryButtonTextColor: "#ffffff",
  projects: DEFAULT_PROJECTS,
};

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function navigateHref(href: string) {
  if (!href || href === "#") return;
  if (href === "#top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  if (href.startsWith("#")) {
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
      return;
    }
    window.location.hash = href;
    return;
  }
  window.location.assign(href);
}

interface AnimatedCardProps {
  project: ProjectItem;
  index: number;
  totalCards: number;
  isMobile: boolean;
  smoothProgress: MotionValue<number>;
  showPrimaryButton: boolean;
  primaryButtonLabel: string;
  showSecondaryButton: boolean;
  secondaryButtonLabel: string;
  secondaryButtonHref: string;
  primaryButtonBg: string;
  primaryButtonTextColor: string;
  defaultTextColor: string;
  onBuyService?: (project: ProjectItem) => void;
}

function buildCardKeyframes(index: number, totalCards: number, isMobile: boolean) {
  const steps: number[] = [];
  const yValues: number[] = [];
  const scaleValues: number[] = [];
  const numTransitions = Math.max(totalCards - 1, 1);
  const entryY = isMobile ? 720 : 900;
  const stackStepY = isMobile ? 22 : 48;
  const scaleStep = isMobile ? 0.032 : 0.038;

  for (let step = 0; step <= numTransitions; step++) {
    const progress = step / numTransitions;
    steps.push(progress);

    if (step < index) {
      yValues.push(entryY);
      scaleValues.push(1);
    } else if (step === index) {
      yValues.push(0);
      scaleValues.push(1);
    } else {
      const stackDepth = step - index;
      yValues.push(-stackDepth * stackStepY);
      scaleValues.push(1 - stackDepth * scaleStep);
    }
  }

  if (index === 0) {
    return {
      steps,
      y: yValues,
      scale: scaleValues,
    };
  }

  const entryStart = (index - 1) / numTransitions;
  const entryEnd = index / numTransitions;
  const fullSteps: number[] = [];
  const fullY: number[] = [];
  const fullScale: number[] = [];

  for (let i = 0; i < steps.length; i++) {
    if (steps[i] < entryStart) {
      fullSteps.push(steps[i]);
      fullY.push(entryY);
      fullScale.push(1);
    }
  }

  fullSteps.push(entryStart);
  fullY.push(entryY);
  fullScale.push(1);

  for (let i = 0; i < steps.length; i++) {
    if (steps[i] >= entryEnd) {
      fullSteps.push(steps[i]);
      fullY.push(yValues[i]);
      fullScale.push(scaleValues[i]);
    }
  }

  return {
    steps: fullSteps,
    y: fullY,
    scale: fullScale,
  };
}

function AnimatedCard({
  project,
  index,
  totalCards,
  isMobile,
  smoothProgress,
  showPrimaryButton,
  primaryButtonLabel,
  showSecondaryButton,
  secondaryButtonLabel,
  secondaryButtonHref,
  primaryButtonBg,
  primaryButtonTextColor,
  defaultTextColor,
  onBuyService,
}: AnimatedCardProps) {
  const keyframes = buildCardKeyframes(index, totalCards, isMobile);
  const y = useTransform(smoothProgress, keyframes.steps, keyframes.y);
  const scale = useTransform(smoothProgress, keyframes.steps, keyframes.scale);

  const cardTextColor = project.textColor || defaultTextColor || "#16162c";
  const primaryLabel = project.primaryButtonLabel?.trim() || primaryButtonLabel;
  const primaryHref = project.link?.trim() || "#";
  const secondaryLabel =
    project.secondaryButtonLabel?.trim() || secondaryButtonLabel;
  const secondaryHref =
    project.secondaryButtonHref?.trim() || secondaryButtonHref;
  const hasSecondaryLink = Boolean(secondaryHref && secondaryHref !== "#");

  return (
    <motion.div
      style={{
        y,
        scale,
        zIndex: 700 + index * 10,
        transformOrigin: "center top",
        willChange: "transform",
      }}
      className="absolute inset-x-0 top-0 w-full select-none"
    >
      <article className="group relative box-border w-full pt-12 sm:pt-14">
        <div
          style={{ backgroundColor: project.color, color: cardTextColor }}
          className="absolute left-0 top-0 flex h-12 w-48 items-center rounded-t-2xl px-4 text-sm font-semibold tracking-tight shadow-[inset_0_-1px_0_rgba(0,0,0,0.04)] sm:h-14 sm:w-64 sm:px-6 sm:text-base"
        >
          <span className="truncate">{project.tabTitle}</span>
        </div>

        <div
          style={{ backgroundColor: project.color, color: cardTextColor }}
          className="relative grid min-h-[24rem] grid-cols-1 items-center gap-4 overflow-hidden rounded-b-2xl rounded-tr-2xl p-4 shadow-[0_4px_8px_-4px_rgba(0,0,0,0.12),inset_0_-2px_4px_-2px_rgba(0,0,0,0.25)] sm:gap-6 sm:p-8 md:min-h-[33rem] md:grid-cols-[minmax(0,1.12fr)_minmax(16rem,0.88fr)] md:gap-14 md:p-8"
        >
          <div className="z-10 flex flex-col items-start gap-2.5 sm:gap-4">
            <h3 className="m-0 text-xl font-bold leading-tight tracking-tight sm:text-3xl">
              {project.title}
            </h3>

            <p className="m-0 text-sm font-normal leading-relaxed tracking-normal opacity-80 line-clamp-3 sm:line-clamp-none sm:text-lg">
              {project.description}
            </p>

            {(showPrimaryButton || showSecondaryButton) && (
              <div className="mt-1 flex flex-wrap items-center gap-2.5 sm:mt-2 sm:gap-3">
                {showPrimaryButton && (
                  <a
                    href={primaryHref}
                    target={
                      primaryHref.startsWith("http") ? "_blank" : undefined
                    }
                    rel={
                      primaryHref.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    onClick={(e) => {
                      if (!primaryHref || primaryHref === "#") {
                        e.preventDefault();
                        return;
                      }
                      if (primaryHref.startsWith("#")) {
                        e.preventDefault();
                        navigateHref(primaryHref);
                      }
                    }}
                    style={{
                      backgroundColor: primaryButtonBg,
                      color: primaryButtonTextColor,
                    }}
                    className="inline-flex cursor-pointer items-center justify-center rounded-full px-4 py-2 text-xs font-semibold no-underline transition-transform duration-200 hover:-translate-y-0.5 hover:brightness-110 sm:px-5 sm:py-2.5 sm:text-sm"
                  >
                    {primaryLabel}
                  </a>
                )}

                {showSecondaryButton &&
                  (hasSecondaryLink ? (
                    <a
                      href={secondaryHref}
                      target={
                        secondaryHref.startsWith("http") ? "_blank" : undefined
                      }
                      rel={
                        secondaryHref.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        onBuyService?.(project);
                        if (secondaryHref.startsWith("#")) {
                          e.preventDefault();
                          navigateHref(secondaryHref);
                        }
                      }}
                      className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#16162c]/25 bg-white/95 px-4 py-2 text-xs font-semibold text-[#16162c] no-underline transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white sm:px-5 sm:py-2.5 sm:text-sm"
                    >
                      {secondaryLabel}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onBuyService?.(project);
                      }}
                      className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#16162c]/25 bg-white/95 px-4 py-2 text-xs font-semibold text-[#16162c] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white sm:px-5 sm:py-2.5 sm:text-sm"
                    >
                      {secondaryLabel}
                    </button>
                  ))}
              </div>
            )}
          </div>

          <div className="relative h-44 w-full overflow-hidden rounded-xl bg-white/25 sm:h-72 md:h-96 lg:h-[25rem]">
            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                decoding="async"
                loading="eager"
                className="block h-full w-full rounded-xl object-cover transition-transform duration-500 md:group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-xl border border-black/10 text-xs font-semibold opacity-60">
                No preview image
              </div>
            )}
          </div>
        </div>
      </article>
    </motion.div>
  );
}

export interface ScrollStackDeckProps {
  projects?: ProjectItem[];
  title?: string;
  subtitle?: string;
  scrollIndicatorText?: string;
  className?: string;
  showFooter?: boolean;
  enableLenis?: boolean;
  /** Nested overflow parent. Omit on a full-page landing (window + Lenis). */
  container?: RefObject<HTMLElement | null>;
  onBuyService?: (project: ProjectItem) => void;
}

export function ScrollStackDeck({
  projects: projectsProp,
  title: titleProp,
  subtitle: subtitleProp,
  scrollIndicatorText: scrollIndicatorTextProp,
  className = "",
  showFooter: showFooterProp,
  enableLenis: enableLenisProp,
  container,
  onBuyService,
}: ScrollStackDeckProps) {
  const [config, setConfig] = useState<ThirdSectionConfigPayload>(
    DEFAULT_THIRD_SECTION
  );

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/third-section`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config) {
          const merged: ThirdSectionConfigPayload = {
            ...DEFAULT_THIRD_SECTION,
            ...data.config,
            projects: Array.isArray(data.config.projects)
              ? data.config.projects
              : DEFAULT_THIRD_SECTION.projects,
          };
          setConfig((prev) =>
            JSON.stringify(prev) === JSON.stringify(merged) ? prev : merged
          );
        }
      })
      .catch(() => {
        // Keep static defaults if backend is offline.
      });

    return () => {
      active = false;
    };
  }, []);

  const projects = projectsProp ?? config.projects;
  const title = titleProp ?? config.title;
  const subtitle = subtitleProp ?? config.subtitle;
  const scrollIndicatorText =
    scrollIndicatorTextProp ?? config.scrollIndicatorText;
  const showFooter = showFooterProp ?? config.showFooter;
  const enableLenis = enableLenisProp ?? config.enableLenis;

  const {
    showTopBar,
    topBarTitle,
    showTopBarHint,
    topBarHint,
    showIntro,
    showScrollPill,
    showPrimaryButton,
    primaryButtonLabel,
    showSecondaryButton,
    secondaryButtonLabel,
    secondaryButtonHref,
    emptyStateText,
    showBackgroundWave,
    footerTitle,
    footerSubtitle,
    backgroundColor,
    textColor,
    subtitleColor,
    primaryButtonBg,
    primaryButtonTextColor,
  } = config;

  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 767px)").matches
      : false
  );
  const [isTouchDevice, setIsTouchDevice] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(pointer: coarse)").matches
      : false
  );

  useEffect(() => {
    const mobileMq = window.matchMedia("(max-width: 767px)");
    const touchMq = window.matchMedia("(pointer: coarse)");
    const sync = () => {
      setIsMobile(mobileMq.matches);
      setIsTouchDevice(touchMq.matches);
    };
    sync();
    mobileMq.addEventListener("change", sync);
    touchMq.addEventListener("change", sync);
    return () => {
      mobileMq.removeEventListener("change", sync);
      touchMq.removeEventListener("change", sync);
    };
  }, []);

  const hasIntroContent =
    showIntro &&
    Boolean(title || subtitle || (showScrollPill && scrollIndicatorText));

  useEffect(() => {
    if (!enableLenis || container || isTouchDevice) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    let animationFrameId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    };
    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
    };
  }, [enableLenis, container, isTouchDevice]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
    ...(container ? { container } : {}),
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.15,
    restDelta: 0.0005,
  });

  const deckProgress = isMobile || isTouchDevice ? scrollYProgress : smoothProgress;

  return (
    <div
      style={{ backgroundColor, color: textColor }}
      className={`relative min-h-screen w-full overflow-x-clip font-sans antialiased selection:bg-[#f49f77]/30 ${className}`}
    >
      {/* Sticky viewport-sized pastel wave background spanning the entire section */}
      {showBackgroundWave && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
            <PastelWaveSectionBackground />
          </div>
        </div>
      )}

      {(showTopBar || hasIntroContent) && (
        <section className="relative z-10 w-full">
          {/* Top section bar matching ServicesShowcase */}
          {showTopBar && (
            <div className="flex w-full items-center justify-between px-[clamp(20px,4vw,48px)] py-[clamp(18px,3vh,28px)]">
              <div
                style={{ color: textColor }}
                className="text-[clamp(20px,2.2vw,29px)] font-extrabold tracking-[-0.01em]"
              >
                {topBarTitle}
              </div>
              {showTopBarHint && topBarHint && (
                <div
                  style={{ color: textColor }}
                  className="hidden sm:inline-flex items-center gap-2 rounded-full border border-black/5 bg-white/75 px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-sm"
                >
                  <span>{topBarHint}</span>
                </div>
              )}
            </div>
          )}

          {hasIntroContent && (
            <div className="flex w-full flex-col items-center px-[clamp(20px,4vw,48px)] pb-8 pt-6 text-center sm:pb-12 sm:pt-10">
              <div className="flex max-w-3xl flex-col items-center gap-5">
                <div className="flex flex-col items-center gap-3">
                  {title && (
                    <h2
                      style={{ color: textColor }}
                      className="m-0 text-[42px] sm:text-[clamp(2.75rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em]"
                    >
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p
                      style={{ color: subtitleColor }}
                      className="m-0 max-w-2xl text-[15px] font-normal leading-[1.65] tracking-normal sm:text-lg"
                    >
                      {subtitle}
                    </p>
                  )}
                </div>

                {showScrollPill && scrollIndicatorText && (
                  <div className="mt-1 inline-flex items-center justify-center gap-2.5 rounded-full border border-white/85 bg-white/85 px-5 py-2.5 shadow-[0_8px_24px_rgba(40,52,102,0.06)] sm:bg-white/70 sm:backdrop-blur-md">
                    <span
                      style={{ color: textColor }}
                      className="text-sm font-semibold tracking-tight sm:text-base"
                    >
                      {scrollIndicatorText}
                    </span>
                    <motion.svg
                      animate={{ y: [0, 5, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.8,
                        ease: "easeInOut",
                      }}
                      style={{ color: textColor }}
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 4.75v13.5M6.75 13.75l5.25 5.5 5.25-5.5" />
                    </motion.svg>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      <section
        ref={containerRef}
        aria-label="Stacked project showcase"
        className="relative z-10 w-full"
        style={{
          height:
            projects.length > 0
              ? `${projects.length * (isMobile ? 90 : 110)}svh`
              : "60svh",
        }}
      >
        {projects.length === 0 ? (
          <div className="flex h-full items-center justify-center p-8 text-center text-sm opacity-65">
            {emptyStateText}
          </div>
        ) : (
          <div className="pointer-events-none sticky top-0 grid h-[100svh] min-h-[100svh] w-full place-items-center px-[clamp(16px,4vw,48px)]">
            <div className="pointer-events-auto relative mt-12 h-[29rem] min-h-[29rem] w-full overflow-visible sm:mt-16 sm:h-[34rem] sm:min-h-[34rem] md:mt-20 md:h-[37rem] md:min-h-[37rem]">
              {projects.map((project, index) => (
                <AnimatedCard
                  key={project.id}
                  project={project}
                  index={index}
                  totalCards={projects.length}
                  isMobile={isMobile}
                  smoothProgress={deckProgress}
                  showPrimaryButton={showPrimaryButton}
                  primaryButtonLabel={primaryButtonLabel}
                  showSecondaryButton={showSecondaryButton}
                  secondaryButtonLabel={secondaryButtonLabel}
                  secondaryButtonHref={secondaryButtonHref}
                  primaryButtonBg={primaryButtonBg}
                  primaryButtonTextColor={primaryButtonTextColor}
                  defaultTextColor={textColor}
                  onBuyService={onBuyService}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {showFooter ? (
        <footer
          style={{ color: subtitleColor }}
          className="relative z-10 flex h-[50vh] flex-col items-center justify-center gap-2 text-sm"
        >
          <p style={{ color: textColor }} className="font-semibold">
            {footerTitle}
          </p>
          <p className="text-xs opacity-80">{footerSubtitle}</p>
        </footer>
      ) : null}
    </div>
  );
}

export default ScrollStackDeck;
