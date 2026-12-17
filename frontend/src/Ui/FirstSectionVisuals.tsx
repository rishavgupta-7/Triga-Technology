import React, { useState } from "react";

export type VisualMode =
  | "laptop"
  | "smartphone"
  | "desktop"
  | "tablet"
  | "cube"
  | "custom-image";

export const VISUAL_MODE_OPTIONS: Array<{
  id: VisualMode;
  label: string;
  description: string;
}> = [
  {
    id: "laptop",
    label: "3D Laptop",
    description: "Angled studio laptop on pedestal",
  },
  {
    id: "smartphone",
    label: "3D Smartphone",
    description: "Floating mobile app showcase",
  },
  {
    id: "desktop",
    label: "3D Desktop Monitor",
    description: "Workstation display with UI preview",
  },
  {
    id: "tablet",
    label: "3D Tablet",
    description: "Isometric tablet & stylus render",
  },
  {
    id: "cube",
    label: "3D Tech Cube",
    description: "Isometric layered software core",
  },
  {
    id: "custom-image",
    label: "Custom 3D Image",
    description: "Upload PNG/WebP/SVG or paste URL",
  },
];

function Laptop3DSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="w-[74%] sm:w-[88%] max-w-[500px] h-auto drop-shadow-[0_24px_38px_rgba(35,43,88,0.14)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="3D Laptop displaying Triga Technology branding"
    >
      <defs>
        <linearGradient id="pedestalTop" x1="170" y1="315" x2="540" y2="395" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4ECFF" />
          <stop offset="55%" stopColor="#D7E1FB" />
          <stop offset="100%" stopColor="#C4D1F5" />
        </linearGradient>
        <linearGradient id="pedestalFront" x1="175" y1="365" x2="535" y2="510" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E9FC" />
          <stop offset="60%" stopColor="#CED9F7" />
          <stop offset="100%" stopColor="#B9C7EE" />
        </linearGradient>
        <linearGradient id="bezelGrad" x1="210" y1="35" x2="555" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E243B" />
          <stop offset="100%" stopColor="#0D111F" />
        </linearGradient>
        <linearGradient id="screenWallpaper" x1="220" y1="55" x2="520" y2="310" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D8E5FF" />
          <stop offset="50%" stopColor="#EDF3FF" />
          <stop offset="100%" stopColor="#FCE6DC" />
        </linearGradient>
        <linearGradient id="screenWave1" x1="205" y1="220" x2="510" y2="275" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B4CAFF" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#D3E0FF" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#F9CBB6" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="screenWave2" x1="200" y1="255" x2="505" y2="310" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8AAEFF" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#C8D7FF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#F5B293" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="deckGrad" x1="65" y1="335" x2="505" y2="380" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DCE4F8" />
          <stop offset="55%" stopColor="#C4D0EE" />
          <stop offset="100%" stopColor="#A9B7DC" />
        </linearGradient>
        <linearGradient id="deckEdge" x1="62" y1="365" x2="508" y2="395" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8C5E6" />
          <stop offset="55%" stopColor="#94A4CC" />
          <stop offset="100%" stopColor="#7A8AB5" />
        </linearGradient>
        <linearGradient id="trigaBlue" x1="340" y1="145" x2="395" y2="175" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4B7BFF" />
          <stop offset="100%" stopColor="#6CC6FF" />
        </linearGradient>
        <linearGradient id="trigaCoral" x1="355" y1="162" x2="395" y2="205" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF7A59" />
          <stop offset="100%" stopColor="#FFB088" />
        </linearGradient>
        <clipPath id="screenClip">
          <polygon points="222,55 532,48 498,312 194,322" />
        </clipPath>
      </defs>

      {/* Pedestal Block */}
      <path d="M174 374 C174 363 186 355 202 353 L504 316 C522 314 536 322 536 334 L536 510 L174 510 Z" fill="url(#pedestalFront)" />
      <path d="M176 372 C174 362 186 355 202 353 L504 316 C522 314 536 322 534 332 L386 382 C372 387 352 389 334 388 L176 372 Z" fill="url(#pedestalTop)" />
      <path d="M176 371 L336 387 C354 388 372 386 388 380 L534 331" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" />

      {/* Contact Shadow under Laptop */}
      <polygon points="82,374 345,392 502,344 252,332" fill="#465482" fillOpacity="0.24" />

      {/* Laptop Lid Outer Rim */}
      <path d="M214 48 C215 43 219 40 225 40 L542 33 C548 33 551 37 550 43 L513 320 C512 325 508 328 502 328 L186 338 C181 338 178 334 179 329 Z" fill="#8C9AC0" />
      {/* Laptop Lid Bezel */}
      <path d="M212 49 C213 44 217 41 223 41 L539 34 C545 34 548 38 547 44 L510 319 C509 324 505 327 499 327 L184 337 C179 337 176 333 177 328 Z" fill="url(#bezelGrad)" />

      {/* Screen Display */}
      <g clipPath="url(#screenClip)">
        <rect x="180" y="35" width="370" height="300" fill="url(#screenWallpaper)" />
        <path d="M185 165 C265 135 345 190 425 145 C475 118 515 100 545 108 L545 330 L185 330 Z" fill="url(#screenWave1)" />
        <path d="M180 235 C250 198 320 265 405 225 C460 198 505 205 540 220 L540 335 L180 335 Z" fill="url(#screenWave2)" />
        <path d="M190 280 C275 245 355 295 445 262 C485 248 515 255 535 265 L535 335 L190 335 Z" fill="#FFFFFF" fillOpacity="0.48" />
        <path d="M215 48 L365 45 L285 325 L188 325 Z" fill="#FFFFFF" fillOpacity="0.16" />

        {/* Triga Technology Ribbon Mark */}
        <g transform="translate(345, 146) skewX(-6)">
          <path d="M6 12 C18 6 42 5 54 11 C46 18 32 20 18 22 C11 23 6 18 6 12 Z" fill="url(#trigaBlue)" />
          <path d="M48 11 C38 22 28 38 24 54 C18 52 15 45 18 36 C23 23 34 15 48 11 Z" fill="url(#trigaCoral)" />
          <path d="M24 23 C33 21 44 17 51 12 C45 22 37 33 32 45 C29 37 26 29 24 23 Z" fill="#7D8BFF" fillOpacity="0.75" />
        </g>
      </g>

      {/* Webcam Dot */}
      <circle cx="381" cy="43" r="2" fill="#323B5C" />

      {/* Hinge */}
      <polygon points="195,332 496,323 493,330 192,339" fill="#181D30" />

      {/* Laptop Keyboard Deck */}
      <polygon points="184,335 506,325 344,376 62,364" fill="url(#deckGrad)" />
      <polygon points="184,335 506,325 504,327 182,337" fill="#FFFFFF" fillOpacity="0.75" />

      {/* Recessed Keyboard Well */}
      <polygon points="198,339 456,331 372,356 126,350" fill="#2A324D" />
      <g fill="#191F33">
        <polygon points="203,341 448,333 442,335 197,343" />
        <polygon points="188,344 434,336 427,338 181,346" />
        <polygon points="172,347 418,339 411,342 165,349" />
        <polygon points="156,350 402,343 394,346 148,352" />
        <polygon points="140,352 385,346 376,350 131,354" />
      </g>

      {/* Trackpad */}
      <polygon points="178,357 268,359 236,371 146,368" fill="#CBD5F0" stroke="#A5B3D9" strokeWidth="1" />

      {/* Front Base Lip */}
      <path d="M62 364 L344 376 L506 325 L505 331 C504 333 501 335 497 336 L349 383 C345 384 340 384 335 384 L66 371 C63 371 61 369 61 367 Z" fill="url(#deckEdge)" />
      <path d="M186 369 L232 371 L229 374 L183 372 Z" fill="#6F7FA8" />
    </svg>
  );
}

function Smartphone3DSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="w-[74%] sm:w-[88%] max-w-[500px] h-auto drop-shadow-[0_24px_38px_rgba(35,43,88,0.14)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="3D Smartphone displaying mobile app interface"
    >
      <defs>
        <linearGradient id="spPedestalTop" x1="170" y1="365" x2="495" y2="430" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4ECFF" />
          <stop offset="55%" stopColor="#D7E1FB" />
          <stop offset="100%" stopColor="#C4D1F5" />
        </linearGradient>
        <linearGradient id="spPedestalFront" x1="175" y1="390" x2="495" y2="515" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E9FC" />
          <stop offset="60%" stopColor="#CED9F7" />
          <stop offset="100%" stopColor="#B9C7EE" />
        </linearGradient>
        <linearGradient id="spFrame" x1="215" y1="45" x2="430" y2="395" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8E9EC7" />
          <stop offset="100%" stopColor="#5D6B94" />
        </linearGradient>
        <linearGradient id="spBezel" x1="225" y1="50" x2="420" y2="390" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E243B" />
          <stop offset="100%" stopColor="#0D111F" />
        </linearGradient>
        <linearGradient id="spScreen" x1="225" y1="60" x2="415" y2="375" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DCE7FF" />
          <stop offset="55%" stopColor="#F2F5FF" />
          <stop offset="100%" stopColor="#FCE5DB" />
        </linearGradient>
        <linearGradient id="spAccent" x1="240" y1="120" x2="390" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4B7BFF" />
          <stop offset="100%" stopColor="#FF8B6A" />
        </linearGradient>
        <clipPath id="spScreenClip">
          <polygon points="242,66 410,54 388,366 218,382" />
        </clipPath>
      </defs>

      {/* Pedestal */}
      <path d="M168 408 C168 396 182 387 202 384 L452 352 C474 349 492 358 492 372 L492 510 L168 510 Z" fill="url(#spPedestalFront)" />
      <path d="M170 406 C168 395 182 387 202 384 L452 352 C474 349 492 358 490 370 L362 414 C346 420 326 422 308 420 L170 406 Z" fill="url(#spPedestalTop)" />
      <ellipse cx="322" cy="396" rx="108" ry="18" fill="#465482" fillOpacity="0.22" />

      {/* 3D Side Extrusion */}
      <path d="M236 52 L416 40 C428 39 434 48 433 60 L409 378 C408 390 398 398 386 399 L210 416 C198 417 192 409 193 397 L216 74 C217 61 224 53 236 52 Z" fill="url(#spFrame)" />
      {/* Front Bezel */}
      <path d="M242 54 L418 42 C428 41 434 49 433 61 L410 374 C409 385 400 393 389 394 L216 411 C206 412 200 404 201 393 L223 76 C224 64 231 55 242 54 Z" fill="url(#spBezel)" />

      {/* Screen Content */}
      <g clipPath="url(#spScreenClip)">
        <rect x="200" y="45" width="240" height="360" fill="url(#spScreen)" />
        <path d="M230 132 L396 118 L391 198 L225 214 Z" fill="url(#spAccent)" opacity="0.92" />
        <rect x="248" y="142" width="68" height="10" rx="5" fill="#FFFFFF" fillOpacity="0.9" transform="skewY(-5)" />
        <rect x="248" y="162" width="110" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.65" transform="skewY(-5)" />

        {/* App Cards */}
        <polygon points="234,234 388,218 383,276 229,294" fill="#FFFFFF" fillOpacity="0.92" />
        <polygon points="246,246 278,242 276,272 244,276" fill="#6B88FF" fillOpacity="0.25" />
        <polygon points="292,246 368,238 367,248 291,256" fill="#181931" fillOpacity="0.82" />
        <polygon points="291,264 348,258 347,266 290,272" fill="#7D88B0" fillOpacity="0.6" />

        <polygon points="228,308 382,292 377,348 223,366" fill="#FFFFFF" fillOpacity="0.88" />
        <polygon points="240,320 272,316 270,346 238,350" fill="#F49F77" fillOpacity="0.32" />
        <polygon points="286,320 362,312 361,322 285,330" fill="#181931" fillOpacity="0.82" />
        <polygon points="285,338 342,332 341,340 284,346" fill="#7D88B0" fillOpacity="0.6" />

        {/* Screen Glass Reflection */}
        <polygon points="236,54 328,48 274,380 212,385" fill="#FFFFFF" fillOpacity="0.16" />
      </g>

      {/* Dynamic Island Pill */}
      <polygon points="304,66 352,62 351,70 303,74" fill="#0B0E1A" />

      {/* Floating Front Badge */}
      <g transform="translate(352, 195)">
        <rect x="0" y="0" width="104" height="58" rx="14" fill="#FFFFFF" fillOpacity="0.94" stroke="#E2E8FA" strokeWidth="1.5" />
        <circle cx="24" cy="29" r="11" fill="#EEF2FF" />
        <path d="M19 29 L23 33 L30 25" stroke="#4B7BFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="44" y="18" width="44" height="8" rx="4" fill="#181931" />
        <rect x="44" y="32" width="32" height="6" rx="3" fill="#8C9AC0" />
      </g>
    </svg>
  );
}

function Desktop3DSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="w-[74%] sm:w-[88%] max-w-[500px] h-auto drop-shadow-[0_24px_38px_rgba(35,43,88,0.14)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="3D Desktop monitor workstation displaying analytics dashboard"
    >
      <defs>
        <linearGradient id="dtPedestalTop" x1="150" y1="345" x2="530" y2="415" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4ECFF" />
          <stop offset="100%" stopColor="#C4D1F5" />
        </linearGradient>
        <linearGradient id="dtPedestalFront" x1="150" y1="380" x2="530" y2="510" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E9FC" />
          <stop offset="100%" stopColor="#B9C7EE" />
        </linearGradient>
        <linearGradient id="dtBezel" x1="145" y1="45" x2="545" y2="310" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E243B" />
          <stop offset="100%" stopColor="#0D111F" />
        </linearGradient>
        <linearGradient id="dtScreen" x1="160" y1="60" x2="520" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DCE8FF" />
          <stop offset="55%" stopColor="#F3F6FF" />
          <stop offset="100%" stopColor="#FDE7DD" />
        </linearGradient>
        <linearGradient id="dtStand" x1="300" y1="295" x2="365" y2="375" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D7E1FB" />
          <stop offset="100%" stopColor="#9AAAD6" />
        </linearGradient>
        <clipPath id="dtScreenClip">
          <polygon points="154,68 518,46 502,282 142,306" />
        </clipPath>
      </defs>

      {/* Pedestal */}
      <path d="M148 394 C148 382 162 374 182 371 L494 334 C514 331 530 340 530 353 L530 510 L148 510 Z" fill="url(#dtPedestalFront)" />
      <path d="M150 392 C148 381 162 374 182 371 L494 334 C514 331 530 340 528 351 L384 398 C368 403 348 405 328 403 L150 392 Z" fill="url(#dtPedestalTop)" />

      {/* Stand Shadow & Base */}
      <polygon points="245,374 398,358 430,374 275,392" fill="#465482" fillOpacity="0.22" />
      <polygon points="274,364 388,352 406,364 290,378" fill="#CBD7F6" />
      <polygon points="312,292 356,288 362,360 318,366" fill="url(#dtStand)" />

      {/* Monitor Outer Shell & Bezel */}
      <path d="M142 54 L524 32 C532 32 537 37 536 46 L518 292 C517 300 512 305 504 306 L132 332 C125 332 120 327 121 319 L134 65 C135 58 138 54 142 54 Z" fill="#8E9EC7" />
      <path d="M140 56 L520 34 C528 34 533 39 532 48 L514 290 C513 298 508 303 500 304 L130 330 C123 330 118 325 119 317 L132 67 C133 60 136 56 140 56 Z" fill="url(#dtBezel)" />

      {/* Screen UI */}
      <g clipPath="url(#dtScreenClip)">
        <rect x="130" y="40" width="400" height="280" fill="url(#dtScreen)" />

        {/* Sidebar */}
        <polygon points="144,72 216,67 206,296 138,302" fill="#181931" fillOpacity="0.92" />
        <circle cx="170" cy="96" r="10" fill="#F49F77" />
        <polygon points="154,124 198,120 197,128 153,132" fill="#FFFFFF" fillOpacity="0.7" />
        <polygon points="153,144 190,141 189,148 152,151" fill="#FFFFFF" fillOpacity="0.35" />
        <polygon points="152,164 194,160 193,167 151,171" fill="#FFFFFF" fillOpacity="0.35" />

        {/* Dashboard Cards */}
        <polygon points="234,82 362,72 358,154 230,164" fill="#FFFFFF" fillOpacity="0.92" />
        <polygon points="376,71 498,62 492,144 372,153" fill="#FFFFFF" fillOpacity="0.92" />
        <polygon points="228,176 490,156 484,262 222,282" fill="#FFFFFF" fillOpacity="0.92" />

        {/* Chart Bars inside Bottom Card */}
        <polygon points="256,256 276,254 280,210 260,212" fill="#8AAEFF" />
        <polygon points="296,253 316,251 321,190 301,192" fill="#4B7BFF" />
        <polygon points="336,250 356,248 360,202 340,204" fill="#F49F77" />
        <polygon points="376,247 396,245 402,178 382,180" fill="#181931" />
        <polygon points="416,244 436,242 441,196 421,198" fill="#6CC6FF" />

        {/* Diagonal Screen Shine */}
        <polygon points="148,62 290,52 220,298 136,304" fill="#FFFFFF" fillOpacity="0.14" />
      </g>

      {/* Chin Logo Dot */}
      <circle cx="322" cy="306" r="4" fill="#3B456B" />
    </svg>
  );
}

function Tablet3DSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="w-[74%] sm:w-[88%] max-w-[500px] h-auto drop-shadow-[0_24px_38px_rgba(35,43,88,0.14)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="3D Isometric Tablet showcasing storefront experience"
    >
      <defs>
        <linearGradient id="tbPedestalTop" x1="140" y1="320" x2="540" y2="410" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4ECFF" />
          <stop offset="100%" stopColor="#C4D1F5" />
        </linearGradient>
        <linearGradient id="tbPedestalFront" x1="140" y1="370" x2="540" y2="510" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E9FC" />
          <stop offset="100%" stopColor="#B9C7EE" />
        </linearGradient>
        <linearGradient id="tbScreen" x1="180" y1="80" x2="480" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DCE8FF" />
          <stop offset="50%" stopColor="#F5F7FF" />
          <stop offset="100%" stopColor="#FCE4D9" />
        </linearGradient>
        <clipPath id="tbClip">
          <polygon points="220,82 512,126 420,342 128,286" />
        </clipPath>
      </defs>

      {/* Pedestal */}
      <path d="M138 386 C138 372 154 362 176 358 L486 318 C508 315 526 325 526 339 L526 510 L138 510 Z" fill="url(#tbPedestalFront)" />
      <path d="M140 384 C138 371 154 362 176 358 L486 318 C508 315 526 325 524 337 L374 394 C356 400 334 402 314 400 L140 384 Z" fill="url(#tbPedestalTop)" />

      {/* Shadow */}
      <polygon points="122,332 428,376 508,334 218,292" fill="#465482" fillOpacity="0.22" />

      {/* Tablet Body Thickness */}
      <path d="M108 292 L416 356 C426 358 434 353 438 345 L532 126 C534 120 531 114 524 112 L214 68 C206 67 200 71 196 78 L104 280 C101 286 103 291 108 292 Z" fill="#8C9AC0" />
      {/* Tablet Front Bezel */}
      <path d="M110 286 L414 348 C422 350 429 346 432 339 L526 122 C528 116 525 111 518 110 L214 66 C207 65 201 69 198 75 L106 276 C103 282 105 285 110 286 Z" fill="#15192D" />

      {/* Screen */}
      <g clipPath="url(#tbClip)">
        <rect x="115" y="65" width="415" height="290" fill="url(#tbScreen)" />
        <polygon points="228,108 476,144 446,214 198,176" fill="#FFFFFF" fillOpacity="0.92" />
        <polygon points="246,126 324,138 308,176 230,164" fill="#F49F77" fillOpacity="0.88" />
        <polygon points="342,140 448,156 444,166 338,150" fill="#181931" />
        <polygon points="334,160 416,172 412,180 330,168" fill="#7884AE" />

        <polygon points="186,196 312,216 286,282 160,260" fill="#FFFFFF" fillOpacity="0.9" />
        <polygon points="326,218 446,238 418,304 298,284" fill="#181931" fillOpacity="0.92" />
        <polygon points="344,244 414,256 410,266 340,254" fill="#FFFFFF" />
        <polygon points="336,266 392,276 388,284 332,274" fill="#F49F77" />

        <polygon points="205,78 340,98 220,308 128,286" fill="#FFFFFF" fillOpacity="0.16" />
      </g>

      {/* Stylus Pen */}
      <g transform="rotate(14 450 280)">
        <rect x="330" y="294" width="175" height="14" rx="7" fill="#FFFFFF" stroke="#B6C3E6" strokeWidth="1.5" />
        <polygon points="330,294 314,301 330,308" fill="#181931" />
      </g>
    </svg>
  );
}

function Cube3DSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="w-[74%] sm:w-[88%] max-w-[500px] h-auto drop-shadow-[0_24px_38px_rgba(35,43,88,0.14)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="3D Isometric modular technology cube"
    >
      <defs>
        <linearGradient id="cbPedestalTop" x1="170" y1="345" x2="490" y2="415" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4ECFF" />
          <stop offset="100%" stopColor="#C4D1F5" />
        </linearGradient>
        <linearGradient id="cbPedestalFront" x1="170" y1="380" x2="490" y2="510" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E9FC" />
          <stop offset="100%" stopColor="#B9C7EE" />
        </linearGradient>
        <linearGradient id="cbTop" x1="200" y1="60" x2="440" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DCE6FF" />
        </linearGradient>
        <linearGradient id="cbLeft" x1="180" y1="130" x2="320" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6D8BFF" />
          <stop offset="100%" stopColor="#2B3467" />
        </linearGradient>
        <linearGradient id="cbRight" x1="320" y1="130" x2="460" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFB08B" />
          <stop offset="100%" stopColor="#E87756" />
        </linearGradient>
      </defs>

      {/* Pedestal */}
      <path d="M168 398 C168 386 184 377 204 374 L452 342 C474 339 492 348 492 362 L492 510 L168 510 Z" fill="url(#cbPedestalFront)" />
      <path d="M170 396 C168 385 184 377 204 374 L452 342 C474 339 492 348 490 360 L362 404 C346 410 326 412 308 410 L170 396 Z" fill="url(#cbPedestalTop)" />
      <ellipse cx="324" cy="382" rx="108" ry="20" fill="#465482" fillOpacity="0.22" />

      {/* Base Cube */}
      <polygon points="324,84 460,154 324,224 188,154" fill="url(#cbTop)" />
      <polygon points="188,154 324,224 324,366 188,296" fill="url(#cbLeft)" />
      <polygon points="460,154 324,224 324,366 460,296" fill="url(#cbRight)" />

      {/* Inner Floating Core Highlight */}
      <polygon points="324,116 404,158 324,198 244,158" fill="#181931" fillOpacity="0.12" />
      <polygon points="222,198 292,234 292,314 222,278" fill="#FFFFFF" fillOpacity="0.16" />
      <polygon points="426,198 356,234 356,314 426,278" fill="#FFFFFF" fillOpacity="0.22" />

      {/* Top Floating Layer */}
      <g transform="translate(0, -28)">
        <polygon points="324,52 396,88 324,124 252,88" fill="#FFFFFF" stroke="#C5D3FA" strokeWidth="2" />
        <polygon points="252,88 324,124 324,154 252,118" fill="#4B7BFF" />
        <polygon points="396,88 324,124 324,154 396,118" fill="#F49F77" />
      </g>
    </svg>
  );
}

export interface Hero3DVisualProps {
  visualMode?: VisualMode | string;
  customVisualUrl?: string;
  customVisualAlt?: string;
  enable3dTilt?: boolean;
  compact?: boolean;
}

export function Hero3DVisual({
  visualMode = "laptop",
  customVisualUrl = "",
  customVisualAlt = "3D Showcase Visual",
  enable3dTilt = true,
  compact = false,
}: Hero3DVisualProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, active: false });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!enable3dTilt) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-relY * 12).toFixed(2)),
      rotateY: Number((relX * 14).toFixed(2)),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    if (tilt.active || tilt.rotateX !== 0 || tilt.rotateY !== 0) {
      setTilt({ rotateX: 0, rotateY: 0, active: false });
    }
  };

  const renderBuiltIn = () => {
    switch (visualMode) {
      case "smartphone":
        return <Smartphone3DSvg />;
      case "desktop":
        return <Desktop3DSvg />;
      case "tablet":
        return <Tablet3DSvg />;
      case "cube":
        return <Cube3DSvg />;
      case "laptop":
      default:
        return <Laptop3DSvg />;
    }
  };

  const showCustomImage = visualMode === "custom-image" && Boolean(customVisualUrl);

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative z-10 w-full flex justify-center ${compact ? "my-2" : "my-8 sm:my-4"}`}
      style={{ perspective: "1100px" }}
    >
      <div
        className="w-full flex justify-center transition-transform duration-200 ease-out will-change-transform"
        style={{
          transform: enable3dTilt
            ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${tilt.active ? 1.02 : 1})`
            : undefined,
          transformStyle: "preserve-3d",
        }}
      >
        {showCustomImage ? (
          <div className="relative flex flex-col items-center justify-center w-[78%] sm:w-[88%] max-w-[500px]">
            <img
              src={customVisualUrl}
              alt={customVisualAlt || "3D Showcase Visual"}
              className="w-full max-h-[430px] object-contain select-none drop-shadow-[0_26px_42px_rgba(35,43,88,0.18)]"
              draggable={false}
            />
            <div
              aria-hidden="true"
              className="mt-2 h-5 w-[62%] rounded-full bg-[#465482]/20 blur-md"
            />
          </div>
        ) : (
          renderBuiltIn()
        )}
      </div>
    </div>
  );
}
