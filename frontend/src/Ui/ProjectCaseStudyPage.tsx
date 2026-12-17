"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Layers,
  Maximize2,
  Pause,
  Play,
  Search,
  Volume2,
  VolumeX,
} from "lucide-react";

export interface ProjectCaseStudy {
  slug: string;
  breadcrumbName: string;
  categoryTag: string;
  title: string;
  summary: string;
  stack: string[];
  duration: string;
  deliverable: string;
  result: string;
  challenge: string;
  solution: string;
  keyDeliverables: string[];
  videoPoster: string;
  videoUrl?: string;
  videoDuration: string;
  videoCaption: string;
  desktopImage: string;
  desktopCaption: string;
  mobileImage: string;
  mobileCaption: string;
  showTestimonial?: boolean;
  testimonial: {
    quote: string;
    author: string;
    role: string;
  };
  headerCtaLabel?: string;
  headerCtaHref?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

export interface CaseStudiesConfigPayload {
  showHeader: boolean;
  brandHref: string;
  breadcrumbParentLabel: string;
  breadcrumbParentHref: string;
  navLinks: { label: string; href: string }[];
  showHeaderCta: boolean;
  headerCtaLabel: string;
  headerCtaHref: string;
  challengeHeading: string;
  solutionHeading: string;
  deliverablesHeading: string;
  ctaCardHeading: string;
  showPrimaryCta: boolean;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  showSecondaryCta: boolean;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  accentColor: string;
  checkColor: string;
  caseStudies: ProjectCaseStudy[];
}

export const NEPALHOTSPOT_CASE_STUDY: ProjectCaseStudy = {
  slug: "nepalhotspot",
  breadcrumbName: "Nepalhotspot",
  categoryTag: "CASE STUDY • WEB & MOBILE PLATFORM",
  title: "Nepalhotspot Website & Guide Platform",
  summary:
    "The premier local discovery and travel guide platform for Nepal, engineered with interactive mapping, real-time hotspot search, and fast mobile-first navigation.",
  stack: ["Next.js", "Node.js", "MongoDB", "Mapbox API", "Tailwind CSS"],
  duration: "4 Weeks",
  deliverable: "Full-Stack Web App",
  result: "45% Faster Search, 80K+ Active Users",
  challenge:
    "Creating a unified, fast-loading guide platform that works seamlessly across rural and urban Nepal with offline-ready search and interactive maps.",
  solution:
    "A custom Next.js application integrated with Mapbox for live discovery, optimized image caching for low-bandwidth networks, and an intuitive crowd-sourced spot directory.",
  keyDeliverables: [
    "Dynamic Interactive Maps & Local Filtering",
    "Real-Time User Reviews & Hotspot Ratings",
    "Seamless Mobile-Responsive Layout",
    "Multi-Category Search (Cafes, Viewpoints, Stays)",
    "High-Performance Image Optimization",
  ],
  videoPoster:
    "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1600&q=80",
  videoUrl: "",
  videoDuration: "03:14",
  videoCaption: "Project Walkthrough & Video Tour",
  desktopImage:
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
  desktopCaption: "Desktop Map View",
  mobileImage:
    "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=80",
  mobileCaption: "Mobile-Responsive Guide UI",
  showTestimonial: true,
  testimonial: {
    quote:
      "Triga Technology delivered an exceptional platform that scales effortlessly. Our users love the interactive maps.",
    author: "Aarav Adhikari",
    role: "Co-Founder, Nepalhotspot",
  },
  headerCtaLabel: "",
  headerCtaHref: "",
  primaryCtaLabel: "",
  primaryCtaHref: "",
  secondaryCtaLabel: "",
  secondaryCtaHref: "",
};

export const DEFAULT_CASE_STUDIES: CaseStudiesConfigPayload = {
  showHeader: true,
  brandHref: "/",
  breadcrumbParentLabel: "Projects",
  breadcrumbParentHref: "/#projects",
  navLinks: [
    { label: "Home", href: "/#home" },
    { label: "About", href: "/#services" },
    { label: "Services", href: "/services" },
    { label: "Resources", href: "/#contact" },
  ],
  showHeaderCta: true,
  headerCtaLabel: "Buy Service",
  headerCtaHref: "/#contact",
  challengeHeading: "The Challenge",
  solutionHeading: "The Solution",
  deliverablesHeading: "Key Deliverables",
  ctaCardHeading: "Ready to build something similar?",
  showPrimaryCta: true,
  primaryCtaLabel: "Buy This Service",
  primaryCtaHref: "/#contact",
  showSecondaryCta: true,
  secondaryCtaLabel: "Request Custom Quote",
  secondaryCtaHref: "/#contact",
  bgStart: "#eef3ff",
  bgMid: "#f5f6ff",
  bgEnd: "#fdf2ec",
  accentColor: "#f49f77",
  checkColor: "#4a7dff",
  caseStudies: [NEPALHOTSPOT_CASE_STUDY],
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
    window.location.assign(`/${href}`);
    return;
  }
  window.location.assign(href);
}

export interface ProjectCaseStudyPageProps {
  slug?: string;
  project?: ProjectCaseStudy;
  className?: string;
  onBuyService?: (project: ProjectCaseStudy) => void;
  onRequestQuote?: (project: ProjectCaseStudy) => void;
  onBackToProjects?: () => void;
}

export function ProjectCaseStudyPage({
  slug,
  project: projectProp,
  className = "",
  onBuyService,
  onRequestQuote,
  onBackToProjects,
}: ProjectCaseStudyPageProps) {
  const [config, setConfig] = useState<CaseStudiesConfigPayload>(
    DEFAULT_CASE_STUDIES
  );
  const [loaded, setLoaded] = useState(Boolean(projectProp));
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/case-studies`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config) {
          const merged: CaseStudiesConfigPayload = {
            ...DEFAULT_CASE_STUDIES,
            ...data.config,
            navLinks: Array.isArray(data.config.navLinks)
              ? data.config.navLinks
              : DEFAULT_CASE_STUDIES.navLinks,
            caseStudies: Array.isArray(data.config.caseStudies)
              ? data.config.caseStudies
              : DEFAULT_CASE_STUDIES.caseStudies,
          };
          setConfig((prev) =>
            JSON.stringify(prev) === JSON.stringify(merged) ? prev : merged
          );
        }
      })
      .catch(() => {
        // Keep static defaults if backend is offline.
      })
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const project = useMemo(() => {
    if (projectProp) return projectProp;
    const list = config.caseStudies || [];
    if (slug) {
      const normalized = slug.trim().toLowerCase();
      return list.find((item) => item.slug.toLowerCase() === normalized) || null;
    }
    return list[0] || NEPALHOTSPOT_CASE_STUDY;
  }, [projectProp, config.caseStudies, slug]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid || !project?.videoUrl) {
      setIsPlaying((prev) => !prev);
      return;
    }
    if (vid.paused) {
      vid.play();
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (vid) vid.muted = !isMuted;
    setIsMuted((prev) => !prev);
  };

  if (!project && loaded) {
    return (
      <div
        className={`min-h-screen w-full font-sans text-[#16162c] antialiased flex items-center justify-center px-6 py-16 ${className}`}
        style={{
          background: `linear-gradient(120deg, ${config.bgStart} 0%, ${config.bgMid} 55%, ${config.bgEnd} 100%)`,
        }}
      >
        <div className="max-w-md rounded-3xl border border-white bg-white/85 p-8 text-center shadow-lg backdrop-blur-md space-y-4">
          <h1 className="text-2xl font-extrabold text-[#111329]">
            Case study not found
          </h1>
          <p className="text-sm text-[#4a4f6d]">
            The project page &ldquo;{slug}&rdquo; could not be found. Choose one of our published case studies or return to projects.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {(config.caseStudies || []).map((cs) => (
              <a
                key={cs.slug}
                href={`/projects/${cs.slug}`}
                className="rounded-full bg-[#16162c] px-4 py-2 text-xs font-bold text-white no-underline hover:bg-[#272a4d]"
              >
                {cs.breadcrumbName || cs.title}
              </a>
            ))}
            <a
              href={config.breadcrumbParentHref || "/#projects"}
              className="rounded-full border border-[#cfd5e6] bg-white px-4 py-2 text-xs font-bold text-[#16162c] no-underline hover:border-[#16162c]"
            >
              Back to {config.breadcrumbParentLabel || "Projects"}
            </a>
          </div>
        </div>
      </div>
    );
  }

  const activeProject = project || NEPALHOTSPOT_CASE_STUDY;
  const primaryCtaLabel =
    activeProject.primaryCtaLabel?.trim() || config.primaryCtaLabel;
  const primaryCtaHref =
    activeProject.primaryCtaHref?.trim() || config.primaryCtaHref;
  const secondaryCtaLabel =
    activeProject.secondaryCtaLabel?.trim() || config.secondaryCtaLabel;
  const secondaryCtaHref =
    activeProject.secondaryCtaHref?.trim() || config.secondaryCtaHref;

  const accentColor = config.accentColor || "#f49f77";
  const checkColor = config.checkColor || "#4a7dff";

  return (
    <div
      className={`min-h-screen w-full font-sans text-[#16162c] antialiased ${className}`}
      style={{
        background: `linear-gradient(120deg, ${config.bgStart || "#eef3ff"} 0%, ${config.bgMid || "#f5f6ff"} 55%, ${config.bgEnd || "#fdf2ec"} 100%)`,
      }}
    >
      {/* Main Two-Column Case Study Content */}
      <main className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-10 lg:px-14 lg:py-10">
        {config.showHeader && (
          <nav
            aria-label="Breadcrumb"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/75 px-4 py-1.5 text-[13px] font-medium text-[#5c6280] shadow-sm backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => {
                if (onBackToProjects) onBackToProjects();
                else navigateHref(config.breadcrumbParentHref || "/#projects");
              }}
              className="cursor-pointer transition-colors hover:text-[#16162c]"
            >
              {config.breadcrumbParentLabel || "Projects"}
            </button>
            <span className="text-[#a3a9c2]">/</span>
            <span className="font-bold text-[#16162c]">
              {activeProject.breadcrumbName || activeProject.title}
            </span>
          </nav>
        )}

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN: Narrative, Metrics, Challenge, Solution, Deliverables, CTA */}
          <div className="flex flex-col gap-6 lg:col-span-6">
            {/* Case Study Badge */}
            <div>
              {activeProject.categoryTag && (
                <span className="inline-flex items-center gap-2 rounded-full border border-[#d6dcef] bg-white/80 px-3.5 py-1 text-[11px] font-bold tracking-[0.06em] text-[#454d70] shadow-sm">
                  <Search className="h-3.5 w-3.5 text-[#5b6ea8]" />
                  {activeProject.categoryTag}
                </span>
              )}

              <h1 className="mt-4 text-[2rem] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#111329] sm:text-[2.6rem] xl:text-[2.85rem]">
                {activeProject.title}
              </h1>

              {activeProject.summary && (
                <p className="mt-3.5 max-w-xl text-[15px] leading-[1.65] text-[#434866] sm:text-[16px]">
                  {activeProject.summary}
                </p>
              )}

              {/* Tech Stack Chips */}
              {activeProject.stack?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {activeProject.stack.map((tech, idx) => (
                    <span
                      key={`${tech}-${idx}`}
                      className="rounded-lg border border-[#dce1ef] bg-white/85 px-2.5 py-1 text-[12px] font-semibold text-[#2d3250] shadow-sm"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Key Project Metrics Strip */}
            {(activeProject.duration ||
              activeProject.deliverable ||
              activeProject.result) && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 rounded-2xl border border-white/90 bg-white/75 px-4 py-3 text-[12.5px] font-medium text-[#4a4f6d] shadow-[0_8px_24px_rgba(32,42,88,0.05)] backdrop-blur-sm">
                {activeProject.duration && (
                  <div className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#6c7bb5]" />
                    <span>
                      Duration:{" "}
                      <strong className="font-bold text-[#16162c]">
                        {activeProject.duration}
                      </strong>
                    </span>
                  </div>
                )}
                {activeProject.deliverable && (
                  <div className="inline-flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-[#6c7bb5]" />
                    <span>
                      Deliverable:{" "}
                      <strong className="font-bold text-[#16162c]">
                        {activeProject.deliverable}
                      </strong>
                    </span>
                  </div>
                )}
                {activeProject.result && (
                  <div className="inline-flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-[#6c7bb5]" />
                    <span>
                      Result:{" "}
                      <strong className="font-bold text-[#16162c]">
                        {activeProject.result}
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* The Challenge */}
            {activeProject.challenge && (
              <div>
                <h2 className="text-[16px] font-bold text-[#16162c]">
                  {config.challengeHeading}
                </h2>
                <p className="mt-1.5 text-[14.5px] leading-[1.65] text-[#474c6b]">
                  {activeProject.challenge}
                </p>
              </div>
            )}

            {/* The Solution */}
            {activeProject.solution && (
              <div>
                <h2 className="text-[16px] font-bold text-[#16162c]">
                  {config.solutionHeading}
                </h2>
                <p className="mt-1.5 text-[14.5px] leading-[1.65] text-[#474c6b]">
                  {activeProject.solution}
                </p>
              </div>
            )}

            {/* Key Deliverables */}
            {activeProject.keyDeliverables?.length > 0 && (
              <div>
                <h2 className="text-[16px] font-bold text-[#16162c]">
                  {config.deliverablesHeading}
                </h2>
                <ul className="mt-2.5 space-y-2">
                  {activeProject.keyDeliverables.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="flex items-center gap-2.5 text-[14px] font-medium text-[#2c314f]"
                    >
                      <span
                        style={{ backgroundColor: checkColor }}
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white"
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Bottom CTA Card */}
            {(config.showPrimaryCta || config.showSecondaryCta) && (
              <div className="mt-2 rounded-2xl border border-white/95 bg-white/85 p-5 shadow-[0_14px_34px_rgba(32,42,88,0.06)] backdrop-blur-sm sm:p-6">
                <div className="text-[15.5px] font-bold text-[#16162c]">
                  {config.ctaCardHeading}
                </div>
                <div className="mt-3.5 flex flex-wrap items-center gap-3">
                  {config.showPrimaryCta && (
                    <a
                      href={primaryCtaHref || "#"}
                      onClick={(e) => {
                        onBuyService?.(activeProject);
                        if (!primaryCtaHref || primaryCtaHref === "#") {
                          e.preventDefault();
                          return;
                        }
                        if (primaryCtaHref.startsWith("#")) {
                          e.preventDefault();
                          navigateHref(primaryCtaHref);
                        }
                      }}
                      style={{ backgroundColor: accentColor }}
                      className="group inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-[13.5px] font-bold text-white no-underline shadow-[0_10px_22px_rgba(244,159,119,0.32)] transition-all hover:-translate-y-0.5 hover:brightness-95"
                    >
                      <span>{primaryCtaLabel}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </a>
                  )}

                  {config.showSecondaryCta && (
                    <a
                      href={secondaryCtaHref || "#"}
                      onClick={(e) => {
                        onRequestQuote?.(activeProject);
                        if (!secondaryCtaHref || secondaryCtaHref === "#") {
                          e.preventDefault();
                          return;
                        }
                        if (secondaryCtaHref.startsWith("#")) {
                          e.preventDefault();
                          navigateHref(secondaryCtaHref);
                        }
                      }}
                      className="cursor-pointer rounded-xl border border-[#cfd5e6] bg-white px-5 py-2.5 text-[13.5px] font-bold text-[#16162c] no-underline transition-colors hover:border-[#16162c]"
                    >
                      {secondaryCtaLabel}
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Video Showcase + Desktop/Mobile Previews + Testimonial */}
          <div className="flex flex-col gap-5 lg:col-span-6">
            {/* Interactive Video Showcase Container */}
            <div className="rounded-3xl border border-white/95 bg-white/85 p-3 shadow-[0_16px_42px_rgba(32,42,88,0.08)] backdrop-blur-sm sm:p-4">
              <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#141a32]">
                {activeProject.videoUrl ? (
                  <video
                    ref={videoRef}
                    src={activeProject.videoUrl}
                    poster={activeProject.videoPoster || undefined}
                    onEnded={() => setIsPlaying(false)}
                    className="h-full w-full object-cover"
                    playsInline
                  />
                ) : activeProject.videoPoster ? (
                  <img
                    src={activeProject.videoPoster}
                    alt={`${activeProject.title} video walkthrough`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-white/60">
                    No preview media configured
                  </div>
                )}

                {/* Dark Subtle Gradient for Controls */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />

                {/* Duration Badge */}
                {activeProject.videoDuration && (
                  <span className="absolute right-3.5 top-3.5 rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                    {activeProject.videoDuration}
                  </span>
                )}

                {/* Center Play/Pause Button */}
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                  className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-[#16162c] shadow-lg backdrop-blur-sm transition-transform hover:scale-110"
                >
                  {isPlaying ? (
                    <Pause className="h-6 w-6 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                  )}
                </button>

                {/* Bottom Video Control Bar */}
                <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 text-white">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="cursor-pointer hover:opacity-80"
                    aria-label="Toggle playback"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="h-4 w-4 fill-current" />
                    )}
                  </button>
                  <span className="text-[11px] font-medium tabular-nums">
                    {activeProject.videoDuration}
                  </span>
                  <div className="relative h-1 flex-1 rounded-full bg-white/35">
                    <div
                      className={`absolute left-0 top-0 h-full rounded-full bg-white transition-all ${
                        isPlaying ? "w-2/3" : "w-1/3"
                      }`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={toggleMute}
                    className="cursor-pointer hover:opacity-80"
                    aria-label="Toggle mute"
                  >
                    {isMuted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => videoRef.current?.requestFullscreen?.()}
                    className="cursor-pointer hover:opacity-80"
                    aria-label="Fullscreen"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {activeProject.videoCaption && (
                <p className="mt-2.5 text-center text-[12px] font-medium text-[#5a607f]">
                  {activeProject.videoCaption}
                </p>
              )}

              {/* Two-Column Desktop & Mobile Preview Screenshots */}
              {(activeProject.desktopImage || activeProject.mobileImage) && (
                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#e8ebf5] pt-4 sm:grid-cols-2">
                  <div>
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#e3e7f2] bg-[#f4f6fc]">
                      {activeProject.desktopImage ? (
                        <img
                          src={activeProject.desktopImage}
                          alt={activeProject.desktopCaption || "Desktop preview"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-[#7c829e]">
                          No desktop image
                        </div>
                      )}
                    </div>
                    {activeProject.desktopCaption && (
                      <p className="mt-2 text-center text-[12px] font-medium text-[#5a607f]">
                        {activeProject.desktopCaption}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#e3e7f2] bg-[#f4f6fc]">
                      {activeProject.mobileImage ? (
                        <img
                          src={activeProject.mobileImage}
                          alt={activeProject.mobileCaption || "Mobile preview"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-[#7c829e]">
                          No mobile image
                        </div>
                      )}
                    </div>
                    {activeProject.mobileCaption && (
                      <p className="mt-2 text-center text-[12px] font-medium text-[#5a607f]">
                        {activeProject.mobileCaption}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Client Testimonial Box */}
            {activeProject.showTestimonial !== false &&
              activeProject.testimonial?.quote && (
                <div className="rounded-2xl border border-white/95 bg-white/85 px-6 py-5 shadow-[0_12px_28px_rgba(32,42,88,0.06)] backdrop-blur-sm">
                  <p className="text-[14.5px] font-medium leading-[1.6] text-[#1c1f3a]">
                    “{activeProject.testimonial.quote}”
                  </p>
                  {(activeProject.testimonial.author ||
                    activeProject.testimonial.role) && (
                    <p className="mt-2 text-[12.5px] font-semibold text-[#5f6584]">
                      —{" "}
                      {[
                        activeProject.testimonial.author,
                        activeProject.testimonial.role,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  )}
                </div>
              )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default ProjectCaseStudyPage;
