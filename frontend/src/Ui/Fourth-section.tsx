"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { PastelWaveSectionBackground } from "@/Components/Background";

export interface TestimonialItem {
  id: string;
  quote: string;
  clientName: string;
  role: string;
  company: string;
  projectTag: string;
  rating?: number;
  accentColor?: string;
}

export interface FourthSectionConfigPayload {
  showTopBar: boolean;
  eyebrow: string;
  showTopBarHint: boolean;
  topBarHint: string;
  showHeader: boolean;
  heading: string;
  subheading: string;
  verifiedBadgeText: string;
  showControls: boolean;
  showActiveSummary: boolean;
  emptyStateText: string;
  showBackgroundWave: boolean;
  backgroundColor: string;
  textColor: string;
  subheadingColor: string;
  accentColor: string;
  badgeColor: string;
  starColor: string;
  cardSideColor: string;
  cardBackColor: string;
  testimonials: TestimonialItem[];
}

export const TRIGA_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "himalayannuts",
    quote:
      "Triga Technology transformed our online storefront. Our checkout flow is noticeably faster, mobile conversions jumped, and customers love how effortless browsing feels.",
    clientName: "Rohan Shrestha",
    role: "Founder",
    company: "HimalayanNuts",
    projectTag: "E-Commerce Development",
    rating: 5,
    accentColor: "#f49f77",
  },
  {
    id: "nepalhotspot",
    quote:
      "From the web platform to the companion mobile app, their engineering team delivered clean architecture, fast search, and an interface our users genuinely enjoy.",
    clientName: "Aarav Adhikari",
    role: "Co-Founder",
    company: "Nepalhotspot",
    projectTag: "Web & Mobile App",
    rating: 5,
    accentColor: "#6382ff",
  },
  {
    id: "kashyap-restaurant",
    quote:
      "Our new restaurant website brought table inquiries and direct takeaway orders together in one place. The design captures our hospitality right from the first scroll.",
    clientName: "Suman Kashyap",
    role: "Managing Director",
    company: "Kashyap Restaurant",
    projectTag: "Restaurant Website",
    rating: 5,
    accentColor: "#f591ac",
  },
  {
    id: "astra-ecommerce",
    quote:
      "They rebuilt our catalog and product pages with precision. Load times dropped dramatically and our team can manage collections without touching code.",
    clientName: "Nisha Karki",
    role: "Head of Digital",
    company: "Astra E-Commerce",
    projectTag: "Custom Storefront",
    rating: 5,
    accentColor: "#8a9eff",
  },
  {
    id: "pulse-chat",
    quote:
      "Their engineering discipline stood out from day one. Real-time messaging, clean state sync, and rock-solid mobile responsiveness shipped right on schedule.",
    clientName: "Kiran Gurung",
    role: "Product Lead",
    company: "PulseChat",
    projectTag: "Real-Time Web App",
    rating: 5,
    accentColor: "#6382ff",
  },
];

export const DEFAULT_FOURTH_SECTION: FourthSectionConfigPayload = {
  showTopBar: true,
  eyebrow: "Client Stories",
  showTopBarHint: true,
  topBarHint: "Drag or click side cards to read client stories",
  showHeader: true,
  heading: "Trusted by Growing Brands",
  subheading:
    "Drag, click, or cycle through the 3D cards to hear how founders and teams scale with Triga Technology.",
  verifiedBadgeText: "VERIFIED CLIENT • TRIGA",
  showControls: true,
  showActiveSummary: true,
  emptyStateText: "Add at least one testimonial to display client stories.",
  showBackgroundWave: true,
  backgroundColor: "#eef3ff",
  textColor: "#16162c",
  subheadingColor: "#3a3d56",
  accentColor: "#f49f77",
  badgeColor: "#6382ff",
  starColor: "#f49f77",
  cardSideColor: "#dce5ff",
  cardBackColor: "#181931",
  testimonials: TRIGA_TESTIMONIALS,
};

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export interface TrigaTestimonialsProps {
  testimonials?: TestimonialItem[];
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  className?: string;
}

/**
 * Paints a high-DPI rounded glassmorphic testimonial card onto an offscreen
 * canvas so Three.js can render it with crisp typography, lighting, and 3D depth.
 */
function createTestimonialCardTexture(
  item: TestimonialItem,
  anisotropy: number,
  options: {
    verifiedBadgeText: string;
    badgeColor: string;
    starColor: string;
  },
): THREE.CanvasTexture {
  const w = 1080;
  const h = 680;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const accent = item.accentColor ?? "#f49f77";

  const drawRoundedRect = (
    x: number,
    y: number,
    rw: number,
    rh: number,
    r: number,
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + rw, y, x + rw, y + rh, r);
    ctx.arcTo(x + rw, y + rh, x, y + rh, r);
    ctx.arcTo(x, y + rh, x, y, r);
    ctx.arcTo(x, y, x + rw, y, r);
    ctx.closePath();
  };

  // Clear transparent background
  ctx.clearRect(0, 0, w, h);

  // Card Base Gradient
  drawRoundedRect(12, 12, w - 24, h - 24, 48);
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
  bgGrad.addColorStop(0.55, "rgba(246, 249, 255, 0.94)");
  bgGrad.addColorStop(1, "rgba(254, 242, 236, 0.95)");
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Subtle Accent Radial Glow inside Top-Right Corner
  ctx.save();
  ctx.clip();
  const glow = ctx.createRadialGradient(w - 120, 90, 10, w - 120, 90, 360);
  glow.addColorStop(0, `${accent}44`);
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Left Accent Strip
  ctx.fillStyle = accent;
  ctx.fillRect(12, 90, 10, h - 180);
  ctx.restore();

  // Crisp Glass Border
  drawRoundedRect(12, 12, w - 24, h - 24, 48);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
  ctx.lineWidth = 4;
  ctx.stroke();

  drawRoundedRect(15, 15, w - 30, h - 30, 45);
  ctx.strokeStyle = "rgba(99, 130, 255, 0.16)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top Row: Project Category Pill + 5 Stars
  ctx.fillStyle = "#eef2ff";
  drawRoundedRect(68, 62, 330, 48, 24);
  ctx.fill();

  ctx.fillStyle = "#1e2242";
  ctx.font = "700 21px Inter, system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText((item.projectTag || "Client Project").toUpperCase(), 94, 87, 280);

  // Draw Stars on Top Right
  const rating = item.rating ?? 5;
  for (let s = 0; s < 5; s++) {
    const sx = w - 255 + s * 38;
    const sy = 86;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = s < rating ? options.starColor : "#d8def0";
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const innerAngle = outerAngle + Math.PI / 5;
      const ox = Math.cos(outerAngle) * 14;
      const oy = Math.sin(outerAngle) * 14;
      const ix = Math.cos(innerAngle) * 6;
      const iy = Math.sin(innerAngle) * 6;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Decorative Quote Mark
  ctx.fillStyle = `${accent}55`;
  ctx.font = "900 110px Georgia, serif";
  ctx.fillText("“", 64, 178);

  // Wrapped Testimonial Quote
  ctx.fillStyle = "#16162c";
  ctx.font = "600 32px Inter, system-ui, -apple-system, sans-serif";
  const maxTextW = w - 140;
  const words = (item.quote || "").split(" ");
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxTextW && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);

  let quoteY = 228;
  lines.slice(0, 5).forEach((line) => {
    ctx.fillText(line, 70, quoteY);
    quoteY += 48;
  });

  // Divider Line
  ctx.strokeStyle = "rgba(22, 22, 44, 0.1)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(70, h - 154);
  ctx.lineTo(w - 70, h - 154);
  ctx.stroke();

  // Client Monogram Avatar Circle
  const avatarX = 104;
  const avatarY = h - 88;
  const avatarGrad = ctx.createLinearGradient(
    avatarX - 34,
    avatarY - 34,
    avatarX + 34,
    avatarY + 34,
  );
  avatarGrad.addColorStop(0, "#181931");
  avatarGrad.addColorStop(1, "#39427a");
  ctx.fillStyle = avatarGrad;
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, 34, 0, Math.PI * 2);
  ctx.fill();

  const initials =
    (item.clientName || "Client")
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "CL";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 24px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(initials, avatarX, avatarY + 1);

  // Client Name & Role
  ctx.textAlign = "left";
  ctx.fillStyle = "#16162c";
  ctx.font = "800 27px Inter, system-ui, sans-serif";
  ctx.fillText(item.clientName || "Client", 158, h - 98);

  const roleCompany = [item.role, item.company].filter(Boolean).join(", ");
  ctx.fillStyle = "#4c5170";
  ctx.font = "500 22px Inter, system-ui, sans-serif";
  ctx.fillText(roleCompany, 158, h - 64);

  // Right Brand Badge
  if (options.verifiedBadgeText) {
    ctx.textAlign = "right";
    ctx.fillStyle = options.badgeColor;
    ctx.font = "700 20px Inter, system-ui, sans-serif";
    ctx.fillText(options.verifiedBadgeText, w - 72, h - 82);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function TrigaTestimonials({
  testimonials: testimonialsProp,
  eyebrow: eyebrowProp,
  heading: headingProp,
  subheading: subheadingProp,
  className = "",
}: TrigaTestimonialsProps) {
  const [config, setConfig] = useState<FourthSectionConfigPayload>(
    DEFAULT_FOURTH_SECTION,
  );

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/fourth-section`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config) {
          const merged: FourthSectionConfigPayload = {
            ...DEFAULT_FOURTH_SECTION,
            ...data.config,
            testimonials: Array.isArray(data.config.testimonials)
              ? data.config.testimonials
              : DEFAULT_FOURTH_SECTION.testimonials,
          };
          setConfig((prev) =>
            JSON.stringify(prev) === JSON.stringify(merged) ? prev : merged,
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

  const testimonials = testimonialsProp ?? config.testimonials;
  const eyebrow = eyebrowProp ?? config.eyebrow;
  const heading = headingProp ?? config.heading;
  const subheading = subheadingProp ?? config.subheading;
  const {
    showTopBar,
    showTopBarHint,
    topBarHint,
    showHeader,
    verifiedBadgeText,
    showControls,
    showActiveSummary,
    emptyStateText,
    showBackgroundWave,
    backgroundColor,
    textColor,
    subheadingColor,
    accentColor,
    badgeColor,
    starColor,
    cardSideColor,
    cardBackColor,
  } = config;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const safeActiveIndex =
    testimonials.length > 0
      ? Math.min(activeIndex, testimonials.length - 1)
      : 0;
  const activeIndexRef = useRef(0);

  useEffect(() => {
    activeIndexRef.current = safeActiveIndex;
  }, [safeActiveIndex]);

  const goToIndex = (nextIndex: number) => {
    const total = testimonials.length;
    if (total === 0) return;
    const normalized = ((nextIndex % total) + total) % total;
    activeIndexRef.current = normalized;
    setActiveIndex(normalized);
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || testimonials.length === 0) return;

    let disposed = false;
    const getSize = () => ({
      width: container.clientWidth || 1,
      height: container.clientHeight || 1,
    });
    let view = getSize();

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      view.width / view.height,
      0.1,
      100,
    );
    camera.position.set(0, 0.15, 11.2);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(view.width, view.height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight("#f5f7ff", 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight("#ffffff", 1.15);
    keyLight.position.set(4, 6, 8);
    scene.add(keyLight);

    const coralRimLight = new THREE.PointLight("#f49f77", 4.5, 22);
    coralRimLight.position.set(4.5, 2.2, 3.5);
    scene.add(coralRimLight);

    const periwinkleLight = new THREE.PointLight("#6382ff", 4.2, 22);
    periwinkleLight.position.set(-4.8, -1.8, 3.2);
    scene.add(periwinkleLight);

    // Floating Ambient 3D Spheres in Background
    const orbGroup = new THREE.Group();
    scene.add(orbGroup);

    const orbGeo = new THREE.SphereGeometry(1, 32, 32);
    const orbConfigs = [
      { pos: [-4.4, 1.8, -3.5], scale: 1.05, color: "#9eb8ff" },
      { pos: [4.6, -1.5, -3.2], scale: 1.2, color: "#f9baa0" },
      { pos: [0.4, 2.3, -4.5], scale: 0.75, color: "#c7d4ff" },
    ];
    const orbMeshes = orbConfigs.map((cfg) => {
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        roughness: 0.35,
        metalness: 0.05,
        transparent: true,
        opacity: 0.32,
      });
      const mesh = new THREE.Mesh(orbGeo, mat);
      mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      mesh.scale.setScalar(cfg.scale);
      orbGroup.add(mesh);
      return { mesh, baseY: cfg.pos[1], phase: Math.random() * Math.PI * 2 };
    });

    // Build 3D Testimonial Cards
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    const cardWidth = 5.6;
    const cardHeight = 3.52;
    const cardDepth = 0.09;

    const cardGeo = new THREE.BoxGeometry(cardWidth, cardHeight, cardDepth);
    const sideMat = new THREE.MeshStandardMaterial({
      color: cardSideColor,
      roughness: 0.3,
      metalness: 0.15,
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: cardBackColor,
      roughness: 0.45,
      metalness: 0.2,
    });

    interface CardInstance {
      index: number;
      mesh: THREE.Mesh;
      frontMat: THREE.MeshStandardMaterial;
      texture: THREE.CanvasTexture;
      posX: number;
      posY: number;
      posZ: number;
      rotY: number;
      rotX: number;
      scale: number;
      phase: number;
    }

    const cards: CardInstance[] = testimonials.map((item, idx) => {
      const texture = createTestimonialCardTexture(item, maxAniso, {
        verifiedBadgeText,
        badgeColor,
        starColor,
      });
      const frontMat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.38,
        metalness: 0.04,
        transparent: true,
      });

      const materials = [
        sideMat,
        sideMat,
        sideMat,
        sideMat,
        frontMat,
        backMat,
      ];

      const mesh = new THREE.Mesh(cardGeo, materials);
      cardGroup.add(mesh);

      return {
        index: idx,
        mesh,
        frontMat,
        texture,
        posX: 0,
        posY: 0,
        posZ: 0,
        rotY: 0,
        rotX: 0,
        scale: 1,
        phase: idx * 1.4,
      };
    });

    // Pointer & Drag Interaction
    const pointer = { x: 0, y: 0 };
    const drag = { active: false, startX: 0, deltaX: 0, moved: false };
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      drag.active = true;
      drag.startX = e.clientX;
      drag.deltaX = 0;
      drag.moved = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (drag.active) {
        drag.deltaX = e.clientX - drag.startX;
        if (Math.abs(drag.deltaX) > 10) drag.moved = true;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!drag.active) return;
      const wasDragged = drag.moved;
      const swipeDistance = drag.deltaX;
      drag.active = false;

      if (wasDragged && Math.abs(swipeDistance) > 45) {
        goToIndex(activeIndexRef.current + (swipeDistance < 0 ? 1 : -1));
        return;
      }

      // Click on a side card to bring it to center
      const rect = canvas.getBoundingClientRect();
      pointerNDC.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(cards.map((c) => c.mesh));
      if (hits.length > 0) {
        const hitCard = cards.find((c) => c.mesh === hits[0].object);
        if (hitCard && hitCard.index !== activeIndexRef.current) {
          goToIndex(hitCard.index);
        }
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // Responsive Camera Fit
    let isNarrow = view.width < 768;
    const applySize = () => {
      view = getSize();
      isNarrow = view.width < 768;
      camera.aspect = view.width / view.height;
      camera.updateProjectionMatrix();
      renderer.setSize(view.width, view.height);

      // Keep the active card large while framing all cards across mobile, tablet & desktop
      if (isNarrow) {
        camera.position.z = Math.max(
          11.6,
          Math.min(14.5, 11.4 / Math.max(camera.aspect, 0.72)),
        );
      } else {
        camera.position.z = Math.max(
          8.5,
          Math.min(11.4, 17.5 / Math.max(camera.aspect, 1.35)),
        );
      }
    };
    applySize();

    const resizeObserver = new ResizeObserver(applySize);
    resizeObserver.observe(container);
    window.addEventListener("resize", applySize);

    // Animation Loop
    const clock = new THREE.Clock();
    const total = cards.length;

    renderer.setAnimationLoop(() => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const lerpSpeed = 1 - Math.exp(-dt * 7.5);
      const currentActive = activeIndexRef.current;

      // Subtle floating background orbs
      orbMeshes.forEach((orb) => {
        orb.mesh.position.y =
          orb.baseY + Math.sin(elapsed * 0.7 + orb.phase) * 0.25;
      });

      // Position each 3D testimonial card along an orbital arc
      cards.forEach((card) => {
        // Shortest circular signed offset from active card
        let diff = card.index - currentActive;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;

        const isCenter = diff === 0;
        const absDiff = Math.abs(diff);
        const isSide = absDiff === 1;
        const isOuter = absDiff === 2;

        const targetX = isCenter
          ? 0
          : isSide
            ? diff * 3.85
            : isOuter
              ? diff * 3.15
              : 0;
        const targetZ = isCenter ? 1.2 : isSide ? -1.1 : -2.9;
        const targetY =
          (isCenter ? 0.04 : isSide ? -0.14 : -0.3) +
          Math.sin(elapsed * 1.2 + card.phase) * 0.045;
        const targetRotY = isCenter
          ? pointer.x * 0.12
          : isSide
            ? -diff * 0.46
            : -diff * 0.36;
        const targetRotX = isCenter ? -pointer.y * 0.08 : 0.03;
        const targetScale = isCenter
          ? isNarrow
            ? 0.98
            : 1.12
          : isSide
            ? 0.86
            : 0.68;

        card.posX += (targetX - card.posX) * lerpSpeed;
        card.posY += (targetY - card.posY) * lerpSpeed;
        card.posZ += (targetZ - card.posZ) * lerpSpeed;
        card.rotY += (targetRotY - card.rotY) * lerpSpeed;
        card.rotX += (targetRotX - card.rotX) * lerpSpeed;
        card.scale += (targetScale - card.scale) * lerpSpeed;

        card.mesh.position.set(card.posX, card.posY, card.posZ);
        card.mesh.rotation.set(
          card.rotX,
          card.rotY,
          isCenter ? 0 : -diff * 0.025,
        );
        card.mesh.scale.setScalar(card.scale);
        card.frontMat.opacity =
          absDiff > 2
            ? 0
            : isCenter
              ? 1
              : isSide
                ? 0.92
                : isNarrow
                  ? 0.45
                  : 0.78;
        card.mesh.visible = card.frontMat.opacity > 0.02;
      });

      renderer.render(scene, camera);
    });

    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", applySize);
      resizeObserver.disconnect();

      cards.forEach((c) => {
        c.texture.dispose();
        c.frontMat.dispose();
      });
      cardGeo.dispose();
      sideMat.dispose();
      backMat.dispose();
      orbGeo.dispose();
      orbMeshes.forEach((o) => (o.mesh.material as THREE.Material).dispose());
      renderer.dispose();
    };
  }, [
    testimonials,
    verifiedBadgeText,
    badgeColor,
    starColor,
    cardSideColor,
    cardBackColor,
  ]);

  const currentItem = testimonials[safeActiveIndex] ?? testimonials[0];

  return (
    <section
      id="testimonials"
      aria-label="Client Testimonials"
      style={{ backgroundColor, color: textColor }}
      className={`relative flex min-h-[720px] lg:min-h-[860px] w-full flex-col justify-between overflow-hidden pb-12 sm:pb-14 font-sans antialiased select-none ${className}`}
    >
      {showBackgroundWave && <PastelWaveSectionBackground className="z-0" />}

      {/* Top section bar matching ServicesShowcase & Selected Work */}
      {showTopBar && (
        <div className="relative z-10 flex w-full items-center justify-between px-[clamp(20px,4vw,48px)] py-[clamp(18px,3vh,28px)]">
          <div
            style={{ color: textColor }}
            className="inline-flex items-center gap-2 text-[clamp(20px,2.2vw,29px)] font-extrabold tracking-[-0.01em]"
          >
            <Quote style={{ color: accentColor }} className="h-5 w-5" />
            <span>{eyebrow}</span>
          </div>
          {showTopBarHint && topBarHint && (
            <div
              style={{ color: textColor }}
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-black/5 bg-white/75 px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-sm"
            >
              <span>{topBarHint}</span>
            </div>
          )}
        </div>
      )}

      {/* Section Header */}
      {showHeader && (
        <div className="relative z-10 w-full px-[clamp(20px,4vw,48px)] pt-2 text-center">
          {heading && (
            <h2
              style={{ color: textColor }}
              className="m-0 text-[42px] sm:text-[clamp(2.25rem,5.2vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.03em]"
            >
              {heading}
            </h2>
          )}

          {subheading && (
            <p
              style={{ color: subheadingColor }}
              className="mx-auto mt-3 max-w-2xl text-[15px] sm:text-lg leading-[1.6]"
            >
              {subheading}
            </p>
          )}
        </div>
      )}

      {/* Interactive 3D Three.js Stage */}
      <div
        ref={containerRef}
        className="relative z-10 my-2 h-[420px] sm:h-[500px] lg:h-[580px] w-full cursor-grab active:cursor-grabbing"
      >
        {testimonials.length === 0 ? (
          <div className="flex h-full items-center justify-center p-8 text-center text-sm opacity-65">
            {emptyStateText}
          </div>
        ) : (
          <canvas ref={canvasRef} className="block h-full w-full touch-pan-y" />
        )}
      </div>

      {/* Bottom Controls & Active Client Indicator */}
      {testimonials.length > 0 && (showControls || showActiveSummary) && (
        <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center gap-4 px-6">
          {showControls && (
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => goToIndex(safeActiveIndex - 1)}
                aria-label="Previous testimonial"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#16162c] shadow-md border border-white transition-all hover:scale-105 hover:bg-white cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {/* Dot Indicators */}
              <div className="flex items-center gap-2.5">
                {testimonials.map((t, idx) => {
                  const isSelected = idx === safeActiveIndex;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => goToIndex(idx)}
                      aria-label={`View testimonial from ${t.clientName}`}
                      className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                        isSelected
                          ? "w-8 bg-[#16162c]"
                          : "w-2.5 bg-[#16162c]/25 hover:bg-[#16162c]/45"
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => goToIndex(safeActiveIndex + 1)}
                aria-label="Next testimonial"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#16162c] shadow-md border border-white transition-all hover:scale-105 hover:bg-white cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}

          {/* Accessible Text Summary for Screen Readers & Quick Glance */}
          {showActiveSummary && currentItem && (
            <div className="inline-flex items-center gap-2 rounded-full bg-white/75 px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#2d3150] backdrop-blur-sm border border-white/90">
              <span
                style={{ color: starColor }}
                className="flex items-center gap-0.5"
              >
                <Star className="h-3.5 w-3.5 fill-current" />
                <span>{(currentItem.rating ?? 5).toFixed(1)}</span>
              </span>
              <span className="text-[#16162c]/30">•</span>
              <span>
                {[currentItem.clientName, currentItem.company]
                  .filter(Boolean)
                  .join(" — ")}
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default TrigaTestimonials;
