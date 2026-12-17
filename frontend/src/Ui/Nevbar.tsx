import * as React from "react";
import {
  BarChart3,
  Blocks,
  BookOpen,
  Briefcase,
  Building2,
  ChevronDown,
  Code2,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  Menu,
  MessagesSquare,
  MoveRight,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

export interface MegaMenuItem {
  title: string;
  description?: string;
  href: string;
  icon?: LucideIcon;
  iconName?: string;
  iconClassName?: string;
  badge?: string;
}

export interface MegaMenuDirectLink {
  label: string;
  href: string;
}

export interface MegaMenuResourceGroup {
  title: string;
  links: MegaMenuItem[];
}

export interface NavbarConfigPayload {
  brandName: string;
  brandHref: string;
  logoUrl?: string;
  showHome?: boolean;
  homeLabel?: string;
  homeHref?: string;
  showLogin: boolean;
  loginLabel: string;
  loginHref: string;
  showCta: boolean;
  ctaLabel: string;
  ctaHref: string;
  featuresEnabled: boolean;
  featuresLabel: string;
  features: MegaMenuItem[];
  featuresFooterText: string;
  featuresFooterLinkLabel: string;
  featuresFooterHref: string;
  useCasesEnabled: boolean;
  useCasesLabel: string;
  useCases: MegaMenuItem[];
  useCasesCardTitle: string;
  useCasesCardDescription: string;
  useCasesCardLinkLabel: string;
  useCasesCardHref: string;
  directLinks: MegaMenuDirectLink[];
  resourcesEnabled: boolean;
  resourcesLabel: string;
  resourcesFeaturedTitle: string;
  resourcesFeaturedDescription: string;
  resourcesFeaturedLinkLabel: string;
  resourcesFeaturedHref: string;
  resourceGroups: MegaMenuResourceGroup[];
}

const NAVBAR_ICON_MAP: Record<string, LucideIcon> = {
  Sparkles,
  BarChart3,
  Zap,
  Users,
  Code2,
  ShieldCheck,
  Rocket,
  Briefcase,
  Building2,
  MessagesSquare,
  FileText,
  GraduationCap,
  BookOpen,
  Blocks,
  Globe,
  Layers,
  Mail,
};

function resolveMenuIcon(item: MegaMenuItem): LucideIcon | undefined {
  if (item.icon) return item.icon;
  if (item.iconName && NAVBAR_ICON_MAP[item.iconName]) {
    return NAVBAR_ICON_MAP[item.iconName];
  }
  return undefined;
}

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export interface MegaMenuNavbarProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  brandName?: string;
  brandHref?: string;
  logoUrl?: string;
  logo?: React.ReactNode;
  features?: MegaMenuItem[];
  useCases?: MegaMenuItem[];
  resourceGroups?: MegaMenuResourceGroup[];
  pricingHref?: string;
  loginHref?: string;
  ctaHref?: string;
  ctaLabel?: string;
}

type DesktopMenu = "features" | "use-cases" | "resources" | null;
type MobileSection = Exclude<DesktopMenu, null>;

const DEFAULT_FEATURES: MegaMenuItem[] = [
  {
    title: "AI Automation",
    description: "Automate repetitive workflows with an intelligent execution layer.",
    href: "#",
    icon: Sparkles,
    iconClassName: "text-blue-500",
    badge: "New",
  },
  {
    title: "Real-time Analytics",
    description: "Turn live product activity into clear, actionable insights.",
    href: "#",
    icon: BarChart3,
    iconClassName: "text-emerald-500",
  },
  {
    title: "Workflow Builder",
    description: "Compose multi-step automations with a visual builder.",
    href: "#",
    icon: Zap,
    iconClassName: "text-amber-500",
  },
  {
    title: "Team Collaboration",
    description: "Coordinate work with comments, assignments, and roles.",
    href: "#",
    icon: Users,
    iconClassName: "text-violet-500",
  },
  {
    title: "API Access",
    description: "Connect custom applications directly to the platform.",
    href: "#",
    icon: Code2,
    iconClassName: "text-rose-500",
  },
  {
    title: "Advanced Security",
    description: "Protect every workflow with enterprise-ready controls.",
    href: "#",
    icon: ShieldCheck,
    iconClassName: "text-teal-500",
  },
];

const DEFAULT_USE_CASES: MegaMenuItem[] = [
  {
    title: "Startups",
    description: "Move from idea to repeatable operations without adding busywork.",
    href: "#",
    icon: Rocket,
  },
  {
    title: "Agencies",
    description: "Manage multiple clients and workflows from one workspace.",
    href: "#",
    icon: Briefcase,
  },
  {
    title: "Enterprise",
    description: "Deploy secure, reliable workflows across larger organizations.",
    href: "#",
    icon: Building2,
  },
];

const DEFAULT_RESOURCE_GROUPS: MegaMenuResourceGroup[] = [
  {
    title: "Company",
    links: [
      { title: "About us", href: "#", icon: Building2 },
      { title: "Careers", href: "#", icon: Briefcase },
      { title: "Contact", href: "#", icon: MessagesSquare },
    ],
  },
  {
    title: "Learn",
    links: [
      { title: "Blog", href: "#", icon: FileText },
      { title: "Documentation", href: "#", icon: Code2 },
      { title: "Community", href: "#", icon: GraduationCap },
    ],
  },
];

function NavAction({
  href,
  children,
  variant = "primary",
  className,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost" | "outline";
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2",
        variant === "primary" &&
          "bg-zinc-900 text-white shadow-sm hover:bg-zinc-800",
        variant === "ghost" &&
          "text-zinc-700 hover:bg-black/5 hover:text-zinc-950",
        variant === "outline" &&
          "border border-zinc-300 bg-white text-zinc-900 shadow-sm hover:bg-zinc-50",
        className,
      )}
    >
      {children}
    </a>
  );
}

function Brand({
  brandName,
  brandHref,
  logo,
  onNavigate,
}: {
  brandName: string;
  brandHref: string;
  logo?: React.ReactNode;
  onNavigate?: () => void;
}) {
  return (
    <a
      href={brandHref}
      onClick={onNavigate}
      className="relative z-10 flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight text-zinc-950"
    >
      {logo ?? (
        <span className="flex size-8 items-center justify-center rounded-lg bg-zinc-900">
          <Blocks className="size-5 text-white" />
        </span>
      )}
      {brandName ? <span>{brandName}</span> : null}
    </a>
  );
}

function MenuTrigger({
  id,
  label,
  isOpen,
  onToggle,
  onOpen,
}: {
  id: string;
  label: string;
  isOpen: boolean;
  onToggle: () => void;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={id}
      onClick={onToggle}
      onFocus={onOpen}
      className={cn(
        "flex items-center gap-1 rounded-md px-4 py-2 text-sm font-medium transition-colors",
        "text-zinc-700 hover:bg-black/5 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400",
        isOpen && "bg-black/5 text-zinc-950",
      )}
    >
      {label}
      <ChevronDown
        className={cn(
          "size-3.5 opacity-60 transition-transform duration-200",
          isOpen && "rotate-180",
        )}
      />
    </button>
  );
}

function FeatureGrid({ items }: { items: MegaMenuItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item, idx) => {
        const Icon = resolveMenuIcon(item);

        return (
          <a
            key={`${item.title}-${idx}`}
            href={item.href}
            className={cn(
              "group/item flex items-start gap-3 rounded-lg p-3 transition-colors",
              "hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300",
              "dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-700",
            )}
          >
            {Icon ? (
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white shadow-sm transition-colors group-hover/item:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:group-hover/item:border-zinc-700">
                <Icon className={cn("size-5", item.iconClassName ?? "text-zinc-700 dark:text-zinc-300")} />
              </span>
            ) : null}

            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                  {item.title}
                </span>
                {item.badge ? (
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-300">
                    {item.badge}
                  </span>
                ) : null}
              </span>
              {item.description ? (
                <span className="mt-1 block text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {item.description}
                </span>
              ) : null}
            </span>
          </a>
        );
      })}
    </div>
  );
}

function DesktopDropdown({
  id,
  open,
  className,
  children,
}: {
  id: string;
  open: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      aria-hidden={!open}
      className={cn(
        "absolute left-0 top-full z-50 pt-3 transition-all duration-200",
        open
          ? "visible translate-y-0 opacity-100"
          : "invisible translate-y-2 opacity-0 pointer-events-none",
        className,
      )}
    >
      {children}
    </div>
  );
}

function MobileAccordion({
  title,
  value,
  openSection,
  onToggle,
  children,
}: {
  title: string;
  value: MobileSection;
  openSection: MobileSection | null;
  onToggle: (value: MobileSection) => void;
  children: React.ReactNode;
}) {
  const isOpen = openSection === value;
  const contentId = `mobile-${value}-content`;

  return (
    <div className="border-b border-purple-200/70">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => onToggle(value)}
        className="flex w-full items-center justify-between py-4 text-sm font-medium text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
      >
        {title}
        <ChevronDown
          className={cn(
            "size-4 text-zinc-500 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      <div
        id={contentId}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
          isOpen ? "grid-rows-[1fr] pb-4 opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="ml-2 flex flex-col gap-1 border-l-2 border-purple-200/70 pl-3">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileMenuItem({ item, onNavigate }: { item: MegaMenuItem; onNavigate: () => void }) {
  const Icon = resolveMenuIcon(item);

  return (
    <a
      href={item.href}
      onClick={onNavigate}
      className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-zinc-700 transition-colors hover:bg-black/5 hover:text-zinc-950"
    >
      {Icon ? <Icon className={cn("size-4", item.iconClassName)} /> : null}
      <span>{item.title}</span>
    </a>
  );
}

export function MegaMenuNavbar({
  brandName: brandNameProp,
  brandHref: brandHrefProp,
  logoUrl: logoUrlProp,
  logo,
  features: featuresProp,
  useCases: useCasesProp,
  resourceGroups: resourceGroupsProp,
  pricingHref: pricingHrefProp,
  loginHref: loginHrefProp,
  ctaHref: ctaHrefProp,
  ctaLabel: ctaLabelProp,
  className,
  ...props
}: MegaMenuNavbarProps) {
  const [openMenu, setOpenMenu] = React.useState<DesktopMenu>(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mobileSection, setMobileSection] = React.useState<MobileSection | null>(null);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [remoteConfig, setRemoteConfig] = React.useState<NavbarConfigPayload | null>(null);
  const navRef = React.useRef<HTMLElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/navbar`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config) {
          setRemoteConfig(data.config);
        }
      })
      .catch(() => {
        // Keep static defaults if backend is offline.
      });
    return () => {
      active = false;
    };
  }, []);

  const brandName = brandNameProp ?? remoteConfig?.brandName ?? "AcmeCorp";
  const brandHref = brandHrefProp ?? remoteConfig?.brandHref ?? "#";
  const logoUrl = logoUrlProp ?? remoteConfig?.logoUrl ?? "";
  const resolvedLogo =
    logo ??
    (logoUrl ? (
      <img
        src={logoUrl}
        alt={brandName || "Brand logo"}
        className="h-8 w-auto max-w-[140px] rounded-lg object-contain"
      />
    ) : undefined);
  const showHome = remoteConfig?.showHome ?? true;
  const homeLabel = remoteConfig?.homeLabel ?? "Home";
  const homeHref = remoteConfig?.homeHref ?? "/";
  const showLogin = remoteConfig?.showLogin ?? true;
  const loginLabel = remoteConfig?.loginLabel ?? "Log in";
  const loginHref = loginHrefProp ?? remoteConfig?.loginHref ?? "#";
  const showCta = remoteConfig?.showCta ?? true;
  const ctaLabel = ctaLabelProp ?? remoteConfig?.ctaLabel ?? "Get Started";
  const ctaHref = ctaHrefProp ?? remoteConfig?.ctaHref ?? "#";

  const featuresEnabled = remoteConfig?.featuresEnabled ?? true;
  const featuresLabel = remoteConfig?.featuresLabel ?? "Features";
  const features = featuresProp ?? remoteConfig?.features ?? DEFAULT_FEATURES;
  const featuresFooterText =
    remoteConfig?.featuresFooterText ?? "Looking for a custom enterprise solution?";
  const featuresFooterLinkLabel =
    remoteConfig?.featuresFooterLinkLabel ?? "Contact sales";
  const featuresFooterHref = remoteConfig?.featuresFooterHref ?? "#";

  const useCasesEnabled = remoteConfig?.useCasesEnabled ?? true;
  const useCasesLabel = remoteConfig?.useCasesLabel ?? "Use Cases";
  const useCases = useCasesProp ?? remoteConfig?.useCases ?? DEFAULT_USE_CASES;
  const useCasesCardTitle = remoteConfig?.useCasesCardTitle ?? "Customer stories";
  const useCasesCardDescription =
    remoteConfig?.useCasesCardDescription ??
    "See how growing teams turn manual work into reliable systems.";
  const useCasesCardLinkLabel =
    remoteConfig?.useCasesCardLinkLabel ?? "Read case studies →";
  const useCasesCardHref = remoteConfig?.useCasesCardHref ?? "#";

  const directLinks: MegaMenuDirectLink[] = pricingHrefProp
    ? [{ label: "Pricing", href: pricingHrefProp }]
    : (remoteConfig?.directLinks ?? [{ label: "Pricing", href: "#" }]);

  const resourcesEnabled = remoteConfig?.resourcesEnabled ?? true;
  const resourcesLabel = remoteConfig?.resourcesLabel ?? "Resources";
  const resourceGroups =
    resourceGroupsProp ?? remoteConfig?.resourceGroups ?? DEFAULT_RESOURCE_GROUPS;
  const resourcesFeaturedTitle =
    remoteConfig?.resourcesFeaturedTitle ?? "State of SaaS 2026";
  const resourcesFeaturedDescription =
    remoteConfig?.resourcesFeaturedDescription ??
    "A practical report on the workflows shaping modern product teams.";
  const resourcesFeaturedLinkLabel =
    remoteConfig?.resourcesFeaturedLinkLabel ?? "Read report";
  const resourcesFeaturedHref = remoteConfig?.resourcesFeaturedHref ?? "#";

  React.useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const scrolled = window.scrollY > 16;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  React.useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenMenu(null);
      setMobileOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  React.useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const closeMobile = () => {
    setMobileOpen(false);
    setMobileSection(null);
  };

  const toggleDesktopMenu = (menu: Exclude<DesktopMenu, null>) => {
    setOpenMenu((current) => (current === menu ? null : menu));
  };

  const toggleMobileSection = (section: MobileSection) => {
    setMobileSection((current) => (current === section ? null : section));
  };

  return (
    <>
      <header
        {...props}
        ref={navRef}
        className={cn(
          "fixed inset-x-0 top-0 z-50 w-full transform-gpu transition-[background-color,border-color,box-shadow] duration-200",
          isScrolled
            ? "border-b border-zinc-200/70 bg-white/95 shadow-[0_4px_16px_rgba(36,44,88,0.08)] lg:border-white/60 lg:bg-white/75 lg:backdrop-blur-md"
            : "border-b border-transparent bg-transparent",
          className,
        )}
        onMouseLeave={(event) => {
          setOpenMenu(null);
          props.onMouseLeave?.(event);
        }}
      >
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20 xl:px-24">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Brand brandName={brandName} brandHref={brandHref} logo={resolvedLogo} />

            <nav aria-label="Primary navigation" className="hidden items-center lg:flex">
              <ul className="flex items-center gap-1">
                {showHome && (
                  <li>
                    <a
                      href={homeHref}
                      className="inline-flex rounded-md px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-black/5 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
                    >
                      {homeLabel}
                    </a>
                  </li>
                )}
                {featuresEnabled && (
                  <li className="relative" onMouseEnter={() => setOpenMenu("features")}>
                    <MenuTrigger
                      id="features-mega-menu"
                      label={featuresLabel}
                      isOpen={openMenu === "features"}
                      onToggle={() => toggleDesktopMenu("features")}
                      onOpen={() => setOpenMenu("features")}
                    />
                    <DesktopDropdown id="features-mega-menu" open={openMenu === "features"} className="w-[640px]">
                      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
                        <FeatureGrid items={features} />
                        {(featuresFooterText || featuresFooterLinkLabel) && (
                          <div className="mt-4 flex items-center justify-between border-t border-zinc-100 px-2 pt-4 dark:border-zinc-800/70">
                            <span className="text-sm text-zinc-500 dark:text-zinc-400">
                              {featuresFooterText}
                            </span>
                            {featuresFooterLinkLabel && (
                              <a
                                href={featuresFooterHref}
                                className="inline-flex items-center gap-1 text-sm font-medium text-zinc-950 hover:underline dark:text-zinc-100"
                              >
                                {featuresFooterLinkLabel}
                                <MoveRight className="size-4" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </DesktopDropdown>
                  </li>
                )}

                {useCasesEnabled && (
                  <li className="relative" onMouseEnter={() => setOpenMenu("use-cases")}>
                    <MenuTrigger
                      id="use-cases-mega-menu"
                      label={useCasesLabel}
                      isOpen={openMenu === "use-cases"}
                      onToggle={() => toggleDesktopMenu("use-cases")}
                      onOpen={() => setOpenMenu("use-cases")}
                    />
                    <DesktopDropdown id="use-cases-mega-menu" open={openMenu === "use-cases"} className="w-[390px]">
                      <div className="rounded-xl border border-zinc-200 bg-white p-3 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
                        <div className="flex flex-col gap-1">
                          {useCases.map((item, idx) => {
                            const Icon = resolveMenuIcon(item);

                            return (
                              <a
                                key={`${item.title}-${idx}`}
                                href={item.href}
                                className="flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-700"
                              >
                                {Icon ? (
                                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                                    <Icon className="size-5 text-zinc-700 dark:text-zinc-300" />
                                  </span>
                                ) : null}
                                <span>
                                  <span className="block text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                                    {item.title}
                                  </span>
                                  {item.description ? (
                                    <span className="mt-0.5 block text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                                      {item.description}
                                    </span>
                                  ) : null}
                                </span>
                              </a>
                            );
                          })}
                        </div>

                        {(useCasesCardTitle || useCasesCardDescription) && (
                          <div className="mt-2 rounded-lg border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800/70 dark:bg-zinc-900/50">
                            <p className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                              {useCasesCardTitle}
                            </p>
                            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                              {useCasesCardDescription}
                            </p>
                            {useCasesCardLinkLabel && (
                              <a
                                href={useCasesCardHref}
                                className="mt-3 inline-flex text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                              >
                                {useCasesCardLinkLabel}
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </DesktopDropdown>
                  </li>
                )}

                {directLinks.map((link, idx) => (
                  <li key={`${link.label}-${idx}`}>
                    <a
                      href={link.href}
                      className="inline-flex rounded-md px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-black/5 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}

                {resourcesEnabled && (
                  <li className="relative" onMouseEnter={() => setOpenMenu("resources")}>
                    <MenuTrigger
                      id="resources-mega-menu"
                      label={resourcesLabel}
                      isOpen={openMenu === "resources"}
                      onToggle={() => toggleDesktopMenu("resources")}
                      onOpen={() => setOpenMenu("resources")}
                    />
                    <DesktopDropdown
                      id="resources-mega-menu"
                      open={openMenu === "resources"}
                      className="left-1/2 w-[620px] -translate-x-1/2"
                    >
                      <div className="grid grid-cols-3 gap-6 rounded-xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
                        <div className="flex flex-col justify-between rounded-xl border border-zinc-100 bg-zinc-50 p-5 dark:border-zinc-800/70 dark:bg-zinc-900">
                          <div>
                            <span className="flex size-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300">
                              <BookOpen className="size-5" />
                            </span>
                            <h4 className="mt-4 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                              {resourcesFeaturedTitle}
                            </h4>
                            <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                              {resourcesFeaturedDescription}
                            </p>
                          </div>
                          {resourcesFeaturedLinkLabel && (
                            <a
                              href={resourcesFeaturedHref}
                              className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                            >
                              {resourcesFeaturedLinkLabel}
                              <MoveRight className="size-3.5" />
                            </a>
                          )}
                        </div>

                        <div className="col-span-2 grid grid-cols-2 gap-5">
                          {resourceGroups.map((group, groupIdx) => (
                            <div key={`${group.title}-${groupIdx}`} className="flex flex-col gap-1">
                              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                                {group.title}
                              </h4>
                              {group.links.map((item, itemIdx) => {
                                const Icon = resolveMenuIcon(item);

                                return (
                                  <a
                                    key={`${item.title}-${itemIdx}`}
                                    href={item.href}
                                    className="flex items-center gap-2 rounded-md p-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                                  >
                                    {Icon ? <Icon className="size-4 text-zinc-400" /> : null}
                                    {item.title}
                                  </a>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      </div>
                    </DesktopDropdown>
                  </li>
                )}
              </ul>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 lg:flex">
              {showLogin && (
                <NavAction href={loginHref} variant="ghost">
                  {loginLabel}
                </NavAction>
              )}
              {showCta && <NavAction href={ctaHref}>{ctaLabel}</NavAction>}
            </div>

            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="flex size-10 items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 lg:hidden"
            >
              <Menu className="size-6" />
            </button>
          </div>
        </div>
      </div>
    </header>

      <div
        aria-hidden={!mobileOpen}
        onClick={closeMobile}
        className={cn(
          "fixed inset-0 z-50 bg-black/55 transition-opacity duration-200 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen ? true : undefined}
        aria-label="Mobile navigation"
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-[#F4EFFE] p-6 shadow-2xl transform-gpu transition-transform duration-200 ease-out lg:hidden",
          mobileOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="mb-8 flex items-center justify-between">
          <Brand brandName={brandName} brandHref={brandHref} logo={resolvedLogo} onNavigate={closeMobile} />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeMobile}
            aria-label="Close navigation menu"
            className="flex size-10 items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav aria-label="Mobile navigation" className="-mx-6 flex-1 overflow-y-auto px-6">
          {showHome && (
            <a
              href={homeHref}
              onClick={closeMobile}
              className="block border-b border-purple-200/70 py-4 text-sm font-medium text-zinc-950"
            >
              {homeLabel}
            </a>
          )}
          {featuresEnabled && (
            <MobileAccordion
              title={featuresLabel}
              value="features"
              openSection={mobileSection}
              onToggle={toggleMobileSection}
            >
              {features.map((item, idx) => (
                <MobileMenuItem key={`${item.title}-${idx}`} item={item} onNavigate={closeMobile} />
              ))}
            </MobileAccordion>
          )}

          {useCasesEnabled && (
            <MobileAccordion
              title={useCasesLabel}
              value="use-cases"
              openSection={mobileSection}
              onToggle={toggleMobileSection}
            >
              {useCases.map((item, idx) => (
                <MobileMenuItem key={`${item.title}-${idx}`} item={item} onNavigate={closeMobile} />
              ))}
            </MobileAccordion>
          )}

          {directLinks.map((link, idx) => (
            <a
              key={`${link.label}-${idx}`}
              href={link.href}
              onClick={closeMobile}
              className="block border-b border-purple-200/70 py-4 text-sm font-medium text-zinc-950"
            >
              {link.label}
            </a>
          ))}

          {resourcesEnabled && (
            <MobileAccordion
              title={resourcesLabel}
              value="resources"
              openSection={mobileSection}
              onToggle={toggleMobileSection}
            >
              {resourceGroups.flatMap((group, gIdx) =>
                group.links.map((item, iIdx) => (
                  <MobileMenuItem
                    key={`${group.title}-${gIdx}-${item.title}-${iIdx}`}
                    item={item}
                    onNavigate={closeMobile}
                  />
                )),
              )}
            </MobileAccordion>
          )}
        </nav>

        {(showLogin || showCta) && (
          <div className="mt-auto grid grid-cols-2 gap-3 pt-6">
            {showLogin && (
              <NavAction href={loginHref} variant="outline" className="w-full" onClick={closeMobile}>
                {loginLabel}
              </NavAction>
            )}
            {showCta && (
              <NavAction href={ctaHref} className="w-full" onClick={closeMobile}>
                {ctaLabel}
              </NavAction>
            )}
          </div>
        )}
      </aside>
    </>
  );
}

export default MegaMenuNavbar;
