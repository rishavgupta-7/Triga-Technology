const {
  DEFAULT_ORDER_PAGE_CONFIG,
} = require("../constants/defaultOrderPage");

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

function sanitizeServiceOption(item, idx, usedIds) {
  const raw = item && typeof item === "object" ? item : {};
  const title = asString(raw.title, "") || `Service ${idx + 1}`;
  const rawId = asString(raw.id, "") || title;
  let id = rawId
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (!id) id = `service-${idx + 1}`;
  let uniqueId = id;
  let c = 2;
  while (usedIds.has(uniqueId)) {
    uniqueId = `${id}-${c}`;
    c += 1;
  }
  usedIds.add(uniqueId);

  return {
    id: uniqueId,
    title,
    subtitle: asString(raw.subtitle, ""),
    iconName: asString(raw.iconName, "LayoutTemplate") || "LayoutTemplate",
    iconBg: sanitizeColor(raw.iconBg, "#e9f0ff"),
    iconColor: sanitizeColor(raw.iconColor, "#3a63d8"),
  };
}

function sanitizeOrderPageConfig(input) {
  const raw = input && typeof input === "object" ? input : {};
  const d = DEFAULT_ORDER_PAGE_CONFIG;
  const usedIds = new Set();

  const serviceOptions = Array.isArray(raw.serviceOptions)
    ? raw.serviceOptions
        .filter((item) => item && typeof item === "object")
        .slice(0, 12)
        .map((item, idx) => sanitizeServiceOption(item, idx, usedIds))
    : d.serviceOptions;

  const budgetOptions = Array.isArray(raw.budgetOptions)
    ? raw.budgetOptions
        .map((b) => asString(b, ""))
        .filter(Boolean)
        .slice(0, 8)
    : [...d.budgetOptions];

  const timelineOptions = Array.isArray(raw.timelineOptions)
    ? raw.timelineOptions
        .map((t) => asString(t, ""))
        .filter(Boolean)
        .slice(0, 8)
    : [...d.timelineOptions];

  const commitments = Array.isArray(raw.commitments)
    ? raw.commitments
        .filter((c) => c && typeof c === "object")
        .slice(0, 8)
        .map((c) => ({
          iconName: asString(c.iconName, "Clock") || "Clock",
          text: asString(c.text, ""),
        }))
        .filter((c) => c.text)
    : d.commitments;

  return {
    badgeText: asString(raw.badgeText, d.badgeText),
    heading: asString(raw.heading, d.heading) || d.heading,
    subheading: asString(raw.subheading, d.subheading),
    formHeading: asString(raw.formHeading, d.formHeading) || d.formHeading,

    fullNameLabel: asString(raw.fullNameLabel, d.fullNameLabel) || d.fullNameLabel,
    fullNamePlaceholder: asString(raw.fullNamePlaceholder, d.fullNamePlaceholder),
    emailLabel: asString(raw.emailLabel, d.emailLabel) || d.emailLabel,
    emailPlaceholder: asString(raw.emailPlaceholder, d.emailPlaceholder),
    showPhoneField: asBoolean(raw.showPhoneField, d.showPhoneField),
    phoneLabel: asString(raw.phoneLabel, d.phoneLabel) || d.phoneLabel,
    phonePlaceholder: asString(raw.phonePlaceholder, d.phonePlaceholder),

    showServiceSelection: asBoolean(
      raw.showServiceSelection,
      d.showServiceSelection
    ),
    serviceSelectionLabel:
      asString(raw.serviceSelectionLabel, d.serviceSelectionLabel) ||
      d.serviceSelectionLabel,
    showBudgetRange: asBoolean(raw.showBudgetRange, d.showBudgetRange),
    budgetRangeLabel:
      asString(raw.budgetRangeLabel, d.budgetRangeLabel) || d.budgetRangeLabel,
    showTimeline: asBoolean(raw.showTimeline, d.showTimeline),
    timelineLabel:
      asString(raw.timelineLabel, d.timelineLabel) || d.timelineLabel,

    briefLabel: asString(raw.briefLabel, d.briefLabel) || d.briefLabel,
    briefPlaceholder: asString(raw.briefPlaceholder, d.briefPlaceholder),
    termsText: asString(raw.termsText, d.termsText) || d.termsText,
    submitButtonLabel:
      asString(raw.submitButtonLabel, d.submitButtonLabel) ||
      d.submitButtonLabel,

    successHeading:
      asString(raw.successHeading, d.successHeading) || d.successHeading,
    successMessage:
      asString(raw.successMessage, d.successMessage) || d.successMessage,
    successButtonLabel:
      asString(raw.successButtonLabel, d.successButtonLabel) ||
      d.successButtonLabel,

    serviceOptions,
    budgetOptions,
    timelineOptions,

    showSidebar: asBoolean(raw.showSidebar, d.showSidebar),
    showStudioBox: asBoolean(raw.showStudioBox, d.showStudioBox),
    studioBoxLabel: asString(raw.studioBoxLabel, d.studioBoxLabel),
    studioImageUrl: sanitizeImageUrl(raw.studioImageUrl),

    showCommitment: asBoolean(raw.showCommitment, d.showCommitment),
    commitmentHeading:
      asString(raw.commitmentHeading, d.commitmentHeading) ||
      d.commitmentHeading,
    commitments,

    showTestimonial: asBoolean(raw.showTestimonial, d.showTestimonial),
    testimonialInitials:
      asString(raw.testimonialInitials, d.testimonialInitials).slice(0, 4) ||
      d.testimonialInitials,
    testimonialQuote: asString(raw.testimonialQuote, d.testimonialQuote),
    testimonialAuthor: asString(raw.testimonialAuthor, d.testimonialAuthor),

    showContactInfo: asBoolean(raw.showContactInfo, d.showContactInfo),
    contactHeading:
      asString(raw.contactHeading, d.contactHeading) || d.contactHeading,
    contactEmailLabel:
      asString(raw.contactEmailLabel, d.contactEmailLabel) ||
      d.contactEmailLabel,
    contactEmailValue: asString(raw.contactEmailValue, d.contactEmailValue),
    contactPhoneLabel:
      asString(raw.contactPhoneLabel, d.contactPhoneLabel) ||
      d.contactPhoneLabel,
    contactPhoneValue: asString(raw.contactPhoneValue, d.contactPhoneValue),
    contactLocationLabel:
      asString(raw.contactLocationLabel, d.contactLocationLabel) ||
      d.contactLocationLabel,
    contactLocationValue: asString(
      raw.contactLocationValue,
      d.contactLocationValue
    ),

    accentColor: sanitizeColor(raw.accentColor, d.accentColor),
    primaryColor: sanitizeColor(raw.primaryColor, d.primaryColor),
    darkColor: sanitizeColor(raw.darkColor, d.darkColor),
    bgColor: sanitizeColor(raw.bgColor, d.bgColor),
  };
}

module.exports = { sanitizeOrderPageConfig };
