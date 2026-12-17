const {
  DEFAULT_SERVICES_PAGE_CONFIG,
} = require("../constants/defaultServicesPage");

function asString(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function asBoolean(value, fallback = true) {
  return typeof value === "boolean" ? value : fallback;
}

function sanitizeColor(value, fallback) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

function sanitizeHref(value, fallback = "", allowEmpty = true) {
  if (typeof value !== "string") return allowEmpty ? "" : fallback;
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty ? "" : fallback;
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return allowEmpty ? "" : fallback;
  }
  return trimmed;
}

function sanitizeServiceCard(item, idx) {
  const raw = item && typeof item === "object" ? item : {};
  const fallback = DEFAULT_SERVICES_PAGE_CONFIG.services[0];

  const title = asString(raw.title, "") || `Service ${idx + 1}`;
  const rawId = asString(
    typeof raw.id === "number" ? String(raw.id) : raw.id,
    ""
  );
  const slug =
    rawId ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") ||
    `service-${idx + 1}`;

  const highlights = Array.isArray(raw.highlights)
    ? raw.highlights
        .map((h) => asString(h, ""))
        .filter(Boolean)
        .slice(0, 10)
    : [...fallback.highlights];

  const stack = Array.isArray(raw.stack)
    ? raw.stack
        .map((s) => asString(s, ""))
        .filter(Boolean)
        .slice(0, 10)
    : [...fallback.stack];

  const padded = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;

  return {
    id: slug,
    badge: asString(raw.badge, "") || `${padded} • SERVICE`,
    badgeBg: sanitizeColor(raw.badgeBg, fallback.badgeBg),
    badgeTextColor: sanitizeColor(raw.badgeTextColor, fallback.badgeTextColor),
    iconBg: sanitizeColor(raw.iconBg, fallback.iconBg),
    iconColor: sanitizeColor(raw.iconColor, fallback.iconColor),
    iconName: asString(raw.iconName, "LayoutTemplate") || "LayoutTemplate",
    category: asString(raw.category, "Web & Full-Stack") || "Web & Full-Stack",
    title,
    description: asString(raw.description, ""),
    highlights,
    stack,
    timeline: asString(raw.timeline, "2–4 Weeks") || "2–4 Weeks",
    buttonLabel: asString(raw.buttonLabel, ""),
    buttonHref: sanitizeHref(raw.buttonHref, "", true),
  };
}

function sanitizeServicesPageConfig(input) {
  const raw = input && typeof input === "object" ? input : {};
  const d = DEFAULT_SERVICES_PAGE_CONFIG;

  const categories = Array.isArray(raw.categories)
    ? raw.categories
        .map((c) => asString(c, ""))
        .filter(Boolean)
        .slice(0, 12)
    : [...d.categories];

  const services = Array.isArray(raw.services)
    ? raw.services
        .filter((item) => item && typeof item === "object")
        .slice(0, 24)
        .map((item, idx) => sanitizeServiceCard(item, idx))
    : d.services;

  return {
    showBanner: asBoolean(raw.showBanner, d.showBanner),
    showLogo: asBoolean(raw.showLogo, d.showLogo),
    brandTitle: asString(raw.brandTitle, d.brandTitle),
    brandSubtitle: asString(raw.brandSubtitle, d.brandSubtitle),
    badgeText: asString(raw.badgeText, d.badgeText),
    heading: asString(raw.heading, d.heading),
    subheading: asString(raw.subheading, d.subheading),

    showFilters: asBoolean(raw.showFilters, d.showFilters),
    allFilterLabel:
      asString(raw.allFilterLabel, d.allFilterLabel) || d.allFilterLabel,
    categories,

    showTimeline: asBoolean(raw.showTimeline, d.showTimeline),
    showCardButton: asBoolean(raw.showCardButton, d.showCardButton),
    cardButtonLabel:
      asString(raw.cardButtonLabel, d.cardButtonLabel) || d.cardButtonLabel,
    cardButtonHref: sanitizeHref(
      raw.cardButtonHref,
      d.cardButtonHref,
      true
    ),
    emptyStateText:
      asString(raw.emptyStateText, d.emptyStateText) || d.emptyStateText,

    pageBackgroundColor: sanitizeColor(
      raw.pageBackgroundColor,
      d.pageBackgroundColor
    ),
    textColor: sanitizeColor(raw.textColor, d.textColor),
    headingColor: sanitizeColor(raw.headingColor, d.headingColor),
    subheadingColor: sanitizeColor(raw.subheadingColor, d.subheadingColor),
    bannerBgStart: sanitizeColor(raw.bannerBgStart, d.bannerBgStart),
    bannerBgMid: sanitizeColor(raw.bannerBgMid, d.bannerBgMid),
    bannerBgEnd: sanitizeColor(raw.bannerBgEnd, d.bannerBgEnd),
    cardBackgroundColor: sanitizeColor(
      raw.cardBackgroundColor,
      d.cardBackgroundColor
    ),
    buttonHoverBgColor: sanitizeColor(
      raw.buttonHoverBgColor,
      d.buttonHoverBgColor
    ),
    buttonHoverTextColor: sanitizeColor(
      raw.buttonHoverTextColor,
      d.buttonHoverTextColor
    ),

    services,
  };
}

module.exports = { sanitizeServicesPageConfig };
