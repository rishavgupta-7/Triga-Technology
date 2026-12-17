const {
  DEFAULT_CASE_STUDIES_CONFIG,
} = require("../constants/defaultCaseStudies");

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif|avif|bmp|svg\+xml);base64,[a-z0-9+/=]+$/i;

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

function sanitizeMediaUrl(value) {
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

function normalizeSlug(rawSlug, title, idx, usedSlugs) {
  const baseSource = asString(rawSlug, "") || asString(title, "") || `project-${idx + 1}`;
  let base = baseSource
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "")
    .replace(/^projects\//, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (!base) base = `project-${idx + 1}`;

  let candidate = base;
  let counter = 2;
  while (usedSlugs.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  usedSlugs.add(candidate);
  return candidate;
}

function sanitizeCaseStudy(item, idx, usedSlugs) {
  const raw = item && typeof item === "object" ? item : {};
  const fallback = DEFAULT_CASE_STUDIES_CONFIG.caseStudies[0];

  const title = asString(raw.title, "") || `Project Case Study ${idx + 1}`;
  const slug = normalizeSlug(raw.slug, title, idx, usedSlugs);
  const breadcrumbName = asString(raw.breadcrumbName, "") || title;

  const stack = Array.isArray(raw.stack)
    ? raw.stack
        .map((s) => asString(s, ""))
        .filter(Boolean)
        .slice(0, 12)
    : [...fallback.stack];

  const keyDeliverables = Array.isArray(raw.keyDeliverables)
    ? raw.keyDeliverables
        .map((d) => asString(d, ""))
        .filter(Boolean)
        .slice(0, 12)
    : [...fallback.keyDeliverables];

  const rawTestimonial =
    raw.testimonial && typeof raw.testimonial === "object"
      ? raw.testimonial
      : {};

  return {
    slug,
    breadcrumbName,
    categoryTag:
      asString(raw.categoryTag, "CASE STUDY • WEB PLATFORM") ||
      "CASE STUDY • WEB PLATFORM",
    title,
    summary: asString(raw.summary, ""),
    stack,
    duration: asString(raw.duration, "2–4 Weeks") || "2–4 Weeks",
    deliverable: asString(raw.deliverable, "Full-Stack Web App"),
    result: asString(raw.result, ""),
    challenge: asString(raw.challenge, ""),
    solution: asString(raw.solution, ""),
    keyDeliverables,
    videoPoster: sanitizeMediaUrl(raw.videoPoster),
    videoUrl: sanitizeMediaUrl(raw.videoUrl),
    videoDuration: asString(raw.videoDuration, "02:30") || "02:30",
    videoCaption: asString(raw.videoCaption, "Project Walkthrough & Video Tour"),
    desktopImage: sanitizeMediaUrl(raw.desktopImage),
    desktopCaption: asString(raw.desktopCaption, "Desktop View"),
    mobileImage: sanitizeMediaUrl(raw.mobileImage),
    mobileCaption: asString(raw.mobileCaption, "Mobile View"),
    showTestimonial: asBoolean(raw.showTestimonial, true),
    testimonial: {
      quote: asString(rawTestimonial.quote, ""),
      author: asString(rawTestimonial.author, ""),
      role: asString(rawTestimonial.role, ""),
    },
    headerCtaLabel: asString(raw.headerCtaLabel, ""),
    headerCtaHref: sanitizeHref(raw.headerCtaHref, "", true),
    primaryCtaLabel: asString(raw.primaryCtaLabel, ""),
    primaryCtaHref: sanitizeHref(raw.primaryCtaHref, "", true),
    secondaryCtaLabel: asString(raw.secondaryCtaLabel, ""),
    secondaryCtaHref: sanitizeHref(raw.secondaryCtaHref, "", true),
  };
}

function sanitizeNavLinks(links, fallbackLinks) {
  if (!Array.isArray(links)) return fallbackLinks;
  return links
    .filter((item) => item && typeof item === "object")
    .slice(0, 8)
    .map((item) => ({
      label: asString(item.label, "Link") || "Link",
      href: sanitizeHref(item.href, "#"),
    }));
}

function sanitizeCaseStudiesConfig(input) {
  const raw = input && typeof input === "object" ? input : {};
  const d = DEFAULT_CASE_STUDIES_CONFIG;
  const usedSlugs = new Set();

  const caseStudies = Array.isArray(raw.caseStudies)
    ? raw.caseStudies
        .filter((item) => item && typeof item === "object")
        .slice(0, 30)
        .map((item, idx) => sanitizeCaseStudy(item, idx, usedSlugs))
    : d.caseStudies;

  return {
    showHeader: asBoolean(raw.showHeader, d.showHeader),
    brandHref: sanitizeHref(raw.brandHref, d.brandHref),
    breadcrumbParentLabel:
      asString(raw.breadcrumbParentLabel, d.breadcrumbParentLabel) ||
      d.breadcrumbParentLabel,
    breadcrumbParentHref: sanitizeHref(
      raw.breadcrumbParentHref,
      d.breadcrumbParentHref
    ),
    navLinks: sanitizeNavLinks(raw.navLinks, d.navLinks),
    showHeaderCta: asBoolean(raw.showHeaderCta, d.showHeaderCta),
    headerCtaLabel:
      asString(raw.headerCtaLabel, d.headerCtaLabel) || d.headerCtaLabel,
    headerCtaHref: sanitizeHref(raw.headerCtaHref, d.headerCtaHref),

    challengeHeading:
      asString(raw.challengeHeading, d.challengeHeading) || d.challengeHeading,
    solutionHeading:
      asString(raw.solutionHeading, d.solutionHeading) || d.solutionHeading,
    deliverablesHeading:
      asString(raw.deliverablesHeading, d.deliverablesHeading) ||
      d.deliverablesHeading,
    ctaCardHeading:
      asString(raw.ctaCardHeading, d.ctaCardHeading) || d.ctaCardHeading,

    showPrimaryCta: asBoolean(raw.showPrimaryCta, d.showPrimaryCta),
    primaryCtaLabel:
      asString(raw.primaryCtaLabel, d.primaryCtaLabel) || d.primaryCtaLabel,
    primaryCtaHref: sanitizeHref(raw.primaryCtaHref, d.primaryCtaHref),
    showSecondaryCta: asBoolean(raw.showSecondaryCta, d.showSecondaryCta),
    secondaryCtaLabel:
      asString(raw.secondaryCtaLabel, d.secondaryCtaLabel) ||
      d.secondaryCtaLabel,
    secondaryCtaHref: sanitizeHref(raw.secondaryCtaHref, d.secondaryCtaHref),

    bgStart: sanitizeColor(raw.bgStart, d.bgStart),
    bgMid: sanitizeColor(raw.bgMid, d.bgMid),
    bgEnd: sanitizeColor(raw.bgEnd, d.bgEnd),
    accentColor: sanitizeColor(raw.accentColor, d.accentColor),
    checkColor: sanitizeColor(raw.checkColor, d.checkColor),

    caseStudies,
  };
}

module.exports = { sanitizeCaseStudiesConfig };
