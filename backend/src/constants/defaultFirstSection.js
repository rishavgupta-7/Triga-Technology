const DEFAULT_FIRST_SECTION_CONFIG = {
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
    {
      iconName: "Briefcase",
      value: "50+",
      label: "Projects Delivered",
    },
    {
      iconName: "Users",
      value: "25+",
      label: "Happy Clients",
    },
    {
      iconName: "MessageCircle",
      value: "10+",
      label: "Brands Empowered",
    },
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

module.exports = { DEFAULT_FIRST_SECTION_CONFIG };
