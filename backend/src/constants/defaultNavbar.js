const DEFAULT_NAVBAR_CONFIG = {
  brandName: "AcmeCorp",
  brandHref: "#",
  logoUrl: "",
  showHome: true,
  homeLabel: "Home",
  homeHref: "/",
  showLogin: true,
  loginLabel: "Log in",
  loginHref: "#",
  showCta: true,
  ctaLabel: "Get Started",
  ctaHref: "#",
  featuresEnabled: true,
  featuresLabel: "Features",
  features: [
    {
      title: "AI Automation",
      description:
        "Automate repetitive workflows with an intelligent execution layer.",
      href: "#",
      iconName: "Sparkles",
      iconClassName: "text-blue-500",
      badge: "New",
    },
    {
      title: "Real-time Analytics",
      description: "Turn live product activity into clear, actionable insights.",
      href: "#",
      iconName: "BarChart3",
      iconClassName: "text-emerald-500",
      badge: "",
    },
    {
      title: "Workflow Builder",
      description: "Compose multi-step automations with a visual builder.",
      href: "#",
      iconName: "Zap",
      iconClassName: "text-amber-500",
      badge: "",
    },
    {
      title: "Team Collaboration",
      description: "Coordinate work with comments, assignments, and roles.",
      href: "#",
      iconName: "Users",
      iconClassName: "text-violet-500",
      badge: "",
    },
    {
      title: "API Access",
      description: "Connect custom applications directly to the platform.",
      href: "#",
      iconName: "Code2",
      iconClassName: "text-rose-500",
      badge: "",
    },
    {
      title: "Advanced Security",
      description: "Protect every workflow with enterprise-ready controls.",
      href: "#",
      iconName: "ShieldCheck",
      iconClassName: "text-teal-500",
      badge: "",
    },
  ],
  featuresFooterText: "Looking for a custom enterprise solution?",
  featuresFooterLinkLabel: "Contact sales",
  featuresFooterHref: "#",
  useCasesEnabled: true,
  useCasesLabel: "Use Cases",
  useCases: [
    {
      title: "Startups",
      description:
        "Move from idea to repeatable operations without adding busywork.",
      href: "#",
      iconName: "Rocket",
    },
    {
      title: "Agencies",
      description: "Manage multiple clients and workflows from one workspace.",
      href: "#",
      iconName: "Briefcase",
    },
    {
      title: "Enterprise",
      description:
        "Deploy secure, reliable workflows across larger organizations.",
      href: "#",
      iconName: "Building2",
    },
  ],
  useCasesCardTitle: "Customer stories",
  useCasesCardDescription:
    "See how growing teams turn manual work into reliable systems.",
  useCasesCardLinkLabel: "Read case studies →",
  useCasesCardHref: "#",
  directLinks: [
    {
      label: "Pricing",
      href: "#",
    },
  ],
  resourcesEnabled: true,
  resourcesLabel: "Resources",
  resourcesFeaturedTitle: "State of SaaS 2026",
  resourcesFeaturedDescription:
    "A practical report on the workflows shaping modern product teams.",
  resourcesFeaturedLinkLabel: "Read report",
  resourcesFeaturedHref: "#",
  resourceGroups: [
    {
      title: "Company",
      links: [
        { title: "About us", href: "#", iconName: "Building2" },
        { title: "Careers", href: "#", iconName: "Briefcase" },
        { title: "Contact", href: "#", iconName: "MessagesSquare" },
      ],
    },
    {
      title: "Learn",
      links: [
        { title: "Blog", href: "#", iconName: "FileText" },
        { title: "Documentation", href: "#", iconName: "Code2" },
        { title: "Community", href: "#", iconName: "GraduationCap" },
      ],
    },
  ],
};

module.exports = { DEFAULT_NAVBAR_CONFIG };
