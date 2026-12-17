const {
  DEFAULT_THIRD_SECTION_CONFIG,
} = require("../constants/defaultThirdSection");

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

function sanitizeProject(item, idx) {
  const raw = item && typeof item === "object" ? item : {};
  const fallback = DEFAULT_THIRD_SECTION_CONFIG.projects[0];

  const rawTitle = asString(raw.title, "");
  const title = rawTitle || `Project ${idx + 1}`;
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
    `project-${idx + 1}`;

  const rawTabTitle = asString(raw.tabTitle, "");
  const tabTitle = rawTabTitle || `0${idx + 1} · ${title}`;

  return {
    id: slug,
    tabTitle,
    title,
    description: asString(raw.description, ""),
    image: sanitizeImageUrl(raw.image),
    link: sanitizeHref(raw.link, "#", true),
    primaryButtonLabel: asString(raw.primaryButtonLabel, ""),
    secondaryButtonLabel: asString(raw.secondaryButtonLabel, ""),
    secondaryButtonHref: sanitizeHref(raw.secondaryButtonHref, "", true),
    serviceName: asString(raw.serviceName, ""),
    color: sanitizeColor(raw.color, fallback.color),
    textColor: sanitizeColor(raw.textColor, "#16162c"),
  };
}

function sanitizeThirdSectionConfig(input) {
  const raw = input && typeof input === "object" ? input : {};
  const d = DEFAULT_THIRD_SECTION_CONFIG;

  const projects = Array.isArray(raw.projects)
    ? raw.projects
        .filter((item) => item && typeof item === "object")
        .slice(0, 20)
        .map((item, idx) => sanitizeProject(item, idx))
    : d.projects;

  return {
    showTopBar: asBoolean(raw.showTopBar, d.showTopBar),
    topBarTitle: asString(raw.topBarTitle, d.topBarTitle),
    showTopBarHint: asBoolean(raw.showTopBarHint, d.showTopBarHint),
    topBarHint: asString(raw.topBarHint, d.topBarHint),

    showIntro: asBoolean(raw.showIntro, d.showIntro),
    title: asString(raw.title, d.title),
    subtitle: asString(raw.subtitle, d.subtitle),
    showScrollPill: asBoolean(raw.showScrollPill, d.showScrollPill),
    scrollIndicatorText: asString(
      raw.scrollIndicatorText,
      d.scrollIndicatorText
    ),

    showPrimaryButton: asBoolean(raw.showPrimaryButton, d.showPrimaryButton),
    primaryButtonLabel:
      asString(raw.primaryButtonLabel, d.primaryButtonLabel) ||
      d.primaryButtonLabel,
    showSecondaryButton: asBoolean(
      raw.showSecondaryButton,
      d.showSecondaryButton
    ),
    secondaryButtonLabel:
      asString(raw.secondaryButtonLabel, d.secondaryButtonLabel) ||
      d.secondaryButtonLabel,
    secondaryButtonHref: sanitizeHref(
      raw.secondaryButtonHref,
      d.secondaryButtonHref,
      true
    ),

    emptyStateText:
      asString(raw.emptyStateText, d.emptyStateText) || d.emptyStateText,

    showBackgroundWave: asBoolean(raw.showBackgroundWave, d.showBackgroundWave),
    showFooter: asBoolean(raw.showFooter, d.showFooter),
    footerTitle: asString(raw.footerTitle, d.footerTitle),
    footerSubtitle: asString(raw.footerSubtitle, d.footerSubtitle),
    enableLenis: asBoolean(raw.enableLenis, d.enableLenis),

    backgroundColor: sanitizeColor(raw.backgroundColor, d.backgroundColor),
    textColor: sanitizeColor(raw.textColor, d.textColor),
    subtitleColor: sanitizeColor(raw.subtitleColor, d.subtitleColor),
    primaryButtonBg: sanitizeColor(raw.primaryButtonBg, d.primaryButtonBg),
    primaryButtonTextColor: sanitizeColor(
      raw.primaryButtonTextColor,
      d.primaryButtonTextColor
    ),

    projects,
  };
}

module.exports = { sanitizeThirdSectionConfig };
