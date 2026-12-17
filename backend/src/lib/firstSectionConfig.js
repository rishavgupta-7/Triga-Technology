const { DEFAULT_FIRST_SECTION_CONFIG } = require("../constants/defaultFirstSection");

const VALID_VISUAL_MODES = new Set([
  "laptop",
  "smartphone",
  "desktop",
  "tablet",
  "cube",
  "custom-image",
]);

const VALID_LAYOUTS = new Set(["row", "col"]);
const VALID_THEMES = new Set(["lavender", "dark", "peach"]);

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif|avif|bmp|svg\+xml);base64,[a-z0-9+/=]+$/i;

function sanitizeHref(value, fallback = "#") {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return fallback;
  }
  return trimmed;
}

function sanitizeImageUrl(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("vbscript:")
  ) {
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

function asString(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function asBoolean(value, fallback = true) {
  return typeof value === "boolean" ? value : fallback;
}

function sanitizeFirstSectionConfig(input) {
  const raw = input && typeof input === "object" ? input : {};
  const d = DEFAULT_FIRST_SECTION_CONFIG;

  const categoryTags = Array.isArray(raw.categoryTags)
    ? raw.categoryTags
        .map((tag) => asString(tag, ""))
        .filter(Boolean)
        .slice(0, 8)
    : d.categoryTags;

  const metrics = Array.isArray(raw.metrics)
    ? raw.metrics
        .filter((item) => item && typeof item === "object")
        .slice(0, 6)
        .map((item) => ({
          iconName: asString(item.iconName, "Briefcase") || "Briefcase",
          value: asString(item.value, "0"),
          label: asString(item.label, "Metric"),
        }))
    : d.metrics;

  const orbitCards = Array.isArray(raw.orbitCards)
    ? raw.orbitCards
        .filter((item) => item && typeof item === "object")
        .slice(0, 5)
        .map((item, idx) => ({
          id: asString(item.id, `card-${idx + 1}`) || `card-${idx + 1}`,
          titleTop: asString(item.titleTop, "Service"),
          titleBottom: asString(item.titleBottom, ""),
          iconName: asString(item.iconName, "Code2") || "Code2",
          layout: VALID_LAYOUTS.has(item.layout) ? item.layout : "col",
          theme: VALID_THEMES.has(item.theme) ? item.theme : "lavender",
        }))
    : d.orbitCards;

  const headingLines =
    typeof raw.headingLines === "string" ? raw.headingLines.trimEnd() : d.headingLines;

  const visualMode = VALID_VISUAL_MODES.has(raw.visualMode)
    ? raw.visualMode
    : d.visualMode;

  return {
    showCategoryPill: asBoolean(raw.showCategoryPill, d.showCategoryPill),
    categoryTags,

    headingLines,
    headingHighlight:
      typeof raw.headingHighlight === "string"
        ? raw.headingHighlight.trim()
        : d.headingHighlight,
    headingHighlightColor: sanitizeColor(
      raw.headingHighlightColor,
      d.headingHighlightColor
    ),

    subtitle:
      typeof raw.subtitle === "string" ? raw.subtitle.trim() : d.subtitle,

    showPrimaryCta: asBoolean(raw.showPrimaryCta, d.showPrimaryCta),
    primaryCtaLabel: asString(raw.primaryCtaLabel, d.primaryCtaLabel) || d.primaryCtaLabel,
    primaryCtaHref: sanitizeHref(raw.primaryCtaHref, d.primaryCtaHref),

    showSecondaryCta: asBoolean(raw.showSecondaryCta, d.showSecondaryCta),
    secondaryCtaLabel:
      asString(raw.secondaryCtaLabel, d.secondaryCtaLabel) || d.secondaryCtaLabel,
    secondaryCtaHref: sanitizeHref(raw.secondaryCtaHref, d.secondaryCtaHref),

    showMetrics: asBoolean(raw.showMetrics, d.showMetrics),
    metrics,

    visualMode,
    customVisualUrl: sanitizeImageUrl(raw.customVisualUrl),
    customVisualAlt:
      asString(raw.customVisualAlt, d.customVisualAlt) || d.customVisualAlt,
    enable3dTilt: asBoolean(raw.enable3dTilt, d.enable3dTilt),
    showOrbitRing: asBoolean(raw.showOrbitRing, d.showOrbitRing),
    showGlow: asBoolean(raw.showGlow, d.showGlow),

    showOrbitCards: asBoolean(raw.showOrbitCards, d.showOrbitCards),
    orbitCards,
  };
}

module.exports = { sanitizeFirstSectionConfig };
