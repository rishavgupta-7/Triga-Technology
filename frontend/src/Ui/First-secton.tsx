import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  MessageCircle,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Users,
  UtensilsCrossed,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { PastelWaveSectionBackground } from "../Components/Background";
import FlipText from "../Components/Flip";
import LiquidMetalInkButton from "../Components/Button-effect";
import { Hero3DVisual, type VisualMode } from "./FirstSectionVisuals";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const ICON_MAP: Record<string, LucideIcon> = {
  Code2,
  Smartphone,
  ShoppingBag,
  ShoppingCart,
  UtensilsCrossed,
  Users,
  MessageCircle,
  Briefcase,
  Rocket,
  Sparkles,
  ShieldCheck,
  Award,
  Globe,
  Zap,
  Layers,
  Cpu,
  Database,
};

const ORBIT_POSITIONS = [
  "top-1 left-0 sm:top-3 sm:left-2",
  "top-1 right-0 sm:top-4 sm:right-2",
  "top-[45%] -translate-y-1/2 left-0",
  "bottom-1 left-1 sm:bottom-3 sm:left-4",
  "bottom-2 right-0 sm:bottom-6 sm:right-2",
];

const THEME_CLASSES: Record<string, string> = {
  lavender: "bg-[#eef1ff] text-[#282b4a]",
  dark: "bg-[#1a1c36] text-white shadow-sm",
  peach: "bg-[#fdece4] text-[#c85a32]",
};

export interface OrbitCardItem {
  id: string;
  titleTop: string;
  titleBottom: string;
  iconName: string;
  layout: "row" | "col";
  theme: "lavender" | "dark" | "peach";
}

export interface MetricItem {
  iconName: string;
  value: string;
  label: string;
}

export interface FirstSectionConfigPayload {
  showCategoryPill: boolean;
  categoryTags: string[];
  headingLines: string;
  headingHighlight: string;
  headingHighlightColor: string;
  subtitle: string;
  showPrimaryCta: boolean;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  showSecondaryCta: boolean;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  showMetrics: boolean;
  metrics: MetricItem[];
  visualMode: VisualMode | string;
  customVisualUrl: string;
  customVisualAlt: string;
  enable3dTilt: boolean;
  showOrbitRing: boolean;
  showGlow: boolean;
  showOrbitCards: boolean;
  orbitCards: OrbitCardItem[];
}

export const DEFAULT_FIRST_SECTION: FirstSectionConfigPayload = {
  showCategoryPill: true,
  categoryTags: ["Software", "Web", "E-commerce", "Mobile"],
  headingLines: "We Build Digital\nExperiences That\nMove Businesses",
  headingHighlight: "Forward.",
  headingHighlightColor: "#f49f77",
  subtitle:
    "**Triga Technology** is a product-focused tech company that builds modern, scalable and **high-performance** web, e-commerce and mobile solutions for growing brands.",
  showPrimaryCta: true,
  primaryCtaLabel: "Get Started",
  primaryCtaHref: "#",
  showSecondaryCta: true,
  secondaryCtaLabel: "Explore Our Work",
  secondaryCtaHref: "#",
  showMetrics: true,
  metrics: [
    { iconName: "Briefcase", value: "50+", label: "Projects Delivered" },
    { iconName: "Users", value: "25+", label: "Happy Clients" },
    { iconName: "MessageCircle", value: "10+", label: "Brands Empowered" },
  ],
  visualMode: "laptop",
  customVisualUrl: "",
  customVisualAlt: "3D Showcase Visual",
  enable3dTilt: true,
  showOrbitRing: true,
  showGlow: true,
  showOrbitCards: true,
  orbitCards: [
    {
      id: "mern",
      titleTop: "MERN",
      titleBottom: "Development",
      iconName: "Code2",
      layout: "row",
      theme: "lavender",
    },
    {
      id: "shopify",
      titleTop: "Shopify",
      titleBottom: "Solutions",
      iconName: "ShoppingBag",
      layout: "col",
      theme: "dark",
    },
    {
      id: "mobile",
      titleTop: "Mobile",
      titleBottom: "Apps",
      iconName: "Smartphone",
      layout: "col",
      theme: "lavender",
    },
    {
      id: "ecommerce",
      titleTop: "Ecommerce",
      titleBottom: "Website",
      iconName: "ShoppingCart",
      layout: "row",
      theme: "lavender",
    },
    {
      id: "restaurants",
      titleTop: "Restaurants",
      titleBottom: "Website",
      iconName: "UtensilsCrossed",
      layout: "col",
      theme: "peach",
    },
  ],
};

function renderFormattedSubtitle(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#181931]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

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
  }
  window.location.assign(href);
}

function HeroVisualShowcase({
  config,
}: {
  config: FirstSectionConfigPayload;
}) {
  const orbitCards = config.orbitCards || [];

  return (
    <div className="relative w-full max-w-[600px] mx-auto lg:ml-auto lg:mr-0 select-none py-10 sm:py-12 px-2 sm:px-6">
      {config.showOrbitRing && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-5 sm:inset-8 rounded-full border border-dashed border-[#8ca2e8]/30"
        />
      )}

      {config.showGlow && (
        <div
          className="pointer-events-none absolute -top-6 right-0 w-[300px] h-[300px] sm:w-[420px] sm:h-[420px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle at 45% 45%, rgba(252, 203, 180, 0.88) 0%, rgba(252, 203, 180, 0.35) 55%, rgba(252, 203, 180, 0) 75%)",
          }}
        />
      )}

      {config.showOrbitCards &&
        orbitCards.map((card, index) => {
          const Icon = ICON_MAP[card.iconName] || Code2;
          const isRow = card.layout === "row";
          const position = ORBIT_POSITIONS[index % ORBIT_POSITIONS.length];
          const iconBg = THEME_CLASSES[card.theme] || THEME_CLASSES.lavender;

          return (
            <div
              key={`${card.id}-${index}`}
              className={`pointer-events-auto absolute ${position} z-20 inline-flex ${
                isRow
                  ? "items-center gap-2 sm:gap-3 px-2.5 py-2 sm:px-4 sm:py-3"
                  : "flex-col items-center justify-center w-[86px] py-2 sm:w-[114px] sm:py-3.5 px-2"
              } rounded-xl sm:rounded-2xl bg-white/85 backdrop-blur-md border border-white/95 shadow-[0_12px_28px_rgba(36,44,88,0.11)] transition-transform duration-300 hover:-translate-y-1`}
            >
              <div
                className={`flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl ${iconBg} ${
                  isRow ? "" : "mb-1 sm:mb-1.5"
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] stroke-[2]" />
              </div>
              <div className={`${isRow ? "text-left" : "text-center"} flex flex-col leading-tight`}>
                {card.titleTop ? (
                  <FlipText
                    duration={3.2}
                    delay={index * 0.35}
                    className="text-[10.5px] sm:text-[12.5px] font-bold text-[#181931] whitespace-nowrap leading-[1.25]"
                  >
                    {card.titleTop}
                  </FlipText>
                ) : null}
                {card.titleBottom ? (
                  <FlipText
                    duration={3.2}
                    delay={index * 0.35 + 0.15}
                    className="text-[10.5px] sm:text-[12.5px] font-bold text-[#181931] whitespace-nowrap leading-[1.25]"
                  >
                    {card.titleBottom}
                  </FlipText>
                ) : null}
              </div>
            </div>
          );
        })}

      <Hero3DVisual
        visualMode={config.visualMode}
        customVisualUrl={config.customVisualUrl}
        customVisualAlt={config.customVisualAlt}
        enable3dTilt={config.enable3dTilt}
      />
    </div>
  );
}

export interface HeroSectionProps {
  onGetStarted?: () => void;
  onExploreWork?: () => void;
}

export function HeroSection({
  onGetStarted,
  onExploreWork,
}: HeroSectionProps) {
  const [config, setConfig] = useState<FirstSectionConfigPayload>(DEFAULT_FIRST_SECTION);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/first-section`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config) {
          setConfig({ ...DEFAULT_FIRST_SECTION, ...data.config });
        }
      })
      .catch(() => {
        // Keep static defaults if backend is offline.
      });
    return () => {
      active = false;
    };
  }, []);

  const headingLines = (config.headingLines || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const categoryTags = config.categoryTags || [];
  const metrics = config.metrics || [];

  const handlePrimaryClick = () => {
    onGetStarted?.();
    navigateHref(config.primaryCtaHref);
  };

  const handleSecondaryClick = () => {
    onExploreWork?.();
    navigateHref(config.secondaryCtaHref);
  };

  return (
    <section
      id="home"
      className="relative w-full min-h-[700px] lg:min-h-[820px] flex items-center overflow-hidden font-sans antialiased selection:bg-[#f49f77]/30"
    >
      <PastelWaveSectionBackground className="z-0" />

      {/* Full-Width Content Container */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20 xl:px-24 pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-28 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12 xl:gap-16">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col items-start text-left max-w-xl xl:max-w-[600px]">
            {/* Top Category Pill */}
            {config.showCategoryPill && categoryTags.length > 0 && (
              <div className="inline-flex flex-wrap items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#dbe5ff]/90 backdrop-blur-sm border border-white/80 shadow-[0_2px_10px_rgba(65,86,165,0.06)] mb-6">
                {categoryTags.map((tag, idx) => (
                  <React.Fragment key={`${tag}-${idx}`}>
                    {idx > 0 && <span className="w-1 h-1 rounded-full bg-[#5f6b9c]" />}
                    <span className="text-xs sm:text-[13px] font-semibold tracking-tight text-[#1e2242]">
                      {tag}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Hero Heading */}
            <h1 className="text-[2.6rem] sm:text-[3.35rem] xl:text-[4.2rem] 2xl:text-[4.5rem] font-extrabold tracking-[-0.03em] leading-[1.07] text-[#16162c] mb-5">
              {headingLines.map((line, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <br />}
                  {line}
                </React.Fragment>
              ))}
              {config.headingHighlight ? (
                <>
                  {headingLines.length > 0 && <br />}
                  <span style={{ color: config.headingHighlightColor || "#f49f77" }}>
                    {config.headingHighlight}
                  </span>
                </>
              ) : null}
            </h1>

            {/* Subtitle */}
            {config.subtitle ? (
              <p className="text-[15px] sm:text-base xl:text-[17px] leading-[1.65] text-[#3a3d56] max-w-[540px] mb-8">
                {renderFormattedSubtitle(config.subtitle)}
              </p>
            ) : null}

            {/* CTA Buttons */}
            {(config.showPrimaryCta || config.showSecondaryCta) && (
              <div className="flex flex-wrap items-center gap-4 mb-12">
                {config.showPrimaryCta && (
                  <LiquidMetalInkButton
                    type="button"
                    variant="coral"
                    size="default"
                    onClick={handlePrimaryClick}
                    surfaceColor="#f7c5ae"
                    fillColor="#181931"
                    textColor="#181931"
                    activeTextColor="#ffffff"
                    borderWidth={3}
                    metalConfig={{
                      colorBack: "#f4b699",
                      colorTint: "#fff5ef",
                      speed: 0.5,
                      repetition: 4,
                      distortion: 0.16,
                    }}
                    className="font-bold text-[15px]"
                  >
                    <span>{config.primaryCtaLabel}</span>
                    <ArrowUpRight className="w-4 h-4 stroke-[2.4] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </LiquidMetalInkButton>
                )}

                {config.showSecondaryCta && (
                  <LiquidMetalInkButton
                    type="button"
                    variant="default"
                    size="default"
                    onClick={handleSecondaryClick}
                    surfaceColor="#ffffff"
                    fillColor="#6b88ff"
                    textColor="#181931"
                    activeTextColor="#ffffff"
                    borderWidth={3}
                    metalConfig={{
                      colorBack: "#8ca2e8",
                      colorTint: "#ffffff",
                      speed: 0.45,
                      repetition: 4,
                      distortion: 0.15,
                    }}
                    className="font-bold text-[15px]"
                  >
                    {config.secondaryCtaLabel}
                  </LiquidMetalInkButton>
                )}
              </div>
            )}

            {/* Metrics Strip */}
            {config.showMetrics && metrics.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-8 pt-4 px-5 py-3.5 rounded-2xl bg-white/55 backdrop-blur-md border border-white/80 shadow-[0_8px_24px_rgba(40,52,102,0.06)] w-full max-w-[560px]">
                {metrics.map((item, idx) => {
                  const Icon = ICON_MAP[item.iconName] || Briefcase;
                  return (
                    <div key={`${item.label}-${idx}`} className="flex items-start gap-2.5 sm:gap-3">
                      <div className="mt-1 flex-shrink-0 text-[#232645]">
                        <Icon className="w-5 h-5 sm:w-[22px] sm:h-[22px] stroke-[1.8]" />
                      </div>
                      <div>
                        <div className="text-lg sm:text-[22px] font-extrabold tracking-tight text-[#16162c] leading-none mb-1">
                          {item.value}
                        </div>
                        <div className="text-[11px] sm:text-xs font-medium text-[#4a4e69] leading-snug">
                          {item.label}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <HeroVisualShowcase config={config} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
