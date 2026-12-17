const {
  DEFAULT_FOURTH_SECTION_CONFIG,
} = require("../constants/defaultFourthSection");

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

function sanitizeTestimonial(item, idx) {
  const raw = item && typeof item === "object" ? item : {};
  const fallback = DEFAULT_FOURTH_SECTION_CONFIG.testimonials[0];

  const ratingNum = Number(raw.rating);
  const rating = Number.isFinite(ratingNum)
    ? Math.min(5, Math.max(1, Math.round(ratingNum)))
    : 5;

  const clientName = asString(raw.clientName, "") || `Client ${idx + 1}`;
  const company = asString(raw.company, "");
  const rawId = asString(
    typeof raw.id === "number" ? String(raw.id) : raw.id,
    ""
  );
  const slug =
    rawId ||
    `${clientName}-${company}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") ||
    `testimonial-${idx + 1}`;

  return {
    id: slug,
    quote: asString(raw.quote, ""),
    clientName,
    role: asString(raw.role, ""),
    company,
    projectTag: asString(raw.projectTag, "Client Project") || "Client Project",
    rating,
    accentColor: sanitizeColor(raw.accentColor, fallback.accentColor),
  };
}

function sanitizeFourthSectionConfig(input) {
  const raw = input && typeof input === "object" ? input : {};
  const d = DEFAULT_FOURTH_SECTION_CONFIG;

  const testimonials = Array.isArray(raw.testimonials)
    ? raw.testimonials
        .filter((item) => item && typeof item === "object")
        .slice(0, 20)
        .map((item, idx) => sanitizeTestimonial(item, idx))
    : d.testimonials;

  return {
    showTopBar: asBoolean(raw.showTopBar, d.showTopBar),
    eyebrow: asString(raw.eyebrow, d.eyebrow),
    showTopBarHint: asBoolean(raw.showTopBarHint, d.showTopBarHint),
    topBarHint: asString(raw.topBarHint, d.topBarHint),

    showHeader: asBoolean(raw.showHeader, d.showHeader),
    heading: asString(raw.heading, d.heading),
    subheading: asString(raw.subheading, d.subheading),

    verifiedBadgeText: asString(raw.verifiedBadgeText, d.verifiedBadgeText),
    showControls: asBoolean(raw.showControls, d.showControls),
    showActiveSummary: asBoolean(raw.showActiveSummary, d.showActiveSummary),
    emptyStateText:
      asString(raw.emptyStateText, d.emptyStateText) || d.emptyStateText,
    showBackgroundWave: asBoolean(raw.showBackgroundWave, d.showBackgroundWave),

    backgroundColor: sanitizeColor(raw.backgroundColor, d.backgroundColor),
    textColor: sanitizeColor(raw.textColor, d.textColor),
    subheadingColor: sanitizeColor(raw.subheadingColor, d.subheadingColor),
    accentColor: sanitizeColor(raw.accentColor, d.accentColor),
    badgeColor: sanitizeColor(raw.badgeColor, d.badgeColor),
    starColor: sanitizeColor(raw.starColor, d.starColor),
    cardSideColor: sanitizeColor(raw.cardSideColor, d.cardSideColor),
    cardBackColor: sanitizeColor(raw.cardBackColor, d.cardBackColor),

    testimonials,
  };
}

module.exports = { sanitizeFourthSectionConfig };
