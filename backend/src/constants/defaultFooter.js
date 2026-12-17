const DEFAULT_FOOTER_CONFIG = {
  showBrand: true,
  brandTitle: "TRIGA",
  brandSubtitle: "TECHNOLOGY",
  brandHref: "/",
  logoUrl: "",

  companyHeading: "Company",
  companyLinks: [
    { label: "About Us", href: "/#services" },
    { label: "Our Work", href: "/#projects" },
    { label: "Order Service", href: "/order-service" },
  ],

  servicesHeading: "Services",
  serviceLinks: [
    { label: "Web Development", href: "/services" },
    { label: "Shopify Development", href: "/services" },
    { label: "Mobile App Development", href: "/services" },
    { label: "UI/UX Design", href: "/services" },
  ],

  resourcesHeading: "Resources",
  resourceLinks: [
    { label: "Testimonials", href: "/#testimonials" },
    { label: "Privacy Policy", href: "#privacy" },
    { label: "Terms & Conditions", href: "#terms" },
  ],

  showSocials: true,
  socialsHeading: "Stay Connected",
  socialLinks: [
    { name: "linkedin", label: "LinkedIn", href: "https://linkedin.com" },
    { name: "instagram", label: "Instagram", href: "https://instagram.com" },
    { name: "youtube", label: "YouTube", href: "https://youtube.com" },
    { name: "github", label: "GitHub", href: "https://github.com" },
  ],

  copyrightText: "© 2026 Triga Technology. All rights reserved.",
  textColor: "#171936",
  linkColor: "#2c304f",
};

module.exports = { DEFAULT_FOOTER_CONFIG };
