const DEFAULT_CASE_STUDIES_CONFIG = {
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

  caseStudies: [
    {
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
    },
  ],
};

module.exports = { DEFAULT_CASE_STUDIES_CONFIG };
