const { DEFAULT_FOOTER_CONFIG } = require("../constants/defaultFooter");

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif|avif|bmp|svg\+xml);base64,[a-z0-9+/=]+$/i;

const ALLOWED_SOCIAL_NAMES = [
  "linkedin",
  "instagram",
  "youtube",
  "github",
  "twitter",
  "facebook",
  "website",
];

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

function sanitizeLogoUrl(value) {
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

function sanitizeLinks(list, fallbackList) {
  if (!Array.isArray(list)) return fallbackList;
  return list
    .filter((item) => item && typeof item === "object")
    .slice(0, 12)
    .map((item) => ({
      label: asString(item.label, "Link") || "Link",
      href: sanitizeHref(item.href, "#"),
    }));
}

function sanitizeSocialLinks(list, fallbackList) {
  if (!Array.isArray(list)) return fallbackList;
  return list
    .filter((item) => item && typeof item === "object")
    .slice(0, 8)
    .map((item) => {
      const nameRaw = asString(item.name, "website").toLowerCase();
      const name = ALLOWED_SOCIAL_NAMES.includes(nameRaw)
        ? nameRaw
        : "website";
      return {
        name,
        label: asString(item.label, name) || name,
        href: sanitizeHref(item.href, "https://"),
      };
    });
}

function sanitizeFooterConfig(input) {
  const raw = input && typeof input === "object" ? input : {};
  const d = DEFAULT_FOOTER_CONFIG;

  return {
    showBrand: asBoolean(raw.showBrand, d.showBrand),
    brandTitle: asString(raw.brandTitle, d.brandTitle),
    brandSubtitle: asString(raw.brandSubtitle, d.brandSubtitle),
    brandHref: sanitizeHref(raw.brandHref, d.brandHref),
    logoUrl: sanitizeLogoUrl(raw.logoUrl),

    companyHeading:
      asString(raw.companyHeading, d.companyHeading) || d.companyHeading,
    companyLinks: sanitizeLinks(raw.companyLinks, d.companyLinks),

    servicesHeading:
      asString(raw.servicesHeading, d.servicesHeading) || d.servicesHeading,
    serviceLinks: sanitizeLinks(raw.serviceLinks, d.serviceLinks),

    resourcesHeading:
      asString(raw.resourcesHeading, d.resourcesHeading) || d.resourcesHeading,
    resourceLinks: sanitizeLinks(raw.resourceLinks, d.resourceLinks),

    showSocials: asBoolean(raw.showSocials, d.showSocials),
    socialsHeading:
      asString(raw.socialsHeading, d.socialsHeading) || d.socialsHeading,
    socialLinks: sanitizeSocialLinks(raw.socialLinks, d.socialLinks),

    copyrightText: asString(raw.copyrightText, d.copyrightText),
    textColor: sanitizeColor(raw.textColor, d.textColor),
    linkColor: sanitizeColor(raw.linkColor, d.linkColor),
  };
}

module.exports = { sanitizeFooterConfig };
