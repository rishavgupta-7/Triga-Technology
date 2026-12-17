"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Globe,
  Headphones,
  Layers,
  LayoutTemplate,
  Mail,
  MapPin,
  Phone,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  User,
  Users,
  Utensils,
  Zap,
} from "lucide-react";

export interface OrderFormData {
  fullName: string;
  email: string;
  phone: string;
  serviceId: string;
  budget: string;
  timeline: string;
  brief: string;
  agreed: boolean;
}

export interface OrderServiceOption {
  id: string;
  title: string;
  subtitle: string;
  iconName?: string;
  iconBg?: string;
  iconColor?: string;
}

export interface OrderCommitmentItem {
  iconName?: string;
  text: string;
}

export interface OrderPageConfigPayload {
  badgeText: string;
  heading: string;
  subheading: string;
  formHeading: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  showPhoneField: boolean;
  phoneLabel: string;
  phonePlaceholder: string;
  showServiceSelection: boolean;
  serviceSelectionLabel: string;
  showBudgetRange: boolean;
  budgetRangeLabel: string;
  showTimeline: boolean;
  timelineLabel: string;
  briefLabel: string;
  briefPlaceholder: string;
  termsText: string;
  submitButtonLabel: string;
  successHeading: string;
  successMessage: string;
  successButtonLabel: string;
  serviceOptions: OrderServiceOption[];
  budgetOptions: string[];
  timelineOptions: string[];
  showSidebar: boolean;
  showStudioBox: boolean;
  studioBoxLabel: string;
  studioImageUrl: string;
  showCommitment: boolean;
  commitmentHeading: string;
  commitments: OrderCommitmentItem[];
  showTestimonial: boolean;
  testimonialInitials: string;
  testimonialQuote: string;
  testimonialAuthor: string;
  showContactInfo: boolean;
  contactHeading: string;
  contactEmailLabel: string;
  contactEmailValue: string;
  contactPhoneLabel: string;
  contactPhoneValue: string;
  contactLocationLabel: string;
  contactLocationValue: string;
  accentColor: string;
  primaryColor: string;
  darkColor: string;
  bgColor: string;
}

export const DEFAULT_ORDER_PAGE: OrderPageConfigPayload = {
  badgeText: "Start Your Project • Order Form",
  heading: "Let's Build Your Next Project",
  subheading:
    "Select your required service, share your goals, and place your order. Our team will review and follow up within 24 hours.",
  formHeading: "The Order & Request Form",
  fullNameLabel: "Full Name",
  fullNamePlaceholder: "e.g., Aarav Adhikari",
  emailLabel: "Email Address",
  emailPlaceholder: "e.g., aarav@company.com",
  showPhoneField: true,
  phoneLabel: "Phone",
  phonePlaceholder: "e.g., +977 980-XXXXXXX",
  showServiceSelection: true,
  serviceSelectionLabel: "Service Selection",
  showBudgetRange: true,
  budgetRangeLabel: "Budget Range",
  showTimeline: true,
  timelineLabel: "Estimated Timeline",
  briefLabel: "Project Brief / Message",
  briefPlaceholder: "Tell us about your brand, required features, and goals...",
  termsText: "I agree to Triga Technology's terms and privacy guidelines.",
  submitButtonLabel: "Submit Order & Start Project",
  successHeading: "Order Request Received!",
  successMessage:
    "Our team at Triga Technology will review your brief and follow up within 24 hours.",
  successButtonLabel: "Submit Another Request",
  serviceOptions: [
    {
      id: "ecommerce",
      title: "Ecommerce Website",
      subtitle: "Shopify / Custom",
      iconName: "ShoppingBag",
      iconBg: "#e9f0ff",
      iconColor: "#3a63d8",
    },
    {
      id: "mobile-app",
      title: "Mobile App",
      subtitle: "iOS & Android",
      iconName: "Smartphone",
      iconBg: "#e9f0ff",
      iconColor: "#3a63d8",
    },
    {
      id: "restaurant",
      title: "Restaurant Website",
      subtitle: "Menu & Booking",
      iconName: "Utensils",
      iconBg: "#fcece6",
      iconColor: "#c96236",
    },
    {
      id: "custom-website",
      title: "Custom Website",
      subtitle: "Web App / Platform",
      iconName: "LayoutTemplate",
      iconBg: "#eef0ff",
      iconColor: "#4b58b8",
    },
    {
      id: "portfolio",
      title: "Portfolio Website",
      subtitle: "Personal / Studio",
      iconName: "LayoutTemplate",
      iconBg: "#fcece6",
      iconColor: "#c96236",
    },
  ],
  budgetOptions: [
    "Under $1,500",
    "$1,500 - $3,500",
    "$3,500 - $7,000",
    "$7,000+",
  ],
  timelineOptions: [
    "1-2 Weeks (Urgent)",
    "3-4 Weeks (Standard)",
    "1-2 Months (Enterprise)",
  ],
  showSidebar: true,
  showStudioBox: true,
  studioBoxLabel: "Triga Technology Studio",
  studioImageUrl: "",
  showCommitment: true,
  commitmentHeading: "Our Delivery Commitment",
  commitments: [
    { iconName: "Clock", text: "24-Hour Initial Review" },
    { iconName: "Users", text: "Dedicated Developer & Project Lead" },
    { iconName: "Award", text: "Milestone-Based Transparent Delivery" },
    { iconName: "Headphones", text: "Post-Launch Support & Optimization" },
  ],
  showTestimonial: true,
  testimonialInitials: "RS",
  testimonialQuote:
    "Triga helped us launch in under 4 weeks with zero friction.",
  testimonialAuthor: "— Rohan S., HimalayanNuts",
  showContactInfo: true,
  contactHeading: "Quick Contact Info",
  contactEmailLabel: "Email",
  contactEmailValue: "hello@trigatechnology.com",
  contactPhoneLabel: "Phone / WhatsApp",
  contactPhoneValue: "+977 980-XXXXXXX",
  contactLocationLabel: "Location",
  contactLocationValue: "Kathmandu, Nepal • Global Delivery",
  accentColor: "#f49f77",
  primaryColor: "#4a7dff",
  darkColor: "#16162c",
  bgColor: "#f7f8fc",
};

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function renderIcon(name?: string, className = "h-4 w-4") {
  switch (name) {
    case "ShoppingBag":
      return <ShoppingBag className={className} />;
    case "Smartphone":
      return <Smartphone className={className} />;
    case "Utensils":
      return <Utensils className={className} />;
    case "Code2":
      return <Code2 className={className} />;
    case "Globe":
      return <Globe className={className} />;
    case "Layers":
      return <Layers className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    case "Rocket":
      return <Rocket className={className} />;
    case "ShieldCheck":
      return <ShieldCheck className={className} />;
    case "Zap":
      return <Zap className={className} />;
    case "Briefcase":
      return <Briefcase className={className} />;
    case "Clock":
      return <Clock className={className} />;
    case "Users":
      return <Users className={className} />;
    case "Award":
      return <Award className={className} />;
    case "Headphones":
      return <Headphones className={className} />;
    default:
      return <LayoutTemplate className={className} />;
  }
}

export interface OrderServicePageProps {
  onSubmitOrder?: (data: OrderFormData) => void;
  defaultServiceId?: string;
  className?: string;
}

export function OrderServicePage({
  onSubmitOrder,
  defaultServiceId = "ecommerce",
  className = "",
}: OrderServicePageProps) {
  const [config, setConfig] =
    useState<OrderPageConfigPayload>(DEFAULT_ORDER_PAGE);

  const initialServiceId = (() => {
    if (typeof window !== "undefined") {
      const param = new URLSearchParams(window.location.search).get("service");
      if (param) return param;
    }
    return defaultServiceId;
  })();

  const [formData, setFormData] = useState<OrderFormData>({
    fullName: "",
    email: "",
    phone: "",
    serviceId: initialServiceId,
    budget: DEFAULT_ORDER_PAGE.budgetOptions[1] || DEFAULT_ORDER_PAGE.budgetOptions[0],
    timeline:
      DEFAULT_ORDER_PAGE.timelineOptions[1] ||
      DEFAULT_ORDER_PAGE.timelineOptions[0],
    brief: "",
    agreed: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedOrderId, setSubmittedOrderId] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/order-page`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config) {
          const merged: OrderPageConfigPayload = {
            ...DEFAULT_ORDER_PAGE,
            ...data.config,
            serviceOptions: Array.isArray(data.config.serviceOptions)
              ? data.config.serviceOptions
              : DEFAULT_ORDER_PAGE.serviceOptions,
            budgetOptions: Array.isArray(data.config.budgetOptions)
              ? data.config.budgetOptions
              : DEFAULT_ORDER_PAGE.budgetOptions,
            timelineOptions: Array.isArray(data.config.timelineOptions)
              ? data.config.timelineOptions
              : DEFAULT_ORDER_PAGE.timelineOptions,
            commitments: Array.isArray(data.config.commitments)
              ? data.config.commitments
              : DEFAULT_ORDER_PAGE.commitments,
          };
          setConfig((prev) =>
            JSON.stringify(prev) === JSON.stringify(merged) ? prev : merged
          );
          setFormData((prev) => ({
            ...prev,
            serviceId: merged.serviceOptions.some((s) => s.id === prev.serviceId)
              ? prev.serviceId
              : merged.serviceOptions[0]?.id || prev.serviceId,
            budget: merged.budgetOptions.includes(prev.budget)
              ? prev.budget
              : merged.budgetOptions[0] || prev.budget,
            timeline: merged.timelineOptions.includes(prev.timeline)
              ? prev.timeline
              : merged.timelineOptions[0] || prev.timeline,
          }));
        }
      })
      .catch(() => {
        // Keep static defaults if backend is offline.
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.agreed || submitting) return;

    setSubmitting(true);
    setSubmitError("");

    const selectedService = config.serviceOptions.find(
      (s) => s.id === formData.serviceId
    );

    try {
      const response = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          serviceTitle: selectedService?.title || formData.serviceId,
        }),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        throw new Error(data?.error || "Could not submit your order request.");
      }

      setSubmittedOrderId(data?.order?.id ?? null);
      onSubmitOrder?.(formData);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not submit your order request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const accentColor = config.accentColor || "#f49f77";
  const primaryColor = config.primaryColor || "#4a7dff";
  const darkColor = config.darkColor || "#16162c";
  const bgColor = config.bgColor || "#f7f8fc";

  return (
    <div
      className={`min-h-screen w-full font-sans antialiased ${className}`}
      style={{
        color: darkColor,
        background: `radial-gradient(circle at 85% 28%, rgba(252, 212, 192, 0.42) 0%, rgba(252, 212, 192, 0) 42%), radial-gradient(circle at 12% 82%, rgba(212, 224, 255, 0.55) 0%, rgba(212, 224, 255, 0) 45%), ${bgColor}`,
      }}
    >
      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1220px] px-5 py-10 sm:px-8 lg:py-14">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          {config.badgeText && (
            <span className="inline-flex items-center rounded-full border border-[#d6dcef] bg-[#e9efff]/80 px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#3a4a82]">
              {config.badgeText}
            </span>
          )}

          {config.heading && (
            <h1 className="mt-4 text-[42px] leading-[1.08] font-extrabold tracking-[-0.03em] text-[#111329] sm:text-[3rem]">
              {config.heading}
            </h1>
          )}

          {config.subheading && (
            <p className="mt-3 text-[15px] leading-relaxed text-[#454b69] sm:text-[16px]">
              {config.subheading}
            </p>
          )}
        </div>

        {/* Two-Column Card Grid */}
        <div className="mt-10 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          {/* LEFT COLUMN: Order & Request Form */}
          <div
            className={`rounded-[24px] border border-white/95 bg-white/90 p-6 shadow-[0_18px_48px_rgba(32,42,88,0.08)] backdrop-blur-md sm:p-8 ${
              config.showSidebar ? "lg:col-span-8" : "lg:col-span-12"
            }`}
          >
            <h2 className="text-[19px] font-bold text-[#111329]">
              {config.formHeading}
            </h2>

            {submitted ? (
              <div className="mt-6 flex flex-col items-center rounded-2xl border border-[#dce6ff] bg-[#f4f7ff] px-6 py-12 text-center">
                <CheckCircle2
                  style={{ color: primaryColor }}
                  className="h-12 w-12"
                />
                <h3 className="mt-4 text-xl font-bold text-[#16162c]">
                  {config.successHeading}
                </h3>
                <p className="mt-2 max-w-md text-sm text-[#4a506e]">
                  Thank you, {formData.fullName || "there"}.
                  {submittedOrderId ? (
                    <>
                      {" "}
                      Your order reference is{" "}
                      <strong>#{submittedOrderId}</strong>.
                    </>
                  ) : null}{" "}
                  {config.successMessage}{" "}
                  {formData.email ? (
                    <>
                      (Confirmation for <strong>{formData.email}</strong>)
                    </>
                  ) : null}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setSubmittedOrderId(null);
                    setFormData((prev) => ({
                      ...prev,
                      fullName: "",
                      email: "",
                      phone: "",
                      brief: "",
                      agreed: false,
                    }));
                  }}
                  style={{ backgroundColor: darkColor }}
                  className="mt-6 cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
                >
                  {config.successButtonLabel}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {submitError && (
                  <div className="rounded-xl border border-[#e79a96] bg-[#F8D3D2]/60 px-4 py-3 text-sm font-medium text-[#7a2021]">
                    {submitError}
                  </div>
                )}

                {/* Full Name */}
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-[12.5px] font-semibold text-[#1e2242]"
                  >
                    {config.fullNameLabel}
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8d94b0]" />
                    <input
                      id="fullName"
                      type="text"
                      required
                      placeholder={config.fullNamePlaceholder}
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#d9deeb] bg-white py-2.5 pl-10 pr-4 text-[13.5px] text-[#16162c] placeholder-[#8f96b2] outline-none transition focus:border-[#4a7dff] focus:ring-2 focus:ring-[#4a7dff]/15"
                    />
                  </div>
                </div>

                {/* Email & Phone */}
                <div
                  className={`grid grid-cols-1 gap-4 ${
                    config.showPhoneField ? "sm:grid-cols-2" : ""
                  }`}
                >
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-[12.5px] font-semibold text-[#1e2242]"
                    >
                      {config.emailLabel}
                    </label>
                    <div className="relative mt-1.5">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8d94b0]" />
                      <input
                        id="email"
                        type="email"
                        required
                        placeholder={config.emailPlaceholder}
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#d9deeb] bg-white py-2.5 pl-10 pr-4 text-[13.5px] text-[#16162c] placeholder-[#8f96b2] outline-none transition focus:border-[#4a7dff] focus:ring-2 focus:ring-[#4a7dff]/15"
                      />
                    </div>
                  </div>

                  {config.showPhoneField && (
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-[12.5px] font-semibold text-[#1e2242]"
                      >
                        {config.phoneLabel}
                      </label>
                      <div className="relative mt-1.5">
                        <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8d94b0]" />
                        <input
                          id="phone"
                          type="tel"
                          placeholder={config.phonePlaceholder}
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          className="w-full rounded-lg border border-[#d9deeb] bg-white py-2.5 pl-10 pr-4 text-[13.5px] text-[#16162c] placeholder-[#8f96b2] outline-none transition focus:border-[#4a7dff] focus:ring-2 focus:ring-[#4a7dff]/15"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Service Selection Grid */}
                {config.showServiceSelection &&
                  config.serviceOptions.length > 0 && (
                    <div>
                      <span className="block text-[12.5px] font-semibold text-[#1e2242]">
                        {config.serviceSelectionLabel}
                      </span>
                      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {config.serviceOptions.map((service) => {
                          const isSelected = formData.serviceId === service.id;
                          return (
                            <button
                              key={service.id}
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  serviceId: service.id,
                                })
                              }
                              style={
                                isSelected
                                  ? {
                                      borderColor: primaryColor,
                                      backgroundColor: "#f4f7ff",
                                    }
                                  : undefined
                              }
                              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                                isSelected
                                  ? "shadow-[0_4px_14px_rgba(74,125,255,0.12)]"
                                  : "border-[#dfe3ef] bg-white hover:border-[#b9c3de]"
                              }`}
                            >
                              <span
                                style={{
                                  backgroundColor: service.iconBg || "#e9f0ff",
                                  color: service.iconColor || "#3a63d8",
                                }}
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                              >
                                {renderIcon(service.iconName, "h-4 w-4")}
                              </span>
                              <span className="min-w-0 leading-tight">
                                <span className="block truncate text-[12.5px] font-bold text-[#16162c]">
                                  {service.title}
                                </span>
                                {service.subtitle ? (
                                  <span className="block truncate text-[11px] text-[#5e6480]">
                                    {service.subtitle}
                                  </span>
                                ) : null}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {/* Budget Range */}
                {config.showBudgetRange && config.budgetOptions.length > 0 && (
                  <div>
                    <span className="block text-[12.5px] font-semibold text-[#1e2242]">
                      {config.budgetRangeLabel}
                    </span>
                    <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {config.budgetOptions.map((budget) => {
                        const isSelected = formData.budget === budget;
                        return (
                          <button
                            key={budget}
                            type="button"
                            onClick={() => setFormData({ ...formData, budget })}
                            style={
                              isSelected
                                ? {
                                    borderColor: darkColor,
                                    backgroundColor: darkColor,
                                    color: "#ffffff",
                                  }
                                : undefined
                            }
                            className={`cursor-pointer rounded-lg border py-2 text-[12.5px] font-semibold transition-all ${
                              isSelected
                                ? ""
                                : "border-[#d9deeb] bg-white text-[#2e3352] hover:border-[#9ea8c7]"
                            }`}
                          >
                            {budget}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Estimated Timeline */}
                {config.showTimeline && config.timelineOptions.length > 0 && (
                  <div>
                    <span className="block text-[12.5px] font-semibold text-[#1e2242]">
                      {config.timelineLabel}
                    </span>
                    <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {config.timelineOptions.map((timeline) => {
                        const isSelected = formData.timeline === timeline;
                        return (
                          <button
                            key={timeline}
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, timeline })
                            }
                            style={
                              isSelected
                                ? {
                                    borderColor: darkColor,
                                    backgroundColor: darkColor,
                                    color: "#ffffff",
                                  }
                                : undefined
                            }
                            className={`cursor-pointer rounded-lg border py-2 text-[12.5px] font-semibold transition-all ${
                              isSelected
                                ? ""
                                : "border-[#d9deeb] bg-white text-[#2e3352] hover:border-[#9ea8c7]"
                            }`}
                          >
                            {timeline}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Project Brief / Message */}
                <div>
                  <label
                    htmlFor="brief"
                    className="block text-[12.5px] font-semibold text-[#1e2242]"
                  >
                    {config.briefLabel}
                  </label>
                  <textarea
                    id="brief"
                    rows={4}
                    required
                    placeholder={config.briefPlaceholder}
                    value={formData.brief}
                    onChange={(e) =>
                      setFormData({ ...formData, brief: e.target.value })
                    }
                    className="mt-1.5 w-full resize-none rounded-lg border border-[#d9deeb] bg-white px-4 py-3 text-[13.5px] text-[#16162c] placeholder-[#8f96b2] outline-none transition focus:border-[#4a7dff] focus:ring-2 focus:ring-[#4a7dff]/15"
                  />
                </div>

                {/* Terms Checkbox */}
                <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] font-medium text-[#3c4260]">
                  <input
                    type="checkbox"
                    required
                    checked={formData.agreed}
                    onChange={(e) =>
                      setFormData({ ...formData, agreed: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-[#cfd5e6] text-[#f49f77] focus:ring-[#f49f77]"
                  />
                  <span>{config.termsText}</span>
                </label>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: accentColor, color: darkColor }}
                  className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3.5 text-[14.5px] font-bold shadow-[0_12px_26px_rgba(244,159,119,0.34)] transition-all hover:-translate-y-0.5 hover:brightness-95 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span>
                    {submitting ? "Submitting Order..." : config.submitButtonLabel}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </form>
            )}
          </div>

          {/* RIGHT COLUMN: Sidebar Card */}
          {config.showSidebar && (
            <aside className="rounded-[24px] border border-white/95 bg-white/90 p-6 shadow-[0_18px_48px_rgba(32,42,88,0.08)] backdrop-blur-md lg:col-span-4">
              {/* Top Preview / Visual Slot */}
              {config.showStudioBox && (
                <div className="mb-6 flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-[#e3e7f2] bg-[#eceef4]">
                  {config.studioImageUrl ? (
                    <img
                      src={config.studioImageUrl}
                      alt={config.studioBoxLabel || "Studio preview"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-[#7b829e]">
                      {config.studioBoxLabel}
                    </span>
                  )}
                </div>
              )}

              {/* Our Delivery Commitment */}
              {config.showCommitment && config.commitments.length > 0 && (
                <div>
                  <h3 className="text-[15px] font-bold text-[#111329]">
                    {config.commitmentHeading}
                  </h3>
                  <ul className="mt-3.5 space-y-3 text-[13px] font-medium text-[#2f3454]">
                    {config.commitments.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2.5">
                        <span className="shrink-0 text-[#5b6ea8]">
                          {renderIcon(item.iconName, "h-4 w-4")}
                        </span>
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Client Testimonial Snippet */}
              {config.showTestimonial && config.testimonialQuote && (
                <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#e6e9f2] bg-[#fafbfe] p-3.5">
                  <div
                    style={{ backgroundColor: darkColor }}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  >
                    {config.testimonialInitials}
                  </div>
                  <div>
                    <p className="text-[12.5px] font-medium leading-snug text-[#1c1f3a]">
                      &ldquo;{config.testimonialQuote}&rdquo;
                    </p>
                    {config.testimonialAuthor && (
                      <p className="mt-1 text-[11px] font-semibold text-[#646a87]">
                        {config.testimonialAuthor}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Quick Contact Info */}
              {config.showContactInfo && (
                <div className="mt-6 border-t border-[#e8ebf5] pt-5">
                  <h3 className="text-[15px] font-bold text-[#111329]">
                    {config.contactHeading}
                  </h3>
                  <ul className="mt-3.5 space-y-3.5">
                    {config.contactEmailValue && (
                      <li className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef2ff] text-[#4a62c9]">
                          <Mail className="h-4 w-4" />
                        </span>
                        <div className="leading-tight">
                          <div className="text-[11px] font-medium text-[#6e7491]">
                            {config.contactEmailLabel}
                          </div>
                          <div className="text-[13px] font-bold text-[#16162c]">
                            {config.contactEmailValue}
                          </div>
                        </div>
                      </li>
                    )}

                    {config.contactPhoneValue && (
                      <li className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef2ff] text-[#4a62c9]">
                          <Phone className="h-4 w-4" />
                        </span>
                        <div className="leading-tight">
                          <div className="text-[11px] font-medium text-[#6e7491]">
                            {config.contactPhoneLabel}
                          </div>
                          <div className="text-[13px] font-bold text-[#16162c]">
                            {config.contactPhoneValue}
                          </div>
                        </div>
                      </li>
                    )}

                    {config.contactLocationValue && (
                      <li className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef2ff] text-[#4a62c9]">
                          <MapPin className="h-4 w-4" />
                        </span>
                        <div className="leading-tight">
                          <div className="text-[11px] font-medium text-[#6e7491]">
                            {config.contactLocationLabel}
                          </div>
                          <div className="text-[13px] font-bold text-[#16162c]">
                            {config.contactLocationValue}
                          </div>
                        </div>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}

export default OrderServicePage;
