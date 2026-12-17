const {
  DEFAULT_SECOND_SECTION_CONFIG,
} = require("../constants/defaultSecondSection");

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif|avif|bmp|svg\+xml);base64,[a-z0-9+/=]+$/i;

function asString(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function asBoolean(value, fallback = true) {
  return typeof value === "boolean" ? value : fallback;
}

function sanitizeHref(value, fallback = "#", allowEmpty = false) {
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

function sanitizeImageUrl(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase();
  if (lower.startsWith("javascript:") || lower.startsWith("vbscript:")) {
    return "";
  }

  if (lower.startsWith("data:")) {
    return SAFE_DATA_IMAGE_RE.test(trimmed) ? trimmed : "";
  }

  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("./") ||
    /^https?:\/\//i.test(trimmed) ||
    /^[a-z0-9_.-]+(\/[a-z0-9_./-]+)*$/i.test(trimmed)
  ) {
    return trimmed;
  }

  return "";
}

function sanitizeColor(value, fallback) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

function sanitizeRgbTriplet(value, fallback) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(trimmed)) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  const parts = trimmed.split(",").map((p) => Number(p.trim()));
  if (
    parts.length === 3 &&
    parts.every((n) => Number.isFinite(n) && n >= 0 && n <= 255)
  ) {
    return parts.map((n) => Math.round(n)).join(", ");
  }

  return fallback;
}

function sanitizeService(item, idx) {
  const raw = item && typeof item === "object" ? item : {};
  const fallback = DEFAULT_SECOND_SECTION_CONFIG.services[0];

  const ratingNum = Number(raw.rating);
  const rating = Number.isFinite(ratingNum)
    ? Math.min(5, Math.max(1, Math.round(ratingNum)))
    : 5;

  const deliverables = Array.isArray(raw.deliverables)
    ? raw.deliverables
        .map((d) => asString(d, ""))
        .filter(Boolean)
        .slice(0, 12)
    : [...fallback.deliverables];

  const rawTitle = asString(raw.title, "");
  const title = rawTitle || `Service ${idx + 1}`;
  const rawId = asString(raw.id, "");
  const slug =
    rawId ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") ||
    `service-${idx + 1}`;

  return {
    id: slug,
    title,
    tagline: asString(raw.tagline, ""),
    timeline: asString(raw.timeline, "2–4 Weeks") || "2–4 Weeks",
    rating,
    stackLabel: asString(raw.stackLabel, "Triga Technology"),
    desc: asString(raw.desc, ""),
    edge: sanitizeColor(raw.edge, fallback.edge),
    backBg: sanitizeColor(raw.backBg, fallback.backBg),
    backInk: sanitizeRgbTriplet(raw.backInk, fallback.backInk),
    spineBg: sanitizeColor(raw.spineBg, fallback.spineBg),
    spineInk: sanitizeColor(raw.spineInk, fallback.spineInk),
    coverGlyph: asString(raw.coverGlyph, "").slice(0, 8),
    coverURL: sanitizeImageUrl(raw.coverURL),
    primaryButtonLabel: asString(raw.primaryButtonLabel, ""),
    primaryButtonHref: sanitizeHref(raw.primaryButtonHref, "", true),
    secondaryButtonLabel: asString(raw.secondaryButtonLabel, ""),
    secondaryButtonHref: sanitizeHref(raw.secondaryButtonHref, "", true),
    closeActionButtonLabel: asString(raw.closeActionButtonLabel, ""),
    closeActionButtonHref: sanitizeHref(raw.closeActionButtonHref, "", true),
    deliverables,
  };
}

function sanitizeSecondSectionConfig(input) {
  const raw = input && typeof input === "object" ? input : {};
  const d = DEFAULT_SECOND_SECTION_CONFIG;

  const rawTheme =
    raw.themeColors && typeof raw.themeColors === "object"
      ? raw.themeColors
      : {};

  const themeColors = {
    navy: sanitizeColor(rawTheme.navy, d.themeColors.navy),
    pink: sanitizeColor(rawTheme.pink, d.themeColors.pink),
    cream: sanitizeColor(rawTheme.cream, d.themeColors.cream),
    lav: sanitizeColor(rawTheme.lav, d.themeColors.lav),
    peri: sanitizeColor(rawTheme.peri, d.themeColors.peri),
    bgLight: sanitizeColor(rawTheme.bgLight, d.themeColors.bgLight),
    bgDark: sanitizeColor(rawTheme.bgDark, d.themeColors.bgDark),
    foregroundLight: sanitizeColor(
      rawTheme.foregroundLight,
      d.themeColors.foregroundLight
    ),
    foregroundDark: sanitizeColor(
      rawTheme.foregroundDark,
      d.themeColors.foregroundDark
    ),
  };

  const services = Array.isArray(raw.services)
    ? raw.services
        .filter((item) => item && typeof item === "object")
        .slice(0, 20)
        .map((item, idx) => sanitizeService(item, idx))
    : d.services;

  return {
    showNav: asBoolean(raw.showNav, d.showNav),
    navTitle: asString(raw.navTitle, d.navTitle),
    showNavHint: asBoolean(raw.showNavHint, d.showNavHint),
    navHint: asString(raw.navHint, d.navHint),
    heroTitle: asString(raw.heroTitle, d.heroTitle),
    emptyStateText: asString(raw.emptyStateText, d.emptyStateText) || d.emptyStateText,

    exploreButtonLabel: asString(raw.exploreButtonLabel, d.exploreButtonLabel),
    coverIndexPrefix: asString(raw.coverIndexPrefix, d.coverIndexPrefix),
    coverBrandLabel: asString(raw.coverBrandLabel, d.coverBrandLabel),
    spineBrandLabel: asString(raw.spineBrandLabel, d.spineBrandLabel),
    backStudioLabel: asString(raw.backStudioLabel, d.backStudioLabel),
    deliverablesHeading:
      asString(raw.deliverablesHeading, d.deliverablesHeading) ||
      d.deliverablesHeading,
    phasePrefix: asString(raw.phasePrefix, d.phasePrefix),

    showDetailPanel: asBoolean(raw.showDetailPanel, d.showDetailPanel),
    showCarousel: asBoolean(raw.showCarousel, d.showCarousel),
    timelinePrefix: asString(raw.timelinePrefix, d.timelinePrefix),

    showPrimaryButton: asBoolean(raw.showPrimaryButton, d.showPrimaryButton),
    primaryButtonLabel:
      asString(raw.primaryButtonLabel, d.primaryButtonLabel) ||
      d.primaryButtonLabel,
    primaryButtonHref: sanitizeHref(
      raw.primaryButtonHref,
      d.primaryButtonHref
    ),

    showSecondaryButton: asBoolean(
      raw.showSecondaryButton,
      d.showSecondaryButton
    ),
    secondaryButtonLabel:
      asString(raw.secondaryButtonLabel, d.secondaryButtonLabel) ||
      d.secondaryButtonLabel,
    secondaryButtonHref: sanitizeHref(
      raw.secondaryButtonHref,
      d.secondaryButtonHref
    ),

    showCloseActionButton: asBoolean(
      raw.showCloseActionButton,
      d.showCloseActionButton
    ),
    closeActionButtonLabel:
      asString(raw.closeActionButtonLabel, d.closeActionButtonLabel) ||
      d.closeActionButtonLabel,
    closeActionButtonHref: sanitizeHref(
      raw.closeActionButtonHref,
      d.closeActionButtonHref,
      true
    ),

    themeColors,
    services,
  };
}

module.exports = { sanitizeSecondSectionConfig };
