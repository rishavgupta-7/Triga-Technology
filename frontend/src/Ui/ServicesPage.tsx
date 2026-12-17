"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Calendar,
  Check,
  Code2,
  Globe,
  Layers,
  LayoutTemplate,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Utensils,
  Zap,
} from "lucide-react";

export type ServiceFilter = string;

export interface ServiceCardItem {
  id: string;
  badge: string;
  badgeClass?: string;
  badgeBg?: string;
  badgeTextColor?: string;
  iconBgClass?: string;
  iconBg?: string;
  iconColor?: string;
  iconName?: string;
  category: string;
  title: string;
  description: string;
  highlights: string[];
  stack: string[];
  timeline: string;
  buttonLabel?: string;
  buttonHref?: string;
}

export interface ServicesPageConfigPayload {
  showBanner: boolean;
  showLogo: boolean;
  brandTitle: string;
  brandSubtitle: string;
  badgeText: string;
  heading: string;
  subheading: string;
  showFilters: boolean;
  allFilterLabel: string;
  categories: string[];
  showTimeline: boolean;
  showCardButton: boolean;
  cardButtonLabel: string;
  cardButtonHref: string;
  emptyStateText: string;
  pageBackgroundColor: string;
  textColor: string;
  headingColor: string;
  subheadingColor: string;
  bannerBgStart: string;
  bannerBgMid: string;
  bannerBgEnd: string;
  cardBackgroundColor: string;
  buttonHoverBgColor: string;
  buttonHoverTextColor: string;
  services: ServiceCardItem[];
}

export const DEFAULT_SERVICES_PAGE: ServicesPageConfigPayload = {
  showBanner: true,
  showLogo: true,
  brandTitle: "TRIGA",
  brandSubtitle: "TECHNOLOGY",
  badgeText: "Triga Technology • Services Provided",
  heading: "Our Services",
  subheading: "Brief, results-driven solutions engineered to grow your business.",
  showFilters: true,
  allFilterLabel: "All Services",
  categories: [
    "Web & Full-Stack",
    "E-Commerce",
    "Mobile Apps",
    "Hospitality & Brands",
  ],
  showTimeline: true,
  showCardButton: true,
  cardButtonLabel: "Get a Quote",
  cardButtonHref: "/#contact",
  emptyStateText: "No services configured in this category yet.",
  pageBackgroundColor: "#fafbfe",
  textColor: "#16162c",
  headingColor: "#111329",
  subheadingColor: "#4a4f6d",
  bannerBgStart: "#e7eefe",
  bannerBgMid: "#f1f2fc",
  bannerBgEnd: "#fbe6db",
  cardBackgroundColor: "#ffffff",
  buttonHoverBgColor: "#16162c",
  buttonHoverTextColor: "#ffffff",
  services: [
    {
      id: "ecommerce-website-development",
      badge: "01 • E-COMMERCE",
      badgeBg: "#fcece6",
      badgeTextColor: "#b4532a",
      iconBg: "#fcece6",
      iconColor: "#c25e34",
      iconName: "ShoppingBag",
      category: "E-Commerce",
      title: "Ecommerce Website Development",
      description:
        "High-converting storefronts built with Shopify and custom code. Fast mobile browsing, optimized checkout, and seamless inventory management.",
      highlights: [
        "Shopify & Custom Checkout",
        "Fast Catalog Browsing",
        "Payment Gateway Setup",
      ],
      stack: ["Shopify", "Liquid", "Stripe"],
      timeline: "2–4 Weeks",
      buttonLabel: "",
      buttonHref: "",
    },
    {
      id: "app-development",
      badge: "02 • MOBILE APPS",
      badgeBg: "#e7f0ff",
      badgeTextColor: "#2859a8",
      iconBg: "#e7f0ff",
      iconColor: "#2d62b5",
      iconName: "Smartphone",
      category: "Mobile Apps",
      title: "App Development",
      description:
        "Native and cross-platform iOS & Android mobile apps featuring responsive gestures, real-time updates, and robust API architecture.",
      highlights: [
        "iOS & Android Builds",
        "Real-Time Push Sync",
        "Secure User Auth",
      ],
      stack: ["React Native", "Node.js", "APIs"],
      timeline: "4–6 Weeks",
      buttonLabel: "",
      buttonHref: "",
    },
    {
      id: "restaurants-website-development",
      badge: "03 • HOSPITALITY",
      badgeBg: "#fcf3dc",
      badgeTextColor: "#9a6b16",
      iconBg: "#fcf3dc",
      iconColor: "#b07a19",
      iconName: "Utensils",
      category: "Hospitality & Brands",
      title: "Restaurants Website Development",
      description:
        "Digital menus, online reservation inquiries, and commission-free ordering systems designed to turn hungry visitors into diners.",
      highlights: [
        "Interactive Digital Menus",
        "Table Reservations",
        "Direct Ordering Flows",
      ],
      stack: ["Web Menus", "Local SEO", "Booking"],
      timeline: "1–3 Weeks",
      buttonLabel: "",
      buttonHref: "",
    },
    {
      id: "custom-website-development",
      badge: "04 • WEB & FULL-STACK",
      badgeBg: "#e8ecff",
      badgeTextColor: "#3a4ea8",
      iconBg: "#e8ecff",
      iconColor: "#4358b8",
      iconName: "Code2",
      category: "Web & Full-Stack",
      title: "Custom Website Development",
      description:
        "Bespoke full-stack web platforms, portals, and software built around your exact workflows, speed requirements, and goals.",
      highlights: [
        "Tailor-Made Architecture",
        "Admin Dashboards & CRM",
        "Scalable API Integrations",
      ],
      stack: ["React", "Next.js", "Node.js"],
      timeline: "1–2 Weeks",
      buttonLabel: "",
      buttonHref: "",
    },
    {
      id: "portfolio-development",
      badge: "05 • PERSONAL BRAND",
      badgeBg: "#f3eaff",
      badgeTextColor: "#6d3eb5",
      iconBg: "#f3eaff",
      iconColor: "#7a49c4",
      iconName: "LayoutTemplate",
      category: "Hospitality & Brands",
      title: "Portfolio Development",
      description:
        "Fast, editorial portfolio websites for founders, creatives, and studios, pairing smooth motion with project case study storytelling.",
      highlights: [
        "Editorial Case Studies",
        "Micro-Animations",
        "Fast Page Speeds",
      ],
      stack: ["Motion UI", "SEO", "CMS"],
      timeline: "1–2 Weeks",
      buttonLabel: "",
      buttonHref: "",
    },
  ],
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

function TrigaLogo({
  brandTitle,
  brandSubtitle,
}: {
  brandTitle: string;
  brandSubtitle: string;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 68 58"
        className="h-9 w-10 shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="trigaServicesBlue"
            x1="4"
            y1="8"
            x2="58"
            y2="20"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#65B8FF" />
            <stop offset="55%" stopColor="#4A7DFF" />
            <stop offset="100%" stopColor="#6E6BFF" />
          </linearGradient>
          <linearGradient
            id="trigaServicesCoral"
            x1="54"
            y1="12"
            x2="24"
            y2="54"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FF8D68" />
            <stop offset="60%" stopColor="#F89E7A" />
            <stop offset="100%" stopColor="#FFC1A4" />
          </linearGradient>
        </defs>
        <path
          d="M6 15 C18 6, 44 6, 59 13 C50 22, 34 25, 19 26 C11 26, 5 21, 6 15 Z"
          fill="url(#trigaServicesBlue)"
        />
        <path
          d="M55 14 C44 26, 33 41, 29 54 C21 53, 17 46, 20 36 C25 23, 38 15, 55 14 Z"
          fill="url(#trigaServicesCoral)"
        />
        <path
          d="M27 25 C36 23, 47 19, 55 14 C48 25, 40 36, 35 47 C32 39, 29 31, 27 25 Z"
          fill="#858DFF"
          fillOpacity="0.65"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="text-[20px] font-black tracking-[0.06em] text-[#171936]">
          {brandTitle}
        </span>
        {brandSubtitle ? (
          <span className="mt-0.5 text-[8.5px] font-bold tracking-[0.24em] text-[#171936]/80">
            {brandSubtitle}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function ServiceIcon({
  id,
  iconName,
}: {
  id: string;
  iconName?: string;
}) {
  switch (iconName) {
    case "ShoppingBag":
      return <ShoppingBag className="h-[18px] w-[18px]" />;
    case "Smartphone":
      return <Smartphone className="h-[18px] w-[18px]" />;
    case "Utensils":
      return <Utensils className="h-[18px] w-[18px]" />;
    case "Code2":
      return <Code2 className="h-[18px] w-[18px]" />;
    case "LayoutTemplate":
      return <LayoutTemplate className="h-[18px] w-[18px]" />;
    case "Globe":
      return <Globe className="h-[18px] w-[18px]" />;
    case "Layers":
      return <Layers className="h-[18px] w-[18px]" />;
    case "Sparkles":
      return <Sparkles className="h-[18px] w-[18px]" />;
    case "Rocket":
      return <Rocket className="h-[18px] w-[18px]" />;
    case "ShieldCheck":
      return <ShieldCheck className="h-[18px] w-[18px]" />;
    case "Zap":
      return <Zap className="h-[18px] w-[18px]" />;
    case "Briefcase":
      return <Briefcase className="h-[18px] w-[18px]" />;
    default:
      break;
  }

  switch (id) {
    case "ecommerce-website-development":
      return <ShoppingBag className="h-[18px] w-[18px]" />;
    case "app-development":
      return <Smartphone className="h-[18px] w-[18px]" />;
    case "restaurants-website-development":
      return <Utensils className="h-[18px] w-[18px]" />;
    case "custom-website-development":
      return <Code2 className="h-[18px] w-[18px]" />;
    default:
      return <LayoutTemplate className="h-[18px] w-[18px]" />;
  }
}

export interface ServicesPageProps {
  onGetQuote?: (service: ServiceCardItem) => void;
  className?: string;
}

export function ServicesPage({ onGetQuote, className = "" }: ServicesPageProps) {
  const [config, setConfig] = useState<ServicesPageConfigPayload>(
    DEFAULT_SERVICES_PAGE
  );
  const [activeFilter, setActiveFilter] = useState<string>(
    DEFAULT_SERVICES_PAGE.allFilterLabel
  );

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/services-page`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config) {
          const merged: ServicesPageConfigPayload = {
            ...DEFAULT_SERVICES_PAGE,
            ...data.config,
            categories: Array.isArray(data.config.categories)
              ? data.config.categories
              : DEFAULT_SERVICES_PAGE.categories,
            services: Array.isArray(data.config.services)
              ? data.config.services
              : DEFAULT_SERVICES_PAGE.services,
          };
          setConfig((prev) =>
            JSON.stringify(prev) === JSON.stringify(merged) ? prev : merged
          );
          setActiveFilter(merged.allFilterLabel || "All Services");
        }
      })
      .catch(() => {
        // Keep static defaults if backend is offline.
      });

    return () => {
      active = false;
    };
  }, []);

  const allLabel = config.allFilterLabel || "All Services";
  const filters = useMemo(() => {
    const extraCategories = config.services
      .map((s) => s.category)
      .filter((c) => c && !config.categories.includes(c));
    return Array.from(
      new Set([allLabel, ...config.categories, ...extraCategories])
    );
  }, [allLabel, config.categories, config.services]);

  const currentFilter = filters.includes(activeFilter)
    ? activeFilter
    : allLabel;

  const visibleServices = useMemo(() => {
    if (currentFilter === allLabel) return config.services;
    return config.services.filter(
      (service) => service.category === currentFilter
    );
  }, [currentFilter, allLabel, config.services]);

  const cssVars = {
    "--sp-btn-hover-bg": config.buttonHoverBgColor || "#16162c",
    "--sp-btn-hover-fg": config.buttonHoverTextColor || "#ffffff",
  } as React.CSSProperties;

  return (
    <div
      style={{
        backgroundColor: config.pageBackgroundColor || "#fafbfe",
        color: config.textColor || "#16162c",
        ...cssVars,
      }}
      className={`min-h-screen w-full font-sans antialiased ${className}`}
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        {/* Top Pastel Gradient Banner */}
        {config.showBanner && (
          <header
            className="relative overflow-hidden rounded-[22px] border border-white/80 px-7 py-9 shadow-[0_14px_40px_rgba(32,42,88,0.06)] sm:px-10 sm:py-11"
            style={{
              background: `linear-gradient(108deg, ${config.bannerBgStart || "#e7eefe"} 0%, ${config.bannerBgMid || "#f1f2fc"} 52%, ${config.bannerBgEnd || "#fbe6db"} 100%)`,
            }}
          >
            {(config.showLogo || config.badgeText) && (
              <div className="flex flex-wrap items-center gap-4">
                {config.showLogo && (
                  <TrigaLogo
                    brandTitle={config.brandTitle}
                    brandSubtitle={config.brandSubtitle}
                  />
                )}
                {config.badgeText && (
                  <span className="inline-flex items-center rounded-full border border-white/80 bg-white/65 px-3.5 py-1 text-[12px] font-medium text-[#2f3454] backdrop-blur-sm">
                    {config.badgeText}
                  </span>
                )}
              </div>
            )}

            {config.heading && (
              <h1
                style={{ color: config.headingColor || "#111329" }}
                className="mt-5 text-[42px] leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-[2.65rem]"
              >
                {config.heading}
              </h1>
            )}
            {config.subheading && (
              <p
                style={{ color: config.subheadingColor || "#4a4f6d" }}
                className="mt-1.5 text-[15px] font-medium sm:text-[16px]"
              >
                {config.subheading}
              </p>
            )}
          </header>
        )}

        {/* Filter Pills Row */}
        {config.showFilters && filters.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter services"
            className="mt-8 flex flex-wrap items-center gap-2.5"
          >
            {filters.map((filter) => {
              const isActive = currentFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-[13px] font-semibold transition-all duration-200 ${
                    isActive
                      ? "border-[#c7cde0] bg-white text-[#16162c] shadow-[0_4px_12px_rgba(22,22,44,0.06)]"
                      : "border-[#d8dce8] bg-white/60 text-[#3c415e] hover:border-[#bfc6da] hover:bg-white"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        )}

        {/* Services Card Grid */}
        {visibleServices.length === 0 ? (
          <div className="mt-8 rounded-[20px] border border-dashed border-[#d8dce8] bg-white/70 p-10 text-center text-sm text-[#4e536e]">
            {config.emptyStateText}
          </div>
        ) : (
          <main className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {visibleServices.map((service) => {
              const ctaLabel =
                service.buttonLabel?.trim() || config.cardButtonLabel;
              const ctaHref =
                service.buttonHref?.trim() || config.cardButtonHref;
              const hasHref = Boolean(ctaHref && ctaHref !== "#");

              return (
                <article
                  key={service.id}
                  style={{
                    backgroundColor: config.cardBackgroundColor || "#ffffff",
                  }}
                  className="group flex flex-col justify-between rounded-[20px] border border-[#e6e9f2] p-5 shadow-[0_6px_22px_rgba(24,30,68,0.04)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(24,30,68,0.08)]"
                >
                  <div>
                    {/* Top Number Badge */}
                    {service.badge && (
                      <span
                        style={
                          service.badgeBg || service.badgeTextColor
                            ? {
                                backgroundColor: service.badgeBg || "#fcece6",
                                color: service.badgeTextColor || "#b4532a",
                              }
                            : undefined
                        }
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.06em] ${
                          service.badgeClass || ""
                        }`}
                      >
                        {service.badge}
                      </span>
                    )}

                    {/* Icon Tile */}
                    <div
                      style={
                        service.iconBg || service.iconColor
                          ? {
                              backgroundColor: service.iconBg || "#fcece6",
                              color: service.iconColor || "#c25e34",
                            }
                          : undefined
                      }
                      className={`mt-4 flex h-10 w-10 items-center justify-center rounded-full ${
                        service.iconBgClass || ""
                      }`}
                    >
                      <ServiceIcon id={service.id} iconName={service.iconName} />
                    </div>

                    {/* Title */}
                    <h2
                      style={{ color: config.headingColor || "#111329" }}
                      className="mt-4 text-[18px] font-bold leading-[1.25] tracking-[-0.015em]"
                    >
                      {service.title}
                    </h2>

                    {/* Brief Description */}
                    <p
                      style={{ color: config.subheadingColor || "#4e536e" }}
                      className="mt-2.5 text-[13px] leading-[1.6]"
                    >
                      {service.description}
                    </p>

                    {/* Checklist */}
                    {service.highlights?.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {service.highlights.map((item, idx) => (
                          <li
                            key={`${item}-${idx}`}
                            className="flex items-start gap-2 text-[12.5px] font-medium text-[#2c304a]"
                          >
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 stroke-[2.4] text-[#4a5588]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Tech Stack Chips */}
                    {service.stack?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {service.stack.map((tech, idx) => (
                          <span
                            key={`${tech}-${idx}`}
                            className="rounded-md border border-[#e3e6ef] bg-[#f7f8fc] px-2 py-0.5 text-[10.5px] font-semibold text-[#3f4564]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Timeline + CTA Button */}
                  {(config.showTimeline || config.showCardButton) && (
                    <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#eef0f6] pt-4">
                      {config.showTimeline ? (
                        <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#5a5f7a]">
                          <Calendar className="h-3.5 w-3.5 text-[#7c829e]" />
                          <span>{service.timeline}</span>
                        </div>
                      ) : (
                        <span />
                      )}

                      {config.showCardButton &&
                        (hasHref ? (
                          <a
                            href={ctaHref}
                            target={
                              ctaHref.startsWith("http") ? "_blank" : undefined
                            }
                            rel={
                              ctaHref.startsWith("http")
                                ? "noopener noreferrer"
                                : undefined
                            }
                            onClick={(e) => {
                              onGetQuote?.(service);
                              if (ctaHref.startsWith("#")) {
                                e.preventDefault();
                                navigateHref(ctaHref);
                              }
                            }}
                            className="cursor-pointer rounded-full border border-[#d6dae6] bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-[#16162c] no-underline transition-colors duration-150 hover:border-[var(--sp-btn-hover-bg)] hover:bg-[var(--sp-btn-hover-bg)] hover:text-[var(--sp-btn-hover-fg)]"
                          >
                            {ctaLabel}
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onGetQuote?.(service)}
                            className="cursor-pointer rounded-full border border-[#d6dae6] bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-[#16162c] transition-colors duration-150 hover:border-[var(--sp-btn-hover-bg)] hover:bg-[var(--sp-btn-hover-bg)] hover:text-[var(--sp-btn-hover-fg)]"
                          >
                            {ctaLabel}
                          </button>
                        ))}
                    </div>
                  )}
                </article>
              );
            })}
          </main>
        )}
      </div>
    </div>
  );
}

export default ServicesPage;
