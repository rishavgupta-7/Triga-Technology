const DEFAULT_ORDER_PAGE_CONFIG = {
  badgeText: "Start Your Project • Order Form",
  heading: "Let's Build Your Next Project",
  subheading:
    "Select your required service, share your goals, and place your order. Our team will review and follow up within 24 hours.",
  formHeading: "The Order & Request Form",

  fullNameLabel: "Full Name",
  fullNamePlaceholder: "e.g., Aarav Adhikari",
  emailLabel: "Email Address",
  emailPlaceholder: "e.g., aarav@company.com",
  showPhoneField: true,
  phoneLabel: "Phone",
  phonePlaceholder: "e.g., +977 980-XXXXXXX",

  showServiceSelection: true,
  serviceSelectionLabel: "Service Selection",
  showBudgetRange: true,
  budgetRangeLabel: "Budget Range",
  showTimeline: true,
  timelineLabel: "Estimated Timeline",

  briefLabel: "Project Brief / Message",
  briefPlaceholder: "Tell us about your brand, required features, and goals...",
  termsText: "I agree to Triga Technology's terms and privacy guidelines.",
  submitButtonLabel: "Submit Order & Start Project",

  successHeading: "Order Request Received!",
  successMessage:
    "Our team at Triga Technology will review your brief and follow up within 24 hours.",
  successButtonLabel: "Submit Another Request",

  serviceOptions: [
    {
      id: "ecommerce",
      title: "Ecommerce Website",
      subtitle: "Shopify / Custom",
      iconName: "ShoppingBag",
      iconBg: "#e9f0ff",
      iconColor: "#3a63d8",
    },
    {
      id: "mobile-app",
      title: "Mobile App",
      subtitle: "iOS & Android",
      iconName: "Smartphone",
      iconBg: "#e9f0ff",
      iconColor: "#3a63d8",
    },
    {
      id: "restaurant",
      title: "Restaurant Website",
      subtitle: "Menu & Booking",
      iconName: "Utensils",
      iconBg: "#fcece6",
      iconColor: "#c96236",
    },
    {
      id: "custom-website",
      title: "Custom Website",
      subtitle: "Web App / Platform",
      iconName: "LayoutTemplate",
      iconBg: "#eef0ff",
      iconColor: "#4b58b8",
    },
    {
      id: "portfolio",
      title: "Portfolio Website",
      subtitle: "Personal / Studio",
      iconName: "LayoutTemplate",
      iconBg: "#fcece6",
      iconColor: "#c96236",
    },
  ],

  budgetOptions: [
    "Under $1,500",
    "$1,500 - $3,500",
    "$3,500 - $7,000",
    "$7,000+",
  ],

  timelineOptions: [
    "1-2 Weeks (Urgent)",
    "3-4 Weeks (Standard)",
    "1-2 Months (Enterprise)",
  ],

  showSidebar: true,
  showStudioBox: true,
  studioBoxLabel: "Triga Technology Studio",
  studioImageUrl: "",

  showCommitment: true,
  commitmentHeading: "Our Delivery Commitment",
  commitments: [
    { iconName: "Clock", text: "24-Hour Initial Review" },
    { iconName: "Users", text: "Dedicated Developer & Project Lead" },
    { iconName: "Award", text: "Milestone-Based Transparent Delivery" },
    { iconName: "Headphones", text: "Post-Launch Support & Optimization" },
  ],

  showTestimonial: true,
  testimonialInitials: "RS",
  testimonialQuote:
    "Triga helped us launch in under 4 weeks with zero friction.",
  testimonialAuthor: "— Rohan S., HimalayanNuts",

  showContactInfo: true,
  contactHeading: "Quick Contact Info",
  contactEmailLabel: "Email",
  contactEmailValue: "hello@trigatechnology.com",
  contactPhoneLabel: "Phone / WhatsApp",
  contactPhoneValue: "+977 980-XXXXXXX",
  contactLocationLabel: "Location",
  contactLocationValue: "Kathmandu, Nepal • Global Delivery",

  accentColor: "#f49f77",
  primaryColor: "#4a7dff",
  darkColor: "#16162c",
  bgColor: "#f7f8fc",
};

module.exports = { DEFAULT_ORDER_PAGE_CONFIG };
