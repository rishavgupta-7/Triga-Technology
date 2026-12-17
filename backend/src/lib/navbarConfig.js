const { DEFAULT_NAVBAR_CONFIG } = require("../constants/defaultNavbar");

/**
 * Sanitizes URL/href values to prevent unsafe protocols such as javascript:.
 * Allows relative paths, hash anchors, http(s), mailto, and tel links.
 * @param {unknown} value
 * @param {string} fallback
 * @returns {string}
 */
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

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[a-z0-9+/=]+$/i;

/**
 * Sanitizes logo image sources, allowing relative paths, http(s) URLs,
 * or base64-encoded image data URLs.
 * @param {unknown} value
 * @returns {string}
 */
function sanitizeLogoUrl(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";

  if (
    trimmed.startsWith("/") ||
    /^https?:\/\//i.test(trimmed) ||
    SAFE_DATA_IMAGE_RE.test(trimmed)
  ) {
    return trimmed;
  }

  return "";
}

function asString(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function asBoolean(value, fallback = true) {
  return typeof value === "boolean" ? value : fallback;
}

function sanitizeMenuItem(item, { withDescription = true, withBadge = false, withIconClass = false } = {}) {
  const result = {
    title: asString(item?.title, "Untitled"),
    href: sanitizeHref(item?.href, "#"),
    iconName: asString(item?.iconName, "Sparkles"),
  };
  if (withDescription) {
    result.description = asString(item?.description, "");
  }
  if (withBadge) {
    result.badge = asString(item?.badge, "");
  }
  if (withIconClass) {
    result.iconClassName = asString(item?.iconClassName, "text-blue-500");
  }
  return result;
}

/**
 * Normalizes a partial or full navbar configuration against DEFAULT_NAVBAR_CONFIG.
 * @param {unknown} input
 */
function sanitizeNavbarConfig(input) {
  const raw = input && typeof input === "object" ? input : {};
  const d = DEFAULT_NAVBAR_CONFIG;

  const features = Array.isArray(raw.features)
    ? raw.features.map((item) =>
        sanitizeMenuItem(item, {
          withDescription: true,
          withBadge: true,
          withIconClass: true,
        })
      )
    : d.features;

  const useCases = Array.isArray(raw.useCases)
    ? raw.useCases.map((item) =>
        sanitizeMenuItem(item, { withDescription: true })
      )
    : d.useCases;

  const directLinks = Array.isArray(raw.directLinks)
    ? raw.directLinks
        .filter((item) => item && typeof item === "object")
        .map((item) => ({
          label: asString(item.label, "Link"),
          href: sanitizeHref(item.href, "#"),
        }))
    : d.directLinks;

  const resourceGroups = Array.isArray(raw.resourceGroups)
    ? raw.resourceGroups.map((group) => ({
        title: asString(group?.title, "Group"),
        links: Array.isArray(group?.links)
          ? group.links.map((link) =>
              sanitizeMenuItem(link, { withDescription: false })
            )
          : [],
      }))
    : d.resourceGroups;

  return {
    brandName: asString(raw.brandName, d.brandName),
    brandHref: sanitizeHref(raw.brandHref, d.brandHref),
    logoUrl: sanitizeLogoUrl(raw.logoUrl),
    showHome: asBoolean(raw.showHome, d.showHome),
    homeLabel: asString(raw.homeLabel, d.homeLabel) || d.homeLabel,
    homeHref: sanitizeHref(raw.homeHref, d.homeHref),
    showLogin: asBoolean(raw.showLogin, d.showLogin),
    loginLabel: asString(raw.loginLabel, d.loginLabel) || d.loginLabel,
    loginHref: sanitizeHref(raw.loginHref, d.loginHref),
    showCta: asBoolean(raw.showCta, d.showCta),
    ctaLabel: asString(raw.ctaLabel, d.ctaLabel) || d.ctaLabel,
    ctaHref: sanitizeHref(raw.ctaHref, d.ctaHref),

    featuresEnabled: asBoolean(raw.featuresEnabled, d.featuresEnabled),
    featuresLabel: asString(raw.featuresLabel, d.featuresLabel) || d.featuresLabel,
    features,
    featuresFooterText: asString(raw.featuresFooterText, d.featuresFooterText),
    featuresFooterLinkLabel: asString(
      raw.featuresFooterLinkLabel,
      d.featuresFooterLinkLabel
    ),
    featuresFooterHref: sanitizeHref(
      raw.featuresFooterHref,
      d.featuresFooterHref
    ),

    useCasesEnabled: asBoolean(raw.useCasesEnabled, d.useCasesEnabled),
    useCasesLabel: asString(raw.useCasesLabel, d.useCasesLabel) || d.useCasesLabel,
    useCases,
    useCasesCardTitle: asString(raw.useCasesCardTitle, d.useCasesCardTitle),
    useCasesCardDescription: asString(
      raw.useCasesCardDescription,
      d.useCasesCardDescription
    ),
    useCasesCardLinkLabel: asString(
      raw.useCasesCardLinkLabel,
      d.useCasesCardLinkLabel
    ),
    useCasesCardHref: sanitizeHref(raw.useCasesCardHref, d.useCasesCardHref),

    directLinks,

    resourcesEnabled: asBoolean(raw.resourcesEnabled, d.resourcesEnabled),
    resourcesLabel:
      asString(raw.resourcesLabel, d.resourcesLabel) || d.resourcesLabel,
    resourcesFeaturedTitle: asString(
      raw.resourcesFeaturedTitle,
      d.resourcesFeaturedTitle
    ),
    resourcesFeaturedDescription: asString(
      raw.resourcesFeaturedDescription,
      d.resourcesFeaturedDescription
    ),
    resourcesFeaturedLinkLabel: asString(
      raw.resourcesFeaturedLinkLabel,
      d.resourcesFeaturedLinkLabel
    ),
    resourcesFeaturedHref: sanitizeHref(
      raw.resourcesFeaturedHref,
      d.resourcesFeaturedHref
    ),
    resourceGroups,
  };
}

module.exports = { sanitizeNavbarConfig };
