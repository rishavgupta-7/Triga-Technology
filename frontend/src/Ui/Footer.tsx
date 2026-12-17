"use client";

import React, { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { PastelWaveSectionBackground } from "@/Components/Background";

export interface FooterLinkItem {
  label: string;
  href: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export interface SocialLinkItem {
  name:
    | "linkedin"
    | "instagram"
    | "youtube"
    | "github"
    | "twitter"
    | "facebook"
    | "website";
  label: string;
  href: string;
}

export interface FooterConfigPayload {
  showBrand: boolean;
  brandTitle: string;
  brandSubtitle: string;
  brandHref: string;
  logoUrl: string;
  companyHeading: string;
  companyLinks: FooterLinkItem[];
  servicesHeading: string;
  serviceLinks: FooterLinkItem[];
  resourcesHeading: string;
  resourceLinks: FooterLinkItem[];
  showSocials: boolean;
  socialsHeading: string;
  socialLinks: SocialLinkItem[];
  copyrightText: string;
  textColor: string;
  linkColor: string;
}

export interface TrigaFooterProps {
  companyLinks?: FooterLinkItem[];
  serviceLinks?: FooterLinkItem[];
  resourceLinks?: FooterLinkItem[];
  socialLinks?: SocialLinkItem[];
  copyrightText?: string;
  showBackground?: boolean;
  className?: string;
}

const DEFAULT_COMPANY_LINKS: FooterLinkItem[] = [
  { label: "About Us", href: "/#services" },
  { label: "Our Work", href: "/#projects" },
  { label: "Order Service", href: "/order-service" },
];

const DEFAULT_SERVICE_LINKS: FooterLinkItem[] = [
  { label: "Web Development", href: "/services" },
  { label: "Shopify Development", href: "/services" },
  { label: "Mobile App Development", href: "/services" },
  { label: "UI/UX Design", href: "/services" },
];

const DEFAULT_RESOURCE_LINKS: FooterLinkItem[] = [
  { label: "Testimonials", href: "/#testimonials" },
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms & Conditions", href: "#terms" },
];

const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  { name: "linkedin", label: "LinkedIn", href: "https://linkedin.com" },
  { name: "instagram", label: "Instagram", href: "https://instagram.com" },
  { name: "youtube", label: "YouTube", href: "https://youtube.com" },
  { name: "github", label: "GitHub", href: "https://github.com" },
];

export const DEFAULT_FOOTER_CONFIG: FooterConfigPayload = {
  showBrand: true,
  brandTitle: "TRIGA",
  brandSubtitle: "TECHNOLOGY",
  brandHref: "/",
  logoUrl: "",
  companyHeading: "Company",
  companyLinks: DEFAULT_COMPANY_LINKS,
  servicesHeading: "Services",
  serviceLinks: DEFAULT_SERVICE_LINKS,
  resourcesHeading: "Resources",
  resourceLinks: DEFAULT_RESOURCE_LINKS,
  showSocials: true,
  socialsHeading: "Stay Connected",
  socialLinks: DEFAULT_SOCIAL_LINKS,
  copyrightText: "© 2026 Triga Technology. All rights reserved.",
  textColor: "#171936",
  linkColor: "#2c304f",
};

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function TrigaBrandLockup({
  brandTitle,
  brandSubtitle,
  brandHref,
  logoUrl,
  textColor,
}: {
  brandTitle: string;
  brandSubtitle: string;
  brandHref: string;
  logoUrl?: string;
  textColor: string;
}) {
  return (
    <a
      href={brandHref || "/"}
      className="group inline-flex items-center gap-3.5 select-none focus:outline-none"
      aria-label={brandTitle || "Triga Technology Home"}
    >
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={brandTitle || "Brand logo"}
          className="h-11 w-auto max-w-[160px] shrink-0 rounded-lg object-contain transition-transform duration-300 group-hover:scale-105 sm:h-12"
        />
      ) : (
        <svg
          viewBox="0 0 68 58"
          className="h-11 w-12 sm:h-12 sm:w-14 shrink-0 transition-transform duration-300 group-hover:scale-105"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="trigaFooterBlue"
              x1="4"
              y1="8"
              x2="58"
              y2="20"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#65B8FF" />
              <stop offset="55%" stopColor="#4A7DFF" />
              <stop offset="100%" stopColor="#6E6BFF" />
            </linearGradient>
            <linearGradient
              id="trigaFooterCoral"
              x1="54"
              y1="12"
              x2="24"
              y2="54"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FF8D68" />
              <stop offset="60%" stopColor="#F89E7A" />
              <stop offset="100%" stopColor="#FFC1A4" />
            </linearGradient>
          </defs>

          {/* Upper blue-to-violet ribbon stroke */}
          <path
            d="M6 15 C18 6, 44 6, 59 13 C50 22, 34 25, 19 26 C11 26, 5 21, 6 15 Z"
            fill="url(#trigaFooterBlue)"
          />
          {/* Lower coral-peach curved stroke */}
          <path
            d="M55 14 C44 26, 33 41, 29 54 C21 53, 17 46, 20 36 C25 23, 38 15, 55 14 Z"
            fill="url(#trigaFooterCoral)"
          />
          {/* Subtle depth fold */}
          <path
            d="M27 25 C36 23, 47 19, 55 14 C48 25, 40 36, 35 47 C32 39, 29 31, 27 25 Z"
            fill="#858DFF"
            fillOpacity="0.65"
          />
        </svg>
      )}

      {(brandTitle || brandSubtitle) && (
        <div className="flex flex-col leading-none">
          {brandTitle ? (
            <span
              style={{ color: textColor }}
              className="text-[24px] sm:text-[27px] font-black tracking-[0.06em]"
            >
              {brandTitle}
            </span>
          ) : null}
          {brandSubtitle ? (
            <span
              style={{ color: textColor }}
              className="mt-1 text-[9.5px] sm:text-[10px] font-bold tracking-[0.26em] opacity-85"
            >
              {brandSubtitle}
            </span>
          ) : null}
        </div>
      )}
    </a>
  );
}

function SocialGlyph({ name }: { name: SocialLinkItem["name"] }) {
  switch (name) {
    case "linkedin":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-[5px] bg-[#161832] text-[13px] font-extrabold leading-none text-white">
          in
        </span>
      );
    case "instagram":
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-[25px] w-[25px] text-[#161832]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "youtube":
      return (
        <svg
          viewBox="0 0 28 20"
          className="h-[24px] w-[30px] text-[#161832]"
          fill="currentColor"
        >
          <path d="M26.8 3.1A3.4 3.4 0 0 0 24.4.7C22.2.1 14 .1 14 .1S5.8.1 3.6.7A3.4 3.4 0 0 0 1.2 3.1C.6 5.3.6 10 .6 10s0 4.7.6 6.9a3.4 3.4 0 0 0 2.4 2.4c2.2.6 10.4.6 10.4.6s8.2 0 10.4-.6a3.4 3.4 0 0 0 2.4-2.4c.6-2.2.6-6.9.6-6.9s0-4.7-.6-6.9ZM11.3 14.2V5.8L18.4 10l-7.1 4.2Z" />
        </svg>
      );
    case "github":
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-[25px] w-[25px] text-[#161832]"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
          />
        </svg>
      );
    case "twitter":
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-[22px] w-[22px] text-[#161832]"
          fill="currentColor"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "facebook":
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-[24px] w-[24px] text-[#161832]"
          fill="currentColor"
        >
          <path d="M22 12.073C22 6.505 17.523 2 12 2S2 6.505 2 12.073c0 5.026 3.657 9.193 8.438 9.927v-7.03H7.898v-2.897h2.54V9.865c0-2.52 1.492-3.913 3.777-3.913 1.094 0 2.238.197 2.238.197v2.476h-1.26c-1.243 0-1.63.777-1.63 1.573v1.875h2.773l-.443 2.897h-2.33v7.03C18.343 21.266 22 17.1 22 12.073Z" />
        </svg>
      );
    default:
      return <Globe className="h-[23px] w-[23px] text-[#161832]" />;
  }
}

export function TrigaFooter({
  companyLinks: companyLinksProp,
  serviceLinks: serviceLinksProp,
  resourceLinks: resourceLinksProp,
  socialLinks: socialLinksProp,
  copyrightText: copyrightTextProp,
  showBackground = true,
  className = "",
}: TrigaFooterProps) {
  const [config, setConfig] = useState<FooterConfigPayload>(
    DEFAULT_FOOTER_CONFIG
  );

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/footer`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config) {
          const merged: FooterConfigPayload = {
            ...DEFAULT_FOOTER_CONFIG,
            ...data.config,
            companyLinks: Array.isArray(data.config.companyLinks)
              ? data.config.companyLinks
              : DEFAULT_FOOTER_CONFIG.companyLinks,
            serviceLinks: Array.isArray(data.config.serviceLinks)
              ? data.config.serviceLinks
              : DEFAULT_FOOTER_CONFIG.serviceLinks,
            resourceLinks: Array.isArray(data.config.resourceLinks)
              ? data.config.resourceLinks
              : DEFAULT_FOOTER_CONFIG.resourceLinks,
            socialLinks: Array.isArray(data.config.socialLinks)
              ? data.config.socialLinks
              : DEFAULT_FOOTER_CONFIG.socialLinks,
          };
          setConfig((prev) =>
            JSON.stringify(prev) === JSON.stringify(merged) ? prev : merged
          );
        }
      })
      .catch(() => {
        // Keep static defaults if backend is offline.
      });

    return () => {
      active = false;
    };
  }, []);

  const companyLinks = companyLinksProp ?? config.companyLinks;
  const serviceLinks = serviceLinksProp ?? config.serviceLinks;
  const resourceLinks = resourceLinksProp ?? config.resourceLinks;
  const socialLinks = socialLinksProp ?? config.socialLinks;
  const copyrightText = copyrightTextProp ?? config.copyrightText;

  const textColor = config.textColor || "#171936";
  const linkColor = config.linkColor || "#2c304f";

  return (
    <footer
      id="footer"
      style={{ color: textColor }}
      className={`relative w-full overflow-hidden border-t border-white/75 font-sans antialiased ${
        showBackground ? "bg-[#eef3ff]" : "bg-transparent"
      } ${className}`}
    >
      {showBackground ? <PastelWaveSectionBackground className="z-0" /> : null}

      {/* Main Footer Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-14 pt-8 pb-2">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8 lg:gap-6">
          {/* Brand Column + Vertical Divider */}
          {config.showBrand && (
            <div className="flex items-center justify-between lg:justify-start lg:gap-10 xl:gap-14">
              <TrigaBrandLockup
                brandTitle={config.brandTitle}
                brandSubtitle={config.brandSubtitle}
                brandHref={config.brandHref}
                logoUrl={config.logoUrl}
                textColor={textColor}
              />
              <span
                className="hidden lg:block h-24 w-px bg-[#8f96b3]/45 shrink-0"
                aria-hidden="true"
              />
            </div>
          )}

          {/* Navigation Columns: Company | Services | Resources */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-10 xl:gap-16 flex-1 lg:max-w-[680px]">
            {/* Column 1 */}
            <div>
              <h3
                style={{ color: textColor }}
                className="text-[14px] sm:text-[15px] font-bold tracking-[-0.01em] mb-2.5"
              >
                {config.companyHeading}
              </h3>
              <ul
                style={{ color: linkColor }}
                className="space-y-1.5 text-[13.5px] sm:text-[14px] font-medium"
              >
                {companyLinks.map((item, idx) => (
                  <li key={`${item.label}-${idx}`}>
                    <a
                      href={item.href}
                      onClick={item.onClick}
                      className="transition-colors duration-150 hover:opacity-75 hover:underline underline-offset-4"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2 */}
            <div>
              <h3
                style={{ color: textColor }}
                className="text-[14px] sm:text-[15px] font-bold tracking-[-0.01em] mb-2.5"
              >
                {config.servicesHeading}
              </h3>
              <ul
                style={{ color: linkColor }}
                className="space-y-1.5 text-[13.5px] sm:text-[14px] font-medium"
              >
                {serviceLinks.map((item, idx) => (
                  <li key={`${item.label}-${idx}`}>
                    <a
                      href={item.href}
                      onClick={item.onClick}
                      className="transition-colors duration-150 hover:opacity-75 hover:underline underline-offset-4"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3 */}
            <div className="col-span-2 sm:col-span-1">
              <h3
                style={{ color: textColor }}
                className="text-[14px] sm:text-[15px] font-bold tracking-[-0.01em] mb-2.5"
              >
                {config.resourcesHeading}
              </h3>
              <ul
                style={{ color: linkColor }}
                className="space-y-1.5 text-[13.5px] sm:text-[14px] font-medium"
              >
                {resourceLinks.map((item, idx) => (
                  <li key={`${item.label}-${idx}`}>
                    <a
                      href={item.href}
                      onClick={item.onClick}
                      className="transition-colors duration-150 hover:opacity-75 hover:underline underline-offset-4"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Vertical Divider + Stay Connected */}
          {config.showSocials && (
            <div className="flex flex-col sm:flex-row sm:items-center lg:items-start gap-4 lg:gap-10 xl:gap-12">
              <span
                className="hidden lg:block h-24 w-px bg-[#8f96b3]/45 shrink-0"
                aria-hidden="true"
              />
              <div>
                <h3
                  style={{ color: textColor }}
                  className="text-[14px] sm:text-[15px] font-bold tracking-[-0.01em] mb-3"
                >
                  {config.socialsHeading}
                </h3>
                <div className="flex items-center gap-4">
                  {socialLinks.map((social, idx) => (
                    <a
                      key={`${social.name}-${idx}`}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="inline-flex items-center justify-center transition-transform duration-200 hover:-translate-y-0.5 hover:opacity-80"
                    >
                      <SocialGlyph name={social.name} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Centered Copyright */}
        {copyrightText && (
          <div
            style={{ color: linkColor }}
            className="mt-5 pt-1 text-center text-[12px] sm:text-[13px] font-medium"
          >
            {copyrightText}
          </div>
        )}
      </div>
    </footer>
  );
}

export default TrigaFooter;
